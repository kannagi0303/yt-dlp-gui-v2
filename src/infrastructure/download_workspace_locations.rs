//! Installation-local pointers to retained workspaces and external delivery
//! staging. These are discovery records, never authority to delete media.
use super::{cache_metadata_is_link, managed_cache_cleanup_root, locator_directory, locator_read_directories,
    read_regular_yaml, write_yaml_file};
use serde::{Deserialize, Serialize};
use super::super::download_workspace::{artifact_id, flat_record_id, valid_attempt_id, FLAT_RECORD_SUFFIX};
use super::super::download_workspace::replacement::{PublicationFileStamp, publication_file_stamp, publication_directory_stamp};
use std::{fs, io::ErrorKind, path::{Path, PathBuf}};

const ROOT_PREFIX: &str = "cache-root-";
const STAGING_PREFIX: &str = "delivery-location-";

#[derive(Serialize, Deserialize)]
struct RootLocation {
    root: PathBuf,
    canonical: PathBuf,
    #[serde(default)]
    parent_stamp: Option<PublicationFileStamp>,
}

#[derive(Serialize, Deserialize)]
struct StagingLocation {
    source: PathBuf,
    target: PathBuf,
    staging: PathBuf,
    parent: PathBuf,
    workspace_record: PathBuf,
    #[serde(default)]
    parent_stamp: Option<PublicationFileStamp>,
    #[serde(default)]
    staging_stamp: Option<PublicationFileStamp>,
    #[serde(default)]
    source_stamp: Option<PublicationFileStamp>,
}

fn path_key(path: &Path) -> String {
    #[cfg(windows)]
    let bytes: Vec<u8> = {
        use std::os::windows::ffi::OsStrExt;
        path.as_os_str().encode_wide().flat_map(u16::to_le_bytes).collect()
    };
    #[cfg(not(windows))]
    let bytes = path.as_os_str().as_encoded_bytes().to_vec();
    super::super::sha256::sha256_hex_bytes(&bytes)
}

/// One pointer per used root, not one per completed download. The caller
/// has already prepared the root. Concurrent first writers publish the same
/// canonical root atomically; no read/modify/write list or extra lock needed.
pub(in crate::infrastructure) fn remember_root(root: &Path) -> Result<(), String> {
    let canonical = managed_cache_cleanup_root(root).map_err(|e| e.to_string())?
        .ok_or("Download workspace root disappeared.")?;
    let name = format!("{ROOT_PREFIX}{}.yaml", path_key(&canonical));
    let mut found = false;
    for directory in locator_read_directories()? {
        let path = directory.join(&name);
        match fs::symlink_metadata(&path) {
            Ok(_) => {
                let prior = read_regular_yaml::<RootLocation>(&path).ok_or("Invalid download root locator.")?;
                if prior.canonical != canonical { return Err("Download root locator identity mismatch.".into()); }
                if prior.parent_stamp.is_none() {
                    let parent_stamp = canonical.parent().and_then(publication_directory_stamp);
                    if parent_stamp.is_some() {
                        write_yaml_file(&path, &RootLocation { root: root.to_path_buf(), canonical: canonical.clone(), parent_stamp })?;
                    }
                }
                found = true;
            }
            Err(e) if e.kind() == ErrorKind::NotFound => {},
            Err(e) => return Err(e.to_string()),
        }
    }
    if found { return Ok(()); }
    let parent_stamp = canonical.parent().and_then(publication_directory_stamp);
    write_yaml_file(&locator_directory()?.join(name), &RootLocation { root: root.to_path_buf(), canonical, parent_stamp })
}

pub(in crate::infrastructure) fn delivery_staging_ids(name: &str) -> Option<(Option<&str>, &str)> {
    let key = name.strip_prefix("delivery-")?.strip_suffix(".tmp")?;
    if let Some((attempt, nonce)) = key.split_once('-') {
        (valid_attempt_id(attempt) && valid_attempt_id(nonce)).then_some((Some(attempt), nonce))
    } else {
        valid_attempt_id(key).then_some((None, key))
    }
}

fn staging_key(path: &Path) -> Option<&str> {
    let name = path.file_name()?.to_str()?;
    delivery_staging_ids(name)?;
    name.strip_prefix("delivery-")?.strip_suffix(".tmp")
}

fn source_record(source: &Path) -> Option<PathBuf> {
    if let Some(id) = source.file_name()?.to_str().and_then(artifact_id) {
        let record = source.parent()?.join(format!("{id}{FLAT_RECORD_SUFFIX}"));
        if super::read_regular_yaml::<super::Journal>(&record)
            .is_some_and(|journal| journal.belongs_to(&record)) {
            return Some(record);
        }
    }
    source.ancestors().skip(1).find_map(|workspace| {
        super::workspace_id(workspace)?;
        let record = workspace.join(super::RECORD);
        let journal = read_regular_yaml::<super::Journal>(&record)?;
        matches!(journal.operation.as_str(), "gallery_files" | "gallery_zip").then_some(record)
    })
}

fn valid_location(location: &StagingLocation, key: &str) -> bool {
    let Some(name) = location.staging.file_name().and_then(|name| name.to_str()) else { return false; };
    let Some((attempt, _)) = delivery_staging_ids(name) else { return false; };
    let source_matches = match attempt {
        Some(id) => flat_record_id(&location.workspace_record) == Some(id)
            && super::cleanup::flat_source(&location.workspace_record, &location.source),
        None => location.workspace_record.file_name().is_some_and(|n| n == super::RECORD)
            && location.workspace_record.parent().is_some_and(|workspace| {
                super::workspace_id(workspace).is_some() && location.source.starts_with(workspace)
            }),
    };
    source_matches && location.workspace_record.is_absolute()
        && location.source.is_absolute() && location.target.is_absolute() && location.staging.is_absolute()
        && location.parent.is_absolute() && location.source != location.target && location.source != location.staging
        && location.target != location.staging && location.target.file_name().is_some()
        && location.staging.parent() == location.target.parent()
        && staging_key(&location.staging) == Some(key)
}

/// Record the exact destination sibling and the owning attempt before copying.
pub(in crate::infrastructure) fn remember_staging(source: &Path, target: &Path, staging: &Path) -> Result<PathBuf, String> {
    let key = staging_key(staging).ok_or("Invalid delivery staging name.")?;
    let workspace_record = source_record(source).ok_or("Missing delivery attempt record.")?;
    let parent = staging.parent().ok_or("Missing delivery staging parent.")?.canonicalize().map_err(|e| e.to_string())?;
    let parent_stamp = publication_directory_stamp(&parent);
    let location = StagingLocation { source: source.to_path_buf(), target: target.to_path_buf(), staging: staging.to_path_buf(),
        parent, workspace_record, parent_stamp, staging_stamp: publication_file_stamp(staging), source_stamp: publication_file_stamp(source) };
    if !valid_location(&location, key) { return Err("Invalid delivery staging location.".into()); }
    let locator = locator_directory()?.join(format!("{STAGING_PREFIX}{key}.yaml"));
    match fs::symlink_metadata(&locator) {
        Err(error) if error.kind() == ErrorKind::NotFound => {}
        _ => return Err("Delivery staging locator already exists or is inaccessible.".into()),
    }
    write_yaml_file(&locator, &location)?;
    Ok(locator)
}

fn staging_locator_key(name: &str) -> Option<&str> {
    name.strip_prefix(STAGING_PREFIX)?.strip_suffix(".yaml")
}
pub(in crate::infrastructure) fn forget_staging(locator: &Path) {
    if let Err(error) = fs::remove_file(locator) {
        if error.kind() != ErrorKind::NotFound { eprintln!("[delivery] Could not remove staging locator {}: {error}", locator.display()); }
    }
}

fn locator_id(name: &str, prefix: &str, len: usize) -> Option<String> {
    let id = name.strip_prefix(prefix)?.strip_suffix(".yaml")?;
    (id.len() == len && id.bytes().all(|b| b.is_ascii_hexdigit())).then(|| id.to_owned())
}

/// Inspect known roots only. When maintaining under the exclusive instance
/// gate, reclaim a destination temporary copy only with stable object identity
/// and an intact original source. Discovery alone never authorizes deletion.
pub(in crate::infrastructure) fn inspect_locations(notices: &mut Vec<String>, maintain: bool) -> Vec<PathBuf> {
    let mut roots = Vec::new();
    let directories = match locator_read_directories() {
        Ok(directories) => directories,
        Err(e) => { notices.push(e); return roots; }
    };
    for data in directories {
        let entries = match fs::read_dir(data) {
            Ok(entries) => entries,
            Err(e) => { notices.push(format!("Could not inspect download recovery locations: {e}")); continue; }
        };
        for entry in entries {
            let entry = match entry { Ok(entry) => entry, Err(e) => { notices.push(format!("Could not inspect download recovery location: {e}")); continue; } };
            let name = entry.file_name();
            let Some(name) = name.to_str() else { continue; };
            let path = entry.path();
            if let Some(id) = locator_id(name, ROOT_PREFIX, 64) {
                let Some(location) = read_regular_yaml::<RootLocation>(&path).filter(|location| location.root.is_absolute()
                    && location.canonical.is_absolute() && path_key(&location.canonical) == id) else {
                    notices.push(format!("Invalid download root locator: {}", path.display())); continue;
                };
                match managed_cache_cleanup_root(&location.root) {
                    Ok(Some(root)) if root == location.canonical => roots.push(root),
                    Ok(None) if maintain && location.parent_stamp.as_ref().is_some_and(|stamp| {
                        location.canonical.parent().and_then(publication_directory_stamp).is_some_and(|actual| stamp.same_object(&actual))
                    }) => forget_staging(&path),
                    _ => notices.push(format!("Previously used download workspace root unavailable or no longer verified: {}. Retained locator; no files changed.", location.root.display())),
                }
            } else if let Some(id) = staging_locator_key(name) {
                let Some(location) = read_regular_yaml::<StagingLocation>(&path).filter(|location| valid_location(location, &id)) else {
                    notices.push(format!("Invalid delivery staging locator: {}", path.display())); continue;
                };
                let same_parent = location.staging.parent().and_then(|p| p.canonicalize().ok()).as_ref() == Some(&location.parent);
                let verified_parent = same_parent && location.parent_stamp.as_ref().is_some_and(|stamp|
                    publication_directory_stamp(&location.parent).is_some_and(|actual| stamp.same_object(&actual)));
                match fs::symlink_metadata(&location.staging) {
                    Err(e) if maintain && verified_parent && e.kind() == ErrorKind::NotFound => {
                        // The same destination directory exists; only the
                        // disposable pointer is gone. Do not infer publication.
                        forget_staging(&path);
                    }
                    Ok(m) if same_parent && !cache_metadata_is_link(&m) && m.is_file() => {
                        if maintain && verified_parent && staging_is_disposable(&location) {
                            match fs::remove_file(&location.staging) {

                                Ok(()) => { forget_staging(&path); continue; }
                                Err(e) => notices.push(format!("Could not reclaim delivery staging {}: {e}", location.staging.display())),
                            }
                        }
                        notices.push(format!("Retained delivery staging (publication not inferred): {}\nOriginal workspace source: {}\nIntended destination: {}", location.staging.display(), location.source.display(), location.target.display()));
                    }
                    _ => notices.push(format!("Delivery staging unavailable or changed: {}. Retained locator; do not delete or replay blindly.", location.staging.display())),
                }
            }
        }
    }
    roots
}

/// Cleanup of the active root must not silently remove a retained external
/// copy or chapter staging if an old output directory is now under cache.
pub(super) fn verify_staging_outside_cleanup(targets: &[PathBuf]) -> Result<(), String> {
    if targets.is_empty() { return Ok(()); }
    for data in locator_read_directories()? {
        for entry in fs::read_dir(data).map_err(|e| e.to_string())? {
            let entry = entry.map_err(|e| e.to_string())?;
            let name = entry.file_name();
            let Some(id) = name.to_str().and_then(|name| staging_locator_key(name)) else { continue; };
            let location = read_regular_yaml::<StagingLocation>(&entry.path()).filter(|location| valid_location(location, &id))
                .ok_or_else(|| format!("Cannot verify delivery staging locator {}", entry.path().display()))?;
            // Compare the recorded parent and the current resolved parent, without
            // following a replaced staging entry (e.g. a junction) itself.
            if let Ok(source) = location.source.canonicalize() {
                if targets.iter().any(|target| super::cleanup::flat_source(target, &source)
                    || super::workspace_id(target).is_some() && source.starts_with(target)) {
                    return Err(format!("Cache cleanup would remove the source of retained staging: {}", location.source.display()));
                }
            }
            let name = location.staging.file_name().ok_or("Invalid delivery staging name.")?;
            let recorded = location.parent.join(name);
            let overlaps = |path: &Path| targets.iter().any(|target| path.starts_with(target) || target.starts_with(path));
            if overlaps(&recorded) {
                return Err(format!("Cache cleanup would overlap retained delivery staging: {}", recorded.display()));
            }
            let parent = location.staging.parent().ok_or("Missing delivery staging parent.")?;
            match parent.canonicalize() {
                Ok(parent) if overlaps(&parent.join(name)) => {
                    return Err(format!("Cache cleanup would overlap retained delivery staging: {}", location.staging.display()));
                }
                Ok(_) => {},
                Err(e) if e.kind() == ErrorKind::NotFound => {},
                Err(e) => return Err(format!("Cannot verify delivery staging {}: {e}", location.staging.display())),
            }
        }
    }
    Ok(())
}

fn staging_is_disposable(location: &StagingLocation) -> bool {
    if source_record(&location.source).as_ref() != Some(&location.workspace_record) { return false; }
    let Some(parent) = location.workspace_record.parent() else { return false; };
    let root = if flat_record_id(&location.workspace_record).is_some() { Some(parent) } else { parent.parent() };
    if !root.is_some_and(|root| matches!(managed_cache_cleanup_root(root), Ok(Some(_)))) { return false; }
    location.staging_stamp.as_ref().is_some_and(|expected| {
        publication_file_stamp(&location.staging).is_some_and(|actual| expected.same_object(&actual))
    }) && location.source_stamp.as_ref().is_some_and(|expected| {
        publication_file_stamp(&location.source).as_ref() == Some(expected)
    })
}
