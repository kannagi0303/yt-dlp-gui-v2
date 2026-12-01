//! Cache maintenance for inactive, non-replacement download workspaces.
//! Whole-cache callers hold the exclusive installation gate. Parallel flat
//! cleanup holds shared cache access and each selected task lease.
use super::{Journal, RECORD, read_regular_yaml, workspace_id};
use super::super::runtime_paths::{cache_metadata_is_link, plain_cache_directory};
use super::super::download_workspace::{artifact_id, flat_record_id};
use std::{collections::BTreeMap, fs, io, path::{Path, PathBuf}};

pub(crate) fn is_download_workspace(path: &Path) -> bool {
    flat_record_id(path).is_some() || gallery_journal(path).is_some()
}

pub(crate) fn flat_workspace_bytes(root: &Path) -> u64 {
    fs::read_dir(root).ok().into_iter().flatten().filter_map(Result::ok)
        .filter_map(|entry| {
            let path = entry.path();
            let id = artifact_id(path.file_name()?.to_str()?)?;
            let record = root.join(format!("{id}{}", super::super::download_workspace::FLAT_RECORD_SUFFIX));
            let metadata = fs::symlink_metadata(path).ok()?;
            (metadata.is_file() && !cache_metadata_is_link(&metadata)
                && fs::symlink_metadata(record).is_ok_and(|m| m.is_file() && !cache_metadata_is_link(&m)))
                .then_some(metadata.len())
        }).fold(0, u64::saturating_add)
}

fn gallery_journal(path: &Path) -> Option<Journal> {
    workspace_id(path)?;
    if !plain_cache_directory(path) { return None; }
    let journal = read_regular_yaml::<Journal>(&path.join(RECORD))?;
    matches!(journal.operation.as_str(), "gallery_zip" | "gallery_files").then_some(journal)
}

/// New lifetime-managed private workspaces may contain arbitrary tool scratch
/// names. The directory, not a guessed extension list, is the disposal unit.
/// Confirmed but unpublished media and ambiguous or replacement delivery remain
/// protected. Unreleased intermediate journal formats are not migrated.
fn disposable_private_tree(path: &Path) -> bool {
    let Some(journal) = gallery_journal(path) else { return false; };
    if !journal.managed_lifecycle || journal.workspace.is_some() || journal.recovery_record.is_some()
        {
        return false;
    }
    let Some(destination) = journal.destination.as_ref() else { return false; };
    // The task was admitted outside its own cache. Recheck a reachable
    // destination before deleting. An offline destination is not proof of an
    // unpublished/committed payload, but a downloading journal never delivered.
    if !destination.is_absolute() || destination.starts_with(path) { return false; }
    if matches!(journal.state.as_str(), "downloading" | "discarded") {
        return journal.source.is_none() && journal.artifacts.is_none() && journal.publication.is_none()
            && (journal.state == "discarded" || scratch_only(path));
    }
    let journal_only = fs::read_dir(path).ok().is_some_and(|mut entries| {
        entries.next().is_some_and(|entry| entry.is_ok_and(|e| e.file_name() == RECORD))
            && entries.next().is_none()
    });
    if !outside_workspace(path, destination) && !(journal.state == "delivered" && journal_only) { return false; }
    let cancelled = journal.state == "delivery_cancelled";
    if !cancelled && journal.state != "delivered" { return false; }
    if let Some(artifacts) = &journal.artifacts {
        !artifacts.is_empty() && artifacts.iter().all(|a| {
            a.state == (if cancelled { "pending" } else { "committed" })
                && a.staged.is_none() && a.backup.is_none() && a.replacement_publication.is_none()
                && (!cancelled || (a.publication.is_none() && a.directory_publication.is_none()))
                && a.destination.as_deref().is_some_and(|target| outside_workspace(path, target)
                    || (!cancelled && journal_only && target.is_absolute() && !target.starts_with(path)))
        })
    } else {
        matches!(journal.operation.as_str(), "subtitle_export" | "lyrics_cache") && journal.source.is_some() && (!cancelled || journal.publication.is_none())
    }
}

// A crash can occur after the tool produced a complete file but before the
// journal advances. Only automatically discard recognizable unfinished files
// in an uncommitted workspace, unless a retry explicitly superseded it.
fn scratch_only(path: &Path) -> bool {
    let Ok(entries) = fs::read_dir(path) else { return false; };
    entries.into_iter().all(|entry| {
        let Ok(entry) = entry else { return false; };
        let Ok(meta) = fs::symlink_metadata(entry.path()) else { return false; };
        if cache_metadata_is_link(&meta) { return false; }
        if meta.is_dir() { return scratch_only(&entry.path()); }
        if !meta.is_file() { return false; }
        let name = entry.file_name().to_string_lossy().to_ascii_lowercase();
        name == RECORD || unfinished(&name, meta.len())
    })
}

fn unfinished(name: &str, bytes: u64) -> bool {
    bytes == 0 || [".part", ".aria2", ".ytdl", ".tmp"].iter().any(|suffix| name.ends_with(*suffix))
        || name.rsplit_once('.').and_then(|(stem, _)| stem.rsplit_once('.'))
            .is_some_and(|(_, suffix)| matches!(suffix, "tmp" | "part" | "cover-pass" | "metadata-pass"))
        || name.rsplit_once(".part-frag").is_some_and(|(_, id)| !id.is_empty() && id.bytes().all(|b| b.is_ascii_digit()))
}

pub(super) fn flat_source(record: &Path, source: &Path) -> bool {
    let Some(id) = flat_record_id(record) else { return false; };
    let Some(name) = source.file_name().and_then(|name| name.to_str()) else { return false; };
    if artifact_id(name) != Some(id) || flat_record_id(source).is_some() { return false; }
    source.parent() == record.parent()
        || source.parent().and_then(|path| path.canonicalize().ok())
            .is_some_and(|parent| record.parent().and_then(|path| path.canonicalize().ok()) == Some(parent))
}

pub(super) fn flat_members(record: &Path) -> io::Result<Vec<(PathBuf, u64)>> {
    let root = record.parent().filter(|root| plain_cache_directory(root))
        .ok_or_else(|| io::Error::other("Unsafe download cache directory."))?;
    let mut members = Vec::new();
    for entry in fs::read_dir(root)? {
        let path = entry?.path();
        if !flat_source(record, &path) { continue; }
        let info = fs::symlink_metadata(&path)?;
        if !info.is_file() || cache_metadata_is_link(&info) {
            return Err(io::Error::other("Unsafe download attempt entry."));
        }
        members.push((path, info.len()));
    }
    Ok(members)
}

fn disposable_flat(record: &Path) -> Option<Vec<(PathBuf, u64)>> {
    let members = flat_members(record).ok()?;
    disposable_flat_with_members(record, &members).map(|_| members)
}

fn disposable_flat_with_members(record: &Path, members: &[(PathBuf, u64)]) -> Option<()> {
    // A process can die between exclusive empty-record creation and its
    // first YAML commit. A zero-byte exact attempt record plus only scratch
    // members is disposable under the existing installation cleanup gate.
    if fs::symlink_metadata(record).is_ok_and(|m| m.is_file() && !cache_metadata_is_link(&m) && m.len() == 0) {
        return members.iter().all(|(path, size)| path.file_name().and_then(|n| n.to_str())
            .is_some_and(|name| unfinished(&name.to_ascii_lowercase(), *size))).then_some(());
    }
    let journal = read_regular_yaml::<Journal>(record)?;
    if !journal.managed_lifecycle || !journal.belongs_to(record) || journal.workspace.is_some() || journal.recovery_record.is_some()
        || !matches!(journal.operation.as_str(), "media_download" | "subtitle_export" | "lyrics_cache" | "music_chapters") {
        return None;
    }
    let destination = journal.destination.as_deref().filter(|path| path.is_absolute() && !flat_source(record, path))?;
    if destination == record { return None; }
    if matches!(journal.state.as_str(), "downloading" | "discarded") {
        return (journal.source.is_none() && journal.artifacts.is_none() && journal.publication.is_none()
            && (journal.state == "discarded" || members.iter().all(|(path, size)| {
                path.file_name().and_then(|name| name.to_str()).is_some_and(|name| unfinished(&name.to_ascii_lowercase(), *size))
            }))).then_some(());
    }
    let cancelled = journal.state == "delivery_cancelled";
    if !cancelled && journal.state != "delivered" { return None; }
    let mut recorded = Vec::new();
    if let Some(artifacts) = &journal.artifacts {
        if artifacts.is_empty() { return None; }
        for artifact in artifacts {
            if artifact.state != (if cancelled { "pending" } else { "committed" })
                || artifact.backup.is_some() || artifact.replacement_publication.is_some()
                || artifact.staged.as_ref().is_some_and(|path| !fs::symlink_metadata(path).is_err_and(|e| e.kind() == io::ErrorKind::NotFound))
                || cancelled && (artifact.publication.is_some() || artifact.directory_publication.is_some()) { return None; }
            let source = artifact.source.as_deref().filter(|source| flat_source(record, source))?;
            let target = artifact.destination.as_deref().filter(|target| target.is_absolute() && *target != record && !flat_source(record, target))?;
            if !members.is_empty() && !target.parent().is_some_and(plain_cache_directory) { return None; }
            recorded.push(source);
        }
    } else {
        if !matches!(journal.operation.as_str(), "subtitle_export" | "lyrics_cache")
            || cancelled && journal.publication.is_some() { return None; }
        recorded.push(journal.source.as_deref().filter(|source| flat_source(record, source))?);
    }
    recorded.extend(journal.chapter_files.iter().map(PathBuf::as_path));
    members.iter().all(|(file, _)| recorded.contains(&file.as_path())).then_some(())
}

pub(super) fn remove_flat_members(record: &Path, members: Vec<(PathBuf, u64)>) -> io::Result<u64> {
    let mut bytes = fs::symlink_metadata(record)?.len();
    for (file, size) in members {
        fs::remove_file(file)?;
        bytes = bytes.saturating_add(size);
    }
    fs::remove_file(record)?;
    Ok(bytes)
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

/// One inventory of the flat cache. Consumers must hold either the exclusive
/// installation gate or the per-task leases acquired before inventory. Unknown,
/// linked or unreadable members invalidate only their own attempt group.
/// No persistent index and no prediction of media suffixes.
pub(crate) struct WorkspaceScan {
    root: PathBuf,
    records: Vec<PathBuf>,
    groups: BTreeMap<String, Option<Vec<(PathBuf, u64)>>>,
}

impl WorkspaceScan {
    pub(crate) fn scan(root: &Path) -> io::Result<Self> {
        if !plain_cache_directory(root) {
            return Err(io::Error::other("Unsafe download cache directory."));
        }
        let mut records = Vec::new();
        let mut groups = BTreeMap::new();
        for entry in fs::read_dir(root)? {
            let path = entry?.path();
            if let Some(id) = flat_record_id(&path) {
                groups.entry(id.to_owned()).or_insert_with(|| Some(Vec::new()));
                records.push(path);
                continue;
            }
            if workspace_id(&path).is_some() {
                records.push(path);
                continue;
            }
            let Some(id) = path.file_name().and_then(|name| name.to_str()).and_then(artifact_id) else { continue; };
            let group = groups.entry(id.to_owned()).or_insert_with(|| Some(Vec::new()));
            match fs::symlink_metadata(&path) {
                Ok(info) if info.is_file() && !cache_metadata_is_link(&info) => {
                    if let Some(members) = group.as_mut() { members.push((path, info.len())); }
                }
                _ => *group = None,
            }
        }
        Ok(Self { root: root.to_path_buf(), records, groups })
    }

    /// Parallel maintenance: reserve idle task IDs first, then inventory only
    /// after reservations. A task created or completed during the first pass
    /// cannot make an older inventory authoritative. Two linear passes, no
    /// re-enumeration for each task, no permanent index.
    pub(crate) fn scan_idle_flat(root: &Path) -> io::Result<(Self, Vec<super::super::cache_lock::DownloadTaskLease>)> {
        use super::super::cache_lock::DownloadTaskLease;
        if !plain_cache_directory(root) { return Err(io::Error::other("Unsafe download cache directory.")); }
        let mut reserved = BTreeMap::new();
        for entry in fs::read_dir(root)? {
            let path = entry?.path();
            let Some(id) = flat_record_id(&path) else { continue; };
            match DownloadTaskLease::try_acquire(id) {
                Ok(lease) => { reserved.insert(id.to_owned(), lease); },
                Err(e) if e.kind() == io::ErrorKind::WouldBlock => {},
                Err(e) => return Err(e),
            }
        }
        let mut scan = Self::scan(root)?;
        scan.records.retain(|path| {
            if !flat_record_id(path).is_some_and(|id| reserved.contains_key(id)) { return false; }
            // Losing a parent process can close its task marker before the
            // kernel finishes terminating every descendant. Do not widen
            // crash-interrupted downloading/empty-journal reclamation to the
            // concurrent path. The owning Drop or existing exclusive whole-
            // cache maintenance handles those; terminal journals suffice here.
            read_regular_yaml::<Journal>(path).is_some_and(|journal| {
                journal.belongs_to(path) && matches!(journal.state.as_str(), "discarded" | "delivered" | "delivery_cancelled")
            })
        });
        Ok((scan, reserved.into_values().collect()))
    }

    pub(crate) fn disposable_paths(&self) -> Vec<PathBuf> {
        self.records.iter().filter(|path| {
            if let Some(id) = flat_record_id(path) {
                let Some(Some(members)) = self.groups.get(id) else { return false; };
                disposable_flat_with_members(path, members).is_some()
            } else { disposable_private_tree(path) }
        }).cloned().collect()
    }

    /// Recheck the journal and each discovered member, not the entire cache.
    /// Cooperating producers cannot add members under the selected task lease
    /// or exclusive installation cleanup gate.
    pub(crate) fn reclaim(&mut self, path: &Path) -> io::Result<Option<u64>> {
        if path.parent() != Some(self.root.as_path()) { return Ok(None); }
        if let Some(id) = flat_record_id(path) {
            let Some(Some(members)) = self.groups.remove(id) else { return Ok(None); };
            for (file, size) in &members {
                let info = fs::symlink_metadata(file)?;
                if !info.is_file() || cache_metadata_is_link(&info) || info.len() != *size {
                    return Ok(None);
                }
            }
            return disposable_flat_with_members(path, &members)
                .map(|_| remove_flat_members(path, members)).transpose();
        }
        reclaim_workspace(path)
    }
}

pub(crate) fn disposable_workspaces(root: &Path) -> io::Result<Vec<PathBuf>> {
    Ok(WorkspaceScan::scan(root)?.disposable_paths())
}

/// Revalidate immediately before deleting the owned private tree. The
/// current journal is removed last by the common reclamation routine.
pub(crate) fn reclaim_workspace(path: &Path) -> io::Result<Option<u64>> {
    if flat_record_id(path).is_some() {
        return disposable_flat(path).map(|members| remove_flat_members(path, members)).transpose();
    }
    if !disposable_private_tree(path) { return Ok(None); }
    super::super::runtime_paths::reclaim_journaled_tree(path, RECORD).map(Some)
}
