//! Exclusive download workspaces and recoverable final delivery. A workspace
//! is retained on failure; proof-based journal reconciliation does not replay
//! or adopt outputs into a restored queue. No age-based cleanup.
use std::fs::{self, File, OpenOptions};
use std::io::{self, ErrorKind, Read, Write};
use std::sync::atomic::{AtomicBool, Ordering};
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};

use super::runtime_paths::{cache_metadata_is_link, managed_cache_cleanup_root};
use super::yaml_store::write_yaml_file;

#[path = "download_workspace_artifacts.rs"]
mod artifacts;
#[path = "download_workspace_music_chapters.rs"]
pub(super) mod music_chapters;
#[path = "download_workspace_replace.rs"]
pub(super) mod replacement;

/// Identity of the exact file about to be renamed into its final name.
/// Best-effort on filesystems without usable Windows file IDs; no proof is
/// safer than inferring publication from a matching name or file size.
#[derive(Clone, Serialize, Deserialize)]
pub(super) struct PublicationEvidence {
    candidate: PathBuf,
    stamp: replacement::PublicationFileStamp,
}

impl PublicationEvidence {
    fn capture(candidate: &Path) -> Option<Self> {
        let stamp = replacement::publication_file_stamp(candidate)?;
        stamp.has_publication_identity().then(|| Self { candidate: candidate.to_path_buf(), stamp })
    }

    pub(super) fn confirms(&self, workspace: &Path, source: &Path, target: &Path) -> bool {
        self.confirms_in_directory(workspace, source, target)
    }

    pub(super) fn confirms_in_directory(&self, source_directory: &Path, source: &Path, target: &Path) -> bool {
        // Only an exact source rename or a uniquely named sibling copy can
        // produce evidence. Never infer success from a target alone.
        let Some(source_parent) = source.parent() else { return false; };
        let Some(target_parent) = target.parent() else { return false; };
        if !source.is_absolute() || !target.is_absolute() || !self.candidate.is_absolute()
            || !super::runtime_paths::plain_cache_directory(source_parent)
            || !super::runtime_paths::plain_cache_directory(target_parent) { return false; }
        let Ok(source_parent) = source_parent.canonicalize() else { return false; };
        let Ok(target_parent) = target_parent.canonicalize() else { return false; };
        if source_parent != source_directory || target_parent.starts_with(source_directory)
            || source.file_name().is_none() || target.file_name().is_none() { return false; }
        let valid_candidate = self.candidate == source || (self.candidate.parent() == target.parent()
            && self.candidate.file_name().and_then(|name| name.to_str()).is_some_and(|name| {
                name.strip_prefix(".v2-delivery-").and_then(|name| name.strip_suffix(".tmp"))
                    .is_some_and(|id| id.len() == 32 && id.bytes().all(|b| b.is_ascii_hexdigit()))
            }));
        self.stamp.has_publication_identity() && valid_candidate && self.candidate != target
            && fs::symlink_metadata(&self.candidate).is_err_and(|e| e.kind() == ErrorKind::NotFound)
            && replacement::publication_file_stamp(target).is_some_and(|stamp| stamp == self.stamp)
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) enum DeliveryConflictDecision { KeepBoth, Replace, Cancel }

const RECORD_NAME: &str = "workspace.yaml";
pub(crate) const DELIVERY_CANCELLED: &str = "Download cancelled.";

#[derive(Serialize)]
struct WorkspaceRecord<'a> {
    operation: &'static str,
    destination: &'a Path,
    state: &'static str,
    source: Option<&'a Path>,
    #[serde(skip_serializing_if = "Option::is_none")]
    publication: Option<&'a PublicationEvidence>,
}

pub(crate) struct DownloadWorkspace {
    path: PathBuf,
    destination: PathBuf,
    operation: &'static str,
}

impl DownloadWorkspace {
    pub(crate) fn create_subtitle(root: &Path, destination: &Path) -> Result<Self, String> {
        if destination.file_name().is_none() {
            return Err("Subtitle destination has no file name.".to_owned());
        }
        Self::create(root, destination, "subtitle_export")
    }

    pub(crate) fn create_media(root: &Path, destination_dir: &Path) -> Result<Self, String> {
        Self::create(root, destination_dir, "media_download")
    }

    pub(crate) fn create_gallery_zip(root: &Path, destination_dir: &Path) -> Result<Self, String> {
        Self::create(root, destination_dir, "gallery_zip")
    }

    pub(crate) fn create_gallery_files(root: &Path, destination_dir: &Path) -> Result<Self, String> {
        Self::create(root, destination_dir, "gallery_files")
    }

    fn create(root: &Path, destination: &Path, operation: &'static str) -> Result<Self, String> {
        let destination = std::path::absolute(destination)
            .map_err(|e| format!("Could not resolve download destination: {e}"))?;
        fs::create_dir_all(root).map_err(|e| format!("Could not create temporary root: {e}"))?;
        // Reuse the existing ownership/reparse check, not a new cache namespace.
        managed_cache_cleanup_root(root)
            .map_err(|e| format!("Unsafe download workspace root: {e}"))?
            .ok_or_else(|| "Download workspace root is missing.".to_owned())?;
        for _ in 0..16 {
            let path = root.join(format!("v2-download-{}", random_id()?));
            match fs::create_dir(&path) {
                Ok(()) => {
                    let workspace = Self { path, destination, operation };
                    if let Err(error) = workspace.record("downloading", None, &workspace.destination) {
                        let _ = fs::remove_dir(&workspace.path);
                        return Err(error);
                    }
                    return Ok(workspace);
                }
                Err(e) if e.kind() == ErrorKind::AlreadyExists => continue,
                Err(e) => return Err(format!("Could not create download workspace: {e}")),
            }
        }
        Err("Could not reserve download workspace.".to_owned())
    }

    pub(crate) fn path(&self) -> &Path { &self.path }

    fn record(&self, state: &'static str, source: Option<&Path>, destination: &Path) -> Result<(), String> {
        self.record_publication(state, source, destination, None)
    }

    fn record_publication(&self, state: &'static str, source: Option<&Path>, destination: &Path, publication: Option<&PublicationEvidence>) -> Result<(), String> {
        write_yaml_file(&self.path.join(RECORD_NAME), &WorkspaceRecord {
            operation: self.operation, destination, state, source, publication,
        })
    }

    /// Resolve a strict after_move path relative to the child's cwd, never
    /// relative to the GUI. Only a direct, non-link, nonempty child is valid.
    pub(crate) fn verified_media_source(&self, reported: &Path) -> Result<PathBuf, String> {
        let relative = if reported.is_absolute() {
            reported.strip_prefix(&self.path).map_err(|_| "Reported media is outside its workspace.")?
        } else { reported };
        let mut components = relative.components().filter(|c| !matches!(c, std::path::Component::CurDir));
        let Some(std::path::Component::Normal(name)) = components.next() else {
            return Err("Invalid reported media path.".to_owned());
        };
        if components.next().is_some() || name.to_string_lossy().eq_ignore_ascii_case(RECORD_NAME)
            || name.to_string_lossy().contains(':') {
            return Err("Reported media is not a direct workspace file.".to_owned());
        }
        let source = self.path.join(name);
        self.validate_source(&source)?;
        let extension = source.extension().and_then(|ext| ext.to_str())
            .ok_or("Confirmed media has no extension.")?;
        if !extension.bytes().all(|b| b.is_ascii_alphanumeric())
            || matches!(extension.to_ascii_lowercase().as_str(), "part" | "aria2" | "ytdl" | "tmp" | "yaml") {
            return Err("Reported media has an invalid or temporary extension.".to_owned());
        }
        Ok(source)
    }

    fn validate_source(&self, source: &Path) -> Result<(), String> {
        if source.parent() != Some(self.path.as_path()) || source.file_name().is_none()
            || source.file_name() == Some(std::ffi::OsStr::new(RECORD_NAME)) {
            return Err("Output is outside its download workspace.".to_owned());
        }
        let metadata = fs::symlink_metadata(source)
            .map_err(|e| format!("Could not inspect download output: {e}"))?;
        if !metadata.is_file() || cache_metadata_is_link(&metadata) || metadata.len() == 0 {
            return Err("Download output is not a nonempty regular file.".to_owned());
        }
        Ok(())
    }

    pub(crate) fn fresh_media_attempt(&self) -> Result<Self, String> {
        let root = self.path.parent().ok_or("Missing workspace root.")?;
        Self::create_media(root, &self.destination)
    }

    /// Copy a reusable playback-cache source into an export attempt without
    /// moving or modifying the original, even on the same filesystem.
    pub(crate) fn stage_existing_media(&self, source: &Path, target: &Path, cancel: &AtomicBool) -> Result<(), String> {
        if target.parent() != Some(self.path.as_path()) || target.file_name().is_none()
            || target.file_name() == Some(std::ffi::OsStr::new(RECORD_NAME)) {
            return Err("Invalid staged media target.".to_owned());
        }
        let metadata = fs::symlink_metadata(source).map_err(|e| e.to_string())?;
        if !metadata.is_file() || cache_metadata_is_link(&metadata) || metadata.len() == 0 {
            return Err("Playback cache source is not a nonempty regular file.".to_owned());
        }
        publish_without_overwrite(source, target, false, cancel)?;
        self.validate_source(target)
    }

    pub(crate) fn begin_post_process(&self, source: &Path) -> Result<(), String> {
        // The owning download worker records the complete actual inventory
        // and active source before calling the FFmpeg stage.
        self.validate_source(source)
    }

    /// Replace only a verified private workspace input, never user media.
    /// The complete conversion is synced before the original can be removed.
    pub(crate) fn finish_post_process(&self, input: &Path, converted: &Path, output: &Path, cancel: &AtomicBool) -> Result<(), String> {
        self.validate_source(input)?;
        self.validate_source(converted)?;
        if output.parent() != Some(self.path.as_path()) || output.file_name().is_none()
            || output.file_name() == Some(std::ffi::OsStr::new(RECORD_NAME)) {
            return Err("Invalid post-process workspace output.".to_owned());
        }
        OpenOptions::new().write(true).open(converted).and_then(|file| file.sync_all())
            .map_err(|e| format!("Could not sync converted media: {e}"))?;
        if cancel.load(Ordering::Relaxed) { return Err(DELIVERY_CANCELLED.to_owned()); }
        if input == output {
            replace_private_file(converted, output)
                .map_err(|e| format!("Could not replace private media: {e}"))?;
        } else {
            commit_new_file(converted, output)
                .map_err(|e| format!("Could not publish private conversion: {e}"))?;
            fs::remove_file(input).map_err(|e| format!("Could not remove superseded private media: {e}"))?;
        }
        self.validate_source(output)
    }

    pub(crate) fn deliver_subtitle(
        &self, source: &Path, cancel: &AtomicBool,
        decide: impl FnOnce(&[PathBuf], bool) -> Result<DeliveryConflictDecision, String>,
    ) -> Result<String, String> {
        self.validate_source(source)?;
        self.record("ready_to_deliver", Some(source), &self.destination)?;
        let parent = self.destination.parent().ok_or("Missing subtitle destination folder.")?;
        let name = self.destination.file_name().and_then(|v| v.to_str()).ok_or("Invalid subtitle destination name.")?;
        let stem = self.destination.file_stem().and_then(|v| v.to_str()).ok_or("Invalid subtitle destination stem.")?;
        let suffix = name.strip_prefix(stem).ok_or("Invalid subtitle destination suffix.")?;
        let names = [(stem.to_owned(), suffix.to_owned())];
        let (_lock, targets, replacement) = match artifacts::resolve_group_destinations(parent, &names, cancel, decide) {
            Ok(selection) => selection,
            Err(error) => {
                if error == DELIVERY_CANCELLED {
                    if let Err(record_error) = self.record("delivery_cancelled", Some(source), &self.destination) {
                        eprintln!("[download workspace] Could not record cancelled subtitle delivery: {record_error}");
                    }
                }
                return Err(error);
            }
        };
        let target = targets.first().ok_or("Missing subtitle delivery target.")?;
        if let Some(expected) = replacement {
            return self.deliver_replacing(&[(source.to_path_buf(), target.clone())], expected, target.display().to_string(), cancel);
        }
        self.deliver(source, target, false, cancel)
    }

    fn deliver(&self, source: &Path, target: &Path, prefer_move: bool, cancel: &AtomicBool) -> Result<String, String> {
        let result = (|| {
            self.validate_source(source)?;
            self.record("publishing", Some(source), target)?;
            publish_without_overwrite_observed(source, target, prefer_move, cancel, |candidate| {
                let proof = PublicationEvidence::capture(candidate);
                self.record_publication("publishing", Some(source), target, proof.as_ref())
            })?;
            Ok(target.display().to_string())
        })();
        let destination = result.map_err(|error: String| {
            if error == DELIVERY_CANCELLED {
                if let Err(record_error) = self.record("delivery_cancelled", Some(source), target) {
                    eprintln!("[download workspace] Could not record cancelled delivery: {record_error}");
                }
                eprintln!("[download workspace] Cancelled; workspace retained at {}", self.path.display());
                error
            } else { format!("{error} Workspace retained at {}", self.path.display()) }
        })?;
        // Once the destination is committed, cleanup failures must not cause a
        // false download failure or a repeat publication. Preserve diagnostics.
        if let Err(error) = self.record("delivered", Some(source), target) {
            eprintln!("[download workspace] {error}; committed destination: {destination}");
            return Ok(destination);
        }
        if let Err(error) = fs::remove_file(source) {
            if error.kind() != ErrorKind::NotFound {
                eprintln!("[download workspace] Could not remove delivered source: {error}");
                return Ok(destination);
            }
        }
        // Never recursively delete unexpected remaining files. A record beside
        // them documents the completed delivery for later recovery/cleanup.
        let only_record = fs::read_dir(&self.path).ok().is_some_and(|mut entries| {
            entries.next().is_some_and(|entry| entry.is_ok_and(|e| e.file_name() == RECORD_NAME))
                && entries.next().is_none()
        });
        if only_record {
            if let Err(error) = fs::remove_file(self.path.join(RECORD_NAME)).and_then(|_| fs::remove_dir(&self.path)) {
                eprintln!("[download workspace] Could not remove completed workspace: {error}");
            }
        }
        Ok(destination)
    }
}

fn random_id() -> Result<String, String> {
    let mut bytes = [0u8; 16];
    getrandom::fill(&mut bytes).map_err(|e| format!("Could not generate workspace name: {e}"))?;
    Ok(format!("{:032x}", u128::from_le_bytes(bytes)))
}

/// Stage on the destination filesystem, sync, then publish without replacing
/// any existing name. Large media first attempts a no-replace same-volume
/// move; only an explicit cross-device error permits the copy fallback.
fn publish_without_overwrite(source: &Path, target: &Path, prefer_move: bool, cancel: &AtomicBool) -> Result<(), String> {
    publish_without_overwrite_observed(source, target, prefer_move, cancel, |_| Ok(()))
}

fn publish_without_overwrite_observed(source: &Path, target: &Path, prefer_move: bool, cancel: &AtomicBool,
    mut before_commit: impl FnMut(&Path) -> Result<(), String>) -> Result<(), String> {
    let parent = target.parent().ok_or_else(|| "Missing destination folder.".to_owned())?;
    fs::create_dir_all(parent).map_err(|e| format!("Could not create destination folder: {e}"))?;
    match fs::symlink_metadata(target) {
        Ok(_) => return Err(format!("Destination already exists: {}", target.display())),
        Err(e) if e.kind() == ErrorKind::NotFound => {},
        Err(e) => return Err(format!("Could not inspect destination: {e}")),
    }
    if cancel.load(Ordering::Relaxed) { return Err(DELIVERY_CANCELLED.to_owned()); }
    if prefer_move {
        before_commit(source)?;
        if cancel.load(Ordering::Relaxed) { return Err(DELIVERY_CANCELLED.to_owned()); }
        match commit_new_file(source, target) {
            Ok(()) => return Ok(()),
            Err(e) if e.kind() == ErrorKind::CrossesDevices => {},
            Err(e) => return Err(format!("Could not deliver to {}: {e}", target.display())),
        }
    }
    let mut input = File::open(source).map_err(|e| format!("Could not open download output: {e}"))?;
    let metadata = input.metadata().map_err(|e| e.to_string())?;
    for _ in 0..16 {
        let staging = parent.join(format!(".v2-delivery-{}.tmp", random_id()?));
        let mut file = match OpenOptions::new().write(true).create_new(true).open(&staging) {
            Ok(file) => file,
            Err(e) if e.kind() == ErrorKind::AlreadyExists => continue,
            Err(e) => return Err(format!("Could not create delivery staging file: {e}")),
        };
        let result = (|| -> io::Result<()> {
            let mut copied = 0u64;
            let mut buffer = vec![0u8; 1024 * 1024];
            loop {
                if cancel.load(Ordering::Relaxed) {
                    return Err(io::Error::new(ErrorKind::Interrupted, DELIVERY_CANCELLED));
                }
                let count = match input.read(&mut buffer) {
                    Ok(count) => count,
                    Err(e) if e.kind() == ErrorKind::Interrupted => continue,
                    Err(e) => return Err(e),
                };
                if count == 0 { break; }
                file.write_all(&buffer[..count])?;
                copied += count as u64;
            }
            if copied != metadata.len() {
                return Err(io::Error::new(ErrorKind::InvalidData, "Output length changed during delivery"));
            }
            file.set_times(fs::FileTimes::new().set_modified(metadata.modified()?))?;
            file.sync_all()
        })();
        drop(file);
        let result = result.and_then(|_| {
            if cancel.load(Ordering::Relaxed) {
                Err(io::Error::new(ErrorKind::Interrupted, DELIVERY_CANCELLED))
            } else {
                before_commit(&staging).map_err(io::Error::other)?;
                if cancel.load(Ordering::Relaxed) {
                    Err(io::Error::new(ErrorKind::Interrupted, DELIVERY_CANCELLED))
                } else { commit_new_file(&staging, target) }
            }
        });
        if result.is_err() {
            let _ = fs::remove_file(&staging);
        }
        return result.map_err(|e| {
            if e.kind() == ErrorKind::Interrupted && e.to_string() == DELIVERY_CANCELLED {
                DELIVERY_CANCELLED.to_owned()
            } else { format!("Could not deliver to {}: {e}", target.display()) }
        });
    }
    Err("Could not reserve delivery staging file.".to_owned())
}

#[cfg(windows)]
fn replace_private_file(source: &Path, destination: &Path) -> io::Result<()> {
    move_workspace_file(source, destination, 0x1 | 0x8)
}

#[cfg(not(windows))]
fn replace_private_file(source: &Path, destination: &Path) -> io::Result<()> {
    fs::rename(source, destination)
}

#[cfg(windows)]
fn commit_new_file(source: &Path, destination: &Path) -> io::Result<()> {
    move_workspace_file(source, destination, 0x8)
}

#[cfg(windows)]
fn move_workspace_file(source: &Path, destination: &Path, flags: u32) -> io::Result<()> {
    use std::os::windows::ffi::OsStrExt;
    #[link(name = "kernel32")]
    unsafe extern "system" {
        fn MoveFileExW(source: *const u16, destination: *const u16, flags: u32) -> i32;
    }
    let source: Vec<u16> = source.as_os_str().encode_wide().chain(Some(0)).collect();
    let destination: Vec<u16> = destination.as_os_str().encode_wide().chain(Some(0)).collect();
    // Both callers use WRITE_THROUGH; only the private replacement opts in
    // to REPLACE_EXISTING. Neither permits cross-volume copy.
    if unsafe { MoveFileExW(source.as_ptr(), destination.as_ptr(), flags) } == 0 {
        Err(io::Error::last_os_error())
    } else { Ok(()) }
}

#[cfg(not(windows))]
fn commit_new_file(source: &Path, destination: &Path) -> io::Result<()> {
    // std::fs::rename can replace the destination. Hard-link publication
    // instead provides the same no-replace guarantee on supported filesystems.
    fs::hard_link(source, destination)?;
    if let Err(error) = fs::remove_file(source) {
        eprintln!("[download workspace] Could not remove published staging file: {error}");
    }
    Ok(())
}
