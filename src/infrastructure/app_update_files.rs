//! Durable self-update files. Copy and sync beside the destination before
//! replacement so failure never requires restoring a partially copied EXE.
use std::fs::{self, File, OpenOptions};
use std::io::{ErrorKind, Write};
use std::path::{Path, PathBuf};

use super::runtime_paths::cache_metadata_is_link;
use super::sha256::sha256_hex_file;

pub(super) fn plain_file_exists(path: &Path) -> Result<bool, String> {
    match fs::symlink_metadata(path) {
        Ok(m) if m.is_file() && !cache_metadata_is_link(&m) => Ok(true),
        Err(e) if e.kind() == ErrorKind::NotFound => Ok(false),
        Ok(_) => Err(format!("Unsafe update file: {}", path.display())),
        Err(e) => Err(format!("Could not inspect {}: {e}", path.display())),
    }
}

pub(super) fn random_update_id() -> Result<String, String> {
    let mut bytes = [0u8; 16];
    getrandom::fill(&mut bytes).map_err(|e| format!("Could not generate update identifier: {e}"))?;
    Ok(format!("{:032x}", u128::from_le_bytes(bytes)))
}

/// Read-only check, also used by manifest readers. Never create directories
/// merely to look for an existing update record.
pub(super) fn validate_update_directory(path: &Path, allow_missing: bool) -> Result<(), String> {
    for ancestor in path.ancestors().filter(|p| !p.as_os_str().is_empty()) {
        match fs::symlink_metadata(ancestor) {
            Ok(m) if m.is_dir() && !cache_metadata_is_link(&m) => {},
            Err(e) if allow_missing && e.kind() == ErrorKind::NotFound => {},
            Ok(_) => return Err(format!("Unsafe update directory: {}", ancestor.display())),
            Err(e) => return Err(format!("Could not inspect {}: {e}", ancestor.display())),
        }
    }
    Ok(())
}

pub(super) fn ensure_update_directory(path: &Path) -> Result<(), String> {
    // Conservative accident protection, not a filesystem sandbox against
    // another process deliberately swapping filesystem objects.
    validate_update_directory(path, true)?;
    fs::create_dir_all(path).map_err(|e| format!("Could not create {}: {e}", path.display()))?;
    validate_update_directory(path, false)
}

pub(super) fn read_update_yaml<T: serde::de::DeserializeOwned>(path: &Path) -> Result<Option<T>, String> {
    let parent = path.parent().ok_or("Update file has no parent")?;
    validate_update_directory(parent, true)?;
    if !plain_file_exists(path)? { return Ok(None); }
    let text = fs::read_to_string(path).map_err(|e| format!("Could not read {}: {e}", path.display()))?;
    serde_yaml::from_str(&text).map(Some).map_err(|e| format!("Could not parse {}: {e}", path.display()))
}

fn replace_with_written_file(
    destination: &Path,
    write: impl FnOnce(&mut File, &Path) -> Result<(), String>,
) -> Result<(), String> {
    let parent = destination.parent().ok_or("Update file has no parent")?;
    ensure_update_directory(parent)?;
    plain_file_exists(destination)?;
    let temp: PathBuf = parent.join(format!("app-update-{}.tmp", random_update_id()?));
    let mut file = OpenOptions::new().write(true).create_new(true).open(&temp)
        .map_err(|e| format!("Could not create {}: {e}", temp.display()))?;
    let result = write(&mut file, &temp).and_then(|_| file.sync_all()
        .map_err(|e| format!("Could not sync {}: {e}", temp.display())));
    drop(file);
    let result = result.and_then(|_| super::yaml_store::replace_snapshot(&temp, destination)
        .map_err(|e| format!("Could not replace {}: {e}", destination.display())));
    if result.is_err() {
        let _ = fs::remove_file(&temp);
    }
    result
}

pub(super) fn write_update_yaml<T: serde::Serialize>(path: &Path, value: &T) -> Result<(), String> {
    let text = serde_yaml::to_string(value).map_err(|e| format!("Could not serialize update state: {e}"))?;
    replace_with_written_file(path, |file, _| file.write_all(text.as_bytes())
        .map_err(|e| format!("Could not write update state: {e}")))
}

pub(super) fn copy_verified(source: &Path, destination: &Path, expected_hash: &str) -> Result<(), String> {
    if !plain_file_exists(source)? { return Err(format!("Update source is missing: {}", source.display())); }
    let size = fs::metadata(source).map_err(|e| e.to_string())?.len();
    super::component_update::require_disk_space(destination.parent().ok_or("Missing update destination parent")?, size)?;
    replace_with_written_file(destination, |file, temp| {
        let mut input = File::open(source).map_err(|e| format!("Could not open {}: {e}", source.display()))?;
        std::io::copy(&mut input, file).map_err(|e| format!("Could not copy {}: {e}", source.display()))?;
        file.sync_all().map_err(|e| format!("Could not sync staged copy: {e}"))?;
        if sha256_hex_file(temp)? != expected_hash {
            return Err(format!("Update copy checksum mismatch: {}", temp.display()));
        }
        Ok(())
    })
}

pub(super) fn replace_target_executable(
    target: &Path, staged: &Path, backup: &Path, expected_hash: &str,
) -> Result<(), String> {
    if !plain_file_exists(staged)? || sha256_hex_file(staged)? != expected_hash {
        return Err("Staged update is missing or has changed".to_owned());
    }
    if target == staged || target == backup || staged == backup {
        return Err("Update paths overlap".to_owned());
    }
    if plain_file_exists(target)? {
        let old_hash = sha256_hex_file(target)?;
        // Recovery after replacement but before the Applied manifest commit:
        // don't replace the original backup with the already-updated binary.
        if old_hash == expected_hash {
            return Ok(());
        }
        copy_verified(target, backup, &old_hash)?;
    } else if !plain_file_exists(backup)? {
        return Err("Original executable and recovery backup are both missing".to_owned());
    }
    // Same-volume rename replaces the old file only after the full verified
    // copy is ready. Never delete or move the live executable out of the way.
    copy_verified(staged, target, expected_hash)
}
