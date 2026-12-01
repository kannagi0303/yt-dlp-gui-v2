//! Readable YAML snapshots with same-directory, synced replacement.
//! This protects individual files, not a cross-file or read/modify/write transaction.
use std::fs::{self, OpenOptions};
use std::io::{ErrorKind, Write};
use std::path::Path;

use serde::Serialize;
use serde::de::DeserializeOwned;

pub(crate) fn read_yaml_file<T: DeserializeOwned>(path: &Path) -> Option<T> {
    let text = fs::read_to_string(path).ok()?;
    serde_yaml::from_str(&text).ok()
}

pub(crate) fn write_yaml_file<T: Serialize>(path: &Path, value: &T) -> Result<(), String> {
    let text = serde_yaml::to_string(value)
        .map_err(|error| format!("Could not serialize {}: {error}", path.display()))?;
    write_yaml_text_atomically(path, &text)
}

pub(crate) fn write_yaml_text_atomically(path: &Path, text: &str) -> Result<(), String> {
    write_bytes_atomically(path, text.as_bytes())
}

/// Publish a complete snapshot without deleting the prior file first.
pub(crate) fn write_bytes_atomically(path: &Path, bytes: &[u8]) -> Result<(), String> {
    let parent = path.parent().filter(|parent| !parent.as_os_str().is_empty())
        .unwrap_or_else(|| Path::new("."));
    fs::create_dir_all(parent)
        .map_err(|error| format!("Could not create {}: {error}", parent.display()))?;
    // Random names avoid stale PID/sequence collisions after a crash or PID reuse.
    for _ in 0..16 {
        let mut random = [0u8; 16];
        getrandom::fill(&mut random)
            .map_err(|error| format!("Could not generate snapshot staging name: {error}"))?;
        let temporary = parent.join(format!("yaml-{:032x}.tmp", u128::from_le_bytes(random)));
        let mut file = match OpenOptions::new().write(true).create_new(true).open(&temporary) {
            Ok(file) => file,
            Err(error) if error.kind() == ErrorKind::AlreadyExists => continue,
            Err(error) => return Err(format!("Could not stage {}: {error}", path.display())),
        };
        let result = file.write_all(bytes).and_then(|_| file.sync_all());
        drop(file);
        let result = result.and_then(|_| replace_snapshot(&temporary, path));
        if result.is_err() {
            // Only remove the unique file created by this call.
            let _ = fs::remove_file(&temporary);
        }
        return result.map_err(|error| format!("Could not save {}: {error}", path.display()));
    }
    Err(format!("Could not reserve snapshot staging file for {}", path.display()))
}

#[cfg(not(windows))]
pub(super) fn replace_snapshot(source: &Path, destination: &Path) -> std::io::Result<()> {
    fs::rename(source, destination)
}

#[cfg(windows)]
pub(super) fn replace_snapshot(source: &Path, destination: &Path) -> std::io::Result<()> {
    use std::os::windows::ffi::OsStrExt;
    #[link(name = "kernel32")]
    unsafe extern "system" {
        fn MoveFileExW(source: *const u16, destination: *const u16, flags: u32) -> i32;
    }
    let source: Vec<u16> = source.as_os_str().encode_wide().chain(Some(0)).collect();
    let destination: Vec<u16> = destination
        .as_os_str()
        .encode_wide()
        .chain(Some(0))
        .collect();
    // Same-directory replace; never delete the previous snapshot first.
    if unsafe { MoveFileExW(source.as_ptr(), destination.as_ptr(), 0x1 | 0x8) } == 0 {
        Err(std::io::Error::last_os_error())
    } else {
        Ok(())
    }
}
