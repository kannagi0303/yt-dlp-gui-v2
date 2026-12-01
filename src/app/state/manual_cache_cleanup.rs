//! Explicitly scoped manual cache cleanup for per-installation cache roots.
//! Never clear an arbitrary configured/shared parent directory.
use super::*;
use std::io::{Error, ErrorKind};
use crate::infrastructure::runtime_paths::{
    cache_metadata_is_link, managed_cache_cleanup_root, plain_cache_directory,
};

// Existing, reproducible cache namespaces only. Never include manifest, state,
// temp, download or transcode work here: their consumers still own their lifecycle.
// Explicitly disposable download workspaces are separately planned and guarded.
// The installation gate is not a cache payload; its handle owner retires it.
const REGENERABLE_CACHE_DIRS: &[&str] = &[
    "audio",
    crate::infrastructure::queue_thumbnail_cache::DIRECTORY,
    "queue-thumbnails-v1",
    "yt-dlp",
    "deno",
];
// SQLite may leave these exact sidecar names after an interrupted transaction.
// Do not remove arbitrary files or directories with a matching prefix.
const GALLERY_CACHE_SIDECAR_SUFFIXES: &[&str] = &["-journal", "-wal", "-shm", ""];

fn gallery_cache_targets(root: &Path) -> impl Iterator<Item = PathBuf> + '_ {
    GALLERY_CACHE_SIDECAR_SUFFIXES.iter().map(move |suffix| {
        root.join(format!("{}{}", crate::infrastructure::runtime_paths::GALLERY_CACHE_FILE, suffix))
    })
}

pub(super) fn manual_cache_targets(root: &Path) -> impl Iterator<Item = PathBuf> + '_ {
    REGENERABLE_CACHE_DIRS.iter().map(move |name| root.join(name))
        .chain(gallery_cache_targets(root))
}

pub(super) fn calculate_cache_management_summary(root: &Path) -> CacheManagementSummary {
    let root = match managed_cache_cleanup_root(root) {
        Ok(Some(root)) => root,
        Ok(None) => return CacheManagementSummary { available: true, ..Default::default() },
        Err(_) => return CacheManagementSummary::default(),
    };
    let total_bytes = dir_size_bytes(&root);
    use crate::infrastructure::download_workspace_recovery::cleanup;
    let flat_bytes = cleanup::flat_workspace_bytes(&root);
    let workspace_bytes = fs::read_dir(&root).ok().into_iter().flatten().filter_map(Result::ok)
        .map(|entry| entry.path())
        .filter(|path| plain_cache_directory(path) && cleanup::is_download_workspace(path))
        .map(|path| dir_size_bytes(&path)).fold(flat_bytes, u64::saturating_add);
    let music_root = root.join("audio");
    let music_bytes = dir_size_bytes(&music_root);
    let expired_music_bytes = expired_music_cache_size_bytes(&music_root);
    CacheManagementSummary { available: true, total_bytes, music_bytes, expired_music_bytes, workspace_bytes }
}

fn dir_size_bytes(path: &Path) -> u64 {
    let Ok(metadata) = fs::symlink_metadata(path) else { return 0; };
    if cache_metadata_is_link(&metadata) { return 0; }
    if metadata.is_file() { return metadata.len(); }
    if !metadata.is_dir() { return 0; }
    fs::read_dir(path).ok().into_iter().flatten().filter_map(Result::ok)
        .map(|entry| dir_size_bytes(&entry.path())).sum()
}

pub(super) fn expired_music_cache_size_bytes(root: &Path) -> u64 {
    if !plain_cache_directory(root) {
        return 0;
    }
    let Ok(entries) = fs::read_dir(root) else {
        return 0;
    };
    entries
        .filter_map(Result::ok)
        .map(|entry| entry.path())
        .filter(|path| music_cache_dir_is_expired(path))
        .map(|path| dir_size_bytes(&path))
        .sum()
}

pub(super) fn remove_expired_music_cache_dirs(root: &Path) -> std::io::Result<CacheRemovalSummary> {
    let mut summary = CacheRemovalSummary::default();
    match fs::symlink_metadata(root) {
        Err(error) if error.kind() == ErrorKind::NotFound => return Ok(summary),
        Err(error) => return Err(error),
        Ok(metadata) if metadata.is_dir() && !cache_metadata_is_link(&metadata) => {}
        Ok(_) => return Err(Error::new(ErrorKind::InvalidInput, "Refusing to scan a linked or non-directory audio cache.")),
    }
    let entries = fs::read_dir(root)?;

    for entry in entries {
        let path = entry?.path();
        if !music_cache_dir_is_expired(&path) {
            continue;
        }
        let bytes = dir_size_bytes(&path);
        remove_path(&path)?;
        summary.bytes = summary.bytes.saturating_add(bytes);
        summary.entries = summary.entries.saturating_add(1);
    }
    Ok(summary)
}

fn music_cache_dir_is_expired(path: &Path) -> bool {
    crate::infrastructure::audio_cache_policy::audio_cache_directory_is_expired(path)
}

pub(super) fn remove_path_contents_or_dir(path: &Path) -> std::io::Result<CacheRemovalSummary> {
    let metadata = match fs::symlink_metadata(path) {
        Ok(metadata) => metadata,
        Err(error) if error.kind() == ErrorKind::NotFound => return Ok(CacheRemovalSummary::default()),
        Err(error) => return Err(error),
    };
    if !metadata.is_dir() || cache_metadata_is_link(&metadata) {
        return Err(Error::new(ErrorKind::InvalidInput,
            format!("Refusing to clear a non-directory or linked cache path: {}", path.display())));
    }
    let bytes = dir_size_bytes(path);
    remove_path(path)?;
    Ok(CacheRemovalSummary { bytes, entries: 1 })
}

pub(super) fn remove_safe_app_cache_contents(root: &Path, approved_targets: &[PathBuf]) -> std::io::Result<CacheRemovalSummary> {
    let mut summary = CacheRemovalSummary::default();
    for path in REGENERABLE_CACHE_DIRS.iter().map(|name| root.join(name)) {
        let removed = remove_path_contents_or_dir(&path)?;
        summary.bytes = summary.bytes.saturating_add(removed.bytes);
        summary.entries = summary.entries.saturating_add(removed.entries);
    }
    for path in gallery_cache_targets(root) {
        let metadata = match fs::symlink_metadata(&path) {
            Ok(metadata) => metadata,
            Err(error) if error.kind() == ErrorKind::NotFound => continue,
            Err(error) => return Err(error),
        };
        if !metadata.is_file() || cache_metadata_is_link(&metadata) {
            return Err(Error::new(ErrorKind::InvalidInput,
                format!("Refusing to clear a linked or non-file gallery cache: {}", path.display())));
        }
        fs::remove_file(&path)?;
        summary.bytes = summary.bytes.saturating_add(metadata.len());
        summary.entries = summary.entries.saturating_add(1);
    }
    use crate::infrastructure::download_workspace_recovery::cleanup;
    let mut scan = cleanup::WorkspaceScan::scan(root)?;
    for path in approved_targets.iter().filter(|path| cleanup::is_download_workspace(path)) {
        if let Some(bytes) = scan.reclaim(path)? {
            summary.bytes = summary.bytes.saturating_add(bytes);
            summary.entries = summary.entries.saturating_add(1);
        }
    }
    Ok(summary)
}

fn remove_path(path: &Path) -> std::io::Result<()> {
    // Rust's remove_dir_all does not follow symlinks; the top-level target
    // also must be an ordinary directory, not a Windows junction/reparse point.
    if !plain_cache_directory(path) {
        return Err(Error::new(ErrorKind::InvalidInput, "Refusing to remove a linked cache directory."));
    }
    crate::infrastructure::runtime_paths::reclaim_owned_tree(path).map(|_| ())
}
