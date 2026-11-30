//! Shared private gallery workspace and actual nested output validation.
use std::{collections::{HashMap, HashSet}, fs, path::{Path, PathBuf}, sync::atomic::{AtomicBool, Ordering}};
use super::{download_workspace::{DownloadWorkspace, DELIVERY_CANCELLED}, runtime_paths::{cache_metadata_is_link, plain_cache_directory}};

pub(crate) struct GalleryFilesWorkspace {
    workspace: DownloadWorkspace,
    media: PathBuf,
}

impl GalleryFilesWorkspace {
    pub(crate) fn new(root: &Path, destination: &Path) -> Result<Self, String> {
        let workspace = DownloadWorkspace::create_gallery_files(root, destination)?;
        let media = workspace.path().join("gallery");
        fs::create_dir(&media).map_err(|e| format!("Could not create gallery workspace: {e}"))?;
        Ok(Self { workspace, media })
    }
    pub(crate) fn path(&self) -> &Path { &self.media }
    pub(crate) fn deliver(&self, reported: &[PathBuf], cancel: &AtomicBool,
        committed: impl FnMut(&Path, &Path)) -> Result<String, String> {
        self.workspace.deliver_gallery_files(&self.media, reported, cancel, committed)
            .map_err(|error| if error == DELIVERY_CANCELLED { error } else {
                format!("{error} Workspace retained at {}", self.workspace.path().display())
            })
    }
}

// gallery-dl may report a Windows verbatim path. Normalize only the root
// prefix, then inspect every component before allowing the XMP writer to act.
pub(crate) fn verified_gallery_media(root: &Path, reported: &Path) -> Result<PathBuf, String> {
    let relative = crate::infrastructure::browser_gallery_path::gallery_browser_relative_path(reported, root)?;
    if !plain_cache_directory(root) {
        return Err("Unsafe gallery workspace root.".to_owned());
    }
    let mut current = root.to_path_buf();
    let mut parts = relative.split('/').peekable();
    while let Some(part) = parts.next() {
        if part == "." || part == ".." || part.ends_with(['.', ' ']) {
            return Err("Invalid gallery workspace path component.".to_owned());
        }
        current.push(part);
        let metadata = fs::symlink_metadata(&current).map_err(|e| format!("Could not inspect gallery output: {e}"))?;
        if cache_metadata_is_link(&metadata)
            || (parts.peek().is_some() && !metadata.is_dir())
            || (parts.peek().is_none() && (!metadata.is_file() || metadata.len() == 0)) {
            return Err(format!("Invalid gallery output: {}", current.display()));
        }
    }
    Ok(current)
}

// Reject known scratch suffixes, including compound forms such as .part.mp4.
// Never infer the set of expected image/video extensions.
fn is_unfinished_gallery_file(name: &str) -> bool {
    let lower = name.to_ascii_lowercase();
    let scratch = |part: &str| matches!(part, "part" | "tmp" | "temp" | "aria2" | "ytdl")
        || part.starts_with("part-frag");
    lower.starts_with(".gallery-xmp-") || lower.rsplit_once('.').is_some_and(|(stem, suffix)| {
        scratch(suffix) || stem.rsplit_once('.').is_some_and(|(_, part)| scratch(part))
    })
}

pub(crate) fn gallery_files(directory: &Path, cancelled: &AtomicBool) -> Result<(Vec<PathBuf>, Vec<PathBuf>), String> {
    if !plain_cache_directory(directory) { return Err("Unsafe gallery workspace directory.".to_owned()); }
    let mut pending = vec![directory.to_path_buf()];
    let mut directories = Vec::new();
    let mut files = Vec::new();
    let mut names = HashSet::new();
    while let Some(parent) = pending.pop() {
        if cancelled.load(Ordering::Acquire) { return Err(DELIVERY_CANCELLED.to_owned()); }
        for entry in fs::read_dir(&parent)
            .map_err(|error| format!("Could not list downloaded gallery files: {error}"))? {
            let path = entry.map_err(|error| format!("Could not inspect gallery file: {error}"))?.path();
            let metadata = fs::symlink_metadata(&path).map_err(|e| e.to_string())?;
            let name = path.file_name().and_then(|n| n.to_str()).ok_or("Invalid gallery filename.")?;
            if cache_metadata_is_link(&metadata) || name.contains(['/', '\\', ':']) || name.ends_with(['.', ' ']) {
                return Err(format!("Unsafe gallery workspace entry: {}", path.display()));
            }
            let relative = path.strip_prefix(directory).map_err(|e| e.to_string())?;
            if !names.insert(relative.to_string_lossy().to_lowercase()) {
                return Err(format!("Duplicate gallery workspace entry: {}", path.display()));
            }
            if metadata.is_dir() {
                pending.push(path);
            } else if metadata.is_file() && metadata.len() > 0
                && !is_unfinished_gallery_file(name) {
                files.push(path);
            } else {
                return Err(format!("Invalid or unfinished gallery workspace entry: {}", path.display()));
            }
        }
        directories.push(parent);
    }
    files.sort();
    if files.is_empty() {
        return Err("gallery-dl did not download any media files.".to_owned());
    }
    Ok((files, directories))
}


/// gallery-dl can emit skip events for an already occupied name. In a fresh
/// job, different archive keys for the same path are ambiguous: never attach
/// the second object's metadata to the first object's bytes.
pub(crate) fn register_gallery_event_path(
    observed: &mut HashMap<String, String>, path: &Path, archive_key: &str,
) -> Result<bool, String> {
    let key = path.to_string_lossy().to_lowercase();
    match observed.entry(key) {
        std::collections::hash_map::Entry::Vacant(entry) => {
            entry.insert(archive_key.to_owned());
            Ok(true)
        }
        std::collections::hash_map::Entry::Occupied(entry) if entry.get() == archive_key => Ok(false),
        std::collections::hash_map::Entry::Occupied(_) => Err(format!(
            "Different gallery archive keys reported the same output: {}", path.display())),
    }
}
