//! Cache maintenance for terminal, non-replacement download workspaces.
//! The caller holds the installation cleanup gate and verifies protected paths.
use super::{Journal, RECORD, read_regular_yaml, workspace_id};
use super::super::runtime_paths::{cache_metadata_is_link, plain_cache_directory};
use std::{collections::HashSet, fs, io, path::{Path, PathBuf}};

pub(crate) fn is_download_workspace(path: &Path) -> bool { workspace_id(path).is_some() }

/// A cleanup plan is deliberately flat and closed: every remaining payload
/// must be an explicitly cancelled, unpublished source. Completed journals
/// can be removed only when no payload remains. Unknown files/dirs, links,
/// ambiguous publication and replacement records are never disposable here.
fn plan(path: &Path, allow_cancelled_payload: bool) -> io::Result<Option<Vec<PathBuf>>> {
    if !is_download_workspace(path) || !plain_cache_directory(path) { return Ok(None); }
    let record = path.join(RECORD);
    let Some(journal) = read_regular_yaml::<Journal>(&record) else { return Ok(None); };
    if journal.workspace.is_some() || journal.recovery_directory.is_some()
        || !matches!(journal.operation.as_str(), "media_download" | "subtitle_export" | "gallery_zip" | "gallery_files" | "music_chapters") {
        return Ok(None);
    }
    let cancelled = journal.state == "delivery_cancelled";
    let completed = journal.state == "delivered";
    if !cancelled && !completed { return Ok(None); }
    if cancelled && !journal.destination.as_deref().is_some_and(|target| outside_workspace(path, target)) {
        return Ok(None);
    }
    let mut allowed = HashSet::new();
    if let Some(artifacts) = &journal.artifacts {
        if artifacts.is_empty() || artifacts.iter().any(|a| {
            a.state != (if cancelled { "pending" } else { "committed" })
                || a.staged.is_some() || a.backup.is_some() || a.replacement_publication.is_some()
                || (cancelled && (a.publication.is_some() || a.directory_publication.is_some()))
        }) { return Ok(None); }
        if cancelled {
            for artifact in artifacts {
                let Some(source) = &artifact.source else { return Ok(None); };
                if !insert_source(path, source, &mut allowed)
                    || !artifact.destination.as_deref().is_some_and(|target| outside_workspace(path, target)) { return Ok(None); }
            }
        }
    } else {
        // The sole non-group delivery record is a subtitle export.
        if journal.operation != "subtitle_export" { return Ok(None); }
        let Some(source) = &journal.source else { return Ok(None); };
        if cancelled && (journal.publication.is_some()
            || !insert_source(path, source, &mut allowed)) { return Ok(None); }
    }
    let mut files = Vec::new();
    for entry in fs::read_dir(path)? {
        let entry = entry?;
        let file = entry.path();
        let metadata = fs::symlink_metadata(&file)?;
        if !metadata.is_file() || cache_metadata_is_link(&metadata) { return Ok(None); }
        if file == record { continue; }
        if !cancelled || !allow_cancelled_payload || !allowed.contains(&entry.file_name()) { return Ok(None); }
        files.push(file);
    }
    // A missing record (including an external race) is not a cleanup plan.
    if !fs::symlink_metadata(&record).is_ok_and(|m| m.is_file() && !cache_metadata_is_link(&m)) { return Ok(None); }
    files.push(record); // keep the journal until the last payload is removed
    Ok(Some(files))
}

// A destination inside the private directory is never disposable. For an
// absent output, verify its existing parent rather than guessing a path.
fn outside_workspace(workspace: &Path, target: &Path) -> bool {
    if !target.is_absolute() { return false; }
    match target.canonicalize() {
        Ok(path) => !path.starts_with(workspace),
        Err(e) if e.kind() == io::ErrorKind::NotFound => target.parent()
            .and_then(|parent| parent.canonicalize().ok())
            .is_some_and(|parent| !parent.starts_with(workspace)),
        Err(_) => false,
    }
}

fn insert_source(workspace: &Path, source: &Path, names: &mut HashSet<std::ffi::OsString>) -> bool {
    let Some(parent) = source.parent() else { return false; };
    let Some(name) = source.file_name() else { return false; };
    source.is_absolute() && plain_cache_directory(parent)
        && parent.canonicalize().ok().as_deref() == Some(workspace)
        && !name.to_string_lossy().eq_ignore_ascii_case(RECORD)
        && !name.to_string_lossy().contains(':') && names.insert(name.to_os_string())
}

pub(crate) fn disposable_workspaces(root: &Path, allow_cancelled_payload: bool) -> io::Result<Vec<PathBuf>> {
    let mut result = Vec::new();
    for entry in fs::read_dir(root)? {
        let path = entry?.path();
        if plan(&path, allow_cancelled_payload)?.is_some() { result.push(path); }
    }
    Ok(result)
}

/// Revalidate immediately before deleting. No recursive deletion, no target
/// media access and no deletion based merely on a name, age or file count.
pub(crate) fn reclaim_workspace(path: &Path, allow_cancelled_payload: bool) -> io::Result<Option<u64>> {
    let Some(files) = plan(path, allow_cancelled_payload)? else { return Ok(None); };
    let mut bytes = 0u64;
    for file in files {
        if !plain_cache_directory(path) {
            return Err(io::Error::new(io::ErrorKind::InvalidInput, "Workspace directory changed during cleanup."));
        }
        let metadata = fs::symlink_metadata(&file)?;
        if !metadata.is_file() || cache_metadata_is_link(&metadata) {
            return Err(io::Error::new(io::ErrorKind::InvalidInput, "Workspace changed during cleanup."));
        }
        fs::remove_file(file)?;
        bytes = bytes.saturating_add(metadata.len());
    }
    fs::remove_dir(path)?;
    Ok(Some(bytes))
}
