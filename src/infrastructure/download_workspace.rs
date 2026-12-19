//! Hash-keyed download attempts and recoverable final delivery.
use crate::infrastructure::cache_lock::{CacheLock, DownloadTaskLease};
use std::sync::Arc;
use std::fs::{self, File, OpenOptions};
use std::io::{self, ErrorKind, Read, Write};
use std::sync::atomic::{AtomicBool, Ordering};
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};

use super::runtime_paths::{cache_metadata_is_link, ensure_owned_cache_root};
use super::yaml_store::write_yaml_file;
use super::download_workspace_recovery::locations;

#[path = "download_workspace_artifacts.rs"]
mod artifacts;
#[path = "download_workspace_batch.rs"]
mod batch;
#[path = "download_workspace_pending.rs"]
mod pending;
pub(crate) use pending::{PendingDeliveryIntent, resolve_pending_record};
#[cfg(feature = "desktop")]
pub(crate) use pending::{
    can_replay_pending, find_pending_for_owners, pending_queue_selection, pending_record_is_current,
    retire_pending,
};
pub(crate) use batch::DeliveryBatch;
pub(super) use artifacts::validate_destination_name;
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
        self.confirms_target(source_directory, source, target, false)
    }

    pub(super) fn confirms_cached_lyrics(&self, cache: &Path, source: &Path, target: &Path) -> bool {
        self.confirms_target(cache, source, target, true)
    }

    fn confirms_target(&self, source_directory: &Path, source: &Path, target: &Path, cached_lyrics: bool) -> bool {
        // Only an exact source rename or a uniquely named sibling copy can
        // produce evidence. Never infer success from a target alone.
        let Some(source_parent) = source.parent() else { return false; };
        let Some(target_parent) = target.parent() else { return false; };
        if !source.is_absolute() || !target.is_absolute() || !self.candidate.is_absolute()
            || !super::runtime_paths::plain_cache_directory(source_parent)
            || !super::runtime_paths::plain_cache_directory(target_parent) { return false; }
        let Ok(source_parent) = source_parent.canonicalize() else { return false; };
        let Ok(target_parent) = target_parent.canonicalize() else { return false; };
        let target_inside = target_parent.starts_with(source_directory);
        if source_parent != source_directory
            || target_inside && !(cached_lyrics && valid_cached_lyrics_target(source_directory, &target_parent.join("lyrics.lrc"))
                && target.file_name().is_some_and(|name| name == "lyrics.lrc"))
            || source.file_name().is_none() || target.file_name().is_none() { return false; }
        let valid_candidate = self.candidate == source || (self.candidate.parent() == target.parent()
            && self.candidate.file_name().and_then(|name| name.to_str()).is_some_and(|name| {
                locations::delivery_staging_ids(name).is_some_and(|(attempt, _)| attempt.is_none()
                    || attempt == source.file_name().and_then(|name| name.to_str()).and_then(artifact_id))
            }));
        self.stamp.has_publication_identity() && valid_candidate && self.candidate != target
            && fs::symlink_metadata(&self.candidate).is_err_and(|e| e.kind() == ErrorKind::NotFound)
            && replacement::publication_file_stamp(target).is_some_and(|stamp| stamp == self.stamp)
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) enum DeliveryConflictDecision { KeepBoth, Replace, Cancel }

/// Display-only metadata; never used as replacement authorization.
#[derive(Clone, Debug)]
pub(crate) struct DeliveryConflictFile {
    pub(crate) path: PathBuf,
    pub(crate) size: Option<u64>,
    pub(crate) modified_unix: Option<u64>,
}

impl DeliveryConflictFile {
    fn inspect(path: &Path) -> Self {
        let metadata = fs::symlink_metadata(path).ok().filter(|m| m.is_file() && !super::runtime_paths::cache_metadata_is_link(m));
        Self {
            path: path.to_path_buf(),
            size: metadata.as_ref().map(|m| m.len()),
            modified_unix: metadata.as_ref().and_then(|m| m.modified().ok())
                .and_then(|time| time.duration_since(std::time::UNIX_EPOCH).ok())
                .map(|duration| duration.as_secs()),
        }
    }
}

#[derive(Clone, Debug)]
pub(crate) struct DeliveryConflictPair {
    pub(crate) source: DeliveryConflictFile,
    pub(crate) destination: DeliveryConflictFile,
}

impl DeliveryConflictPair {
    fn inspect(source: &Path, destination: &Path) -> Self {
        Self { source: DeliveryConflictFile::inspect(source), destination: DeliveryConflictFile::inspect(destination) }
    }
}

const RECORD_NAME: &str = "workspace.yaml";
pub(super) const FLAT_RECORD_SUFFIX: &str = ".workspace.yaml";
pub(crate) const DELIVERY_CANCELLED: &str = "Download cancelled.";

fn valid_cached_lyrics_target(root: &Path, destination: &Path) -> bool {
    let key = destination.parent().and_then(Path::file_name).and_then(|name| name.to_str())
        .and_then(|name| name.strip_prefix("music_"));
    key.is_some_and(|id| id.len() == 16 && id.bytes().all(|b| b.is_ascii_hexdigit()))
        && destination.file_name().is_some_and(|name| name == "lyrics.lrc")
        && destination.parent().and_then(Path::parent) == Some(root.join("audio").join("lyrics").as_path())
}

#[derive(Serialize)]
struct WorkspaceRecord<'a> {
    managed_lifecycle: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    attempt_id: Option<&'a str>,
    operation: &'static str,
    destination: &'a Path,
    state: &'static str,
    source: Option<&'a Path>,
    #[serde(skip_serializing_if = "Option::is_none")]
    publication: Option<&'a PublicationEvidence>,
}

pub(crate) struct DownloadWorkspace {
    cache_access: Option<CacheLock>,
    task_lease: Option<Arc<DownloadTaskLease>>,
    id: String,
    path: PathBuf,
    destination: PathBuf,
    operation: &'static str,
}

impl DownloadWorkspace {
    pub(crate) fn create_subtitle(root: &Path, destination: &Path) -> Result<Self, String> {
        let name = destination.file_name().and_then(|name| name.to_str()).ok_or("Subtitle destination has no valid file name.")?;
        artifacts::validate_destination_name(name)?;
        Self::create(root, destination, "subtitle_export")
    }

    pub(crate) fn create_cached_lyrics(root: &Path, destination: &Path) -> Result<Self, String> {
        if !valid_cached_lyrics_target(root, destination) {
            return Err("Invalid managed lyrics cache destination".into());
        }
        Self::create(root, destination, "lyrics_cache")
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
        let destination = super::runtime_paths::resolve_application_path(destination)?;
        let destination = std::path::absolute(&destination)
            .map_err(|e| format!("Could not normalize download destination: {e}"))?;
        let cache_access = super::app_instance_registry::try_child_cache_access()
            .map_err(|e| format!("Could not acquire download workspace cache access: {e}"))?;
        ensure_owned_cache_root(root)?;
        if operation != "lyrics_cache" { super::runtime_paths::verify_output_outside_cache(&destination, root)?; }
        locations::remember_root(root)?;
        for _ in 0..16 {
            let id = random_id()?;
            let gallery = matches!(operation, "gallery_files" | "gallery_zip");
            // Reserve the live task before any visible journal or artifact.
            // A cleaner cannot see an unprotected in-progress reservation.
            let task_lease = if gallery { None } else {
                match DownloadTaskLease::try_acquire(&id) {
                    Ok(lease) => Some(Arc::new(lease)),
                    Err(e) if e.kind() == ErrorKind::WouldBlock => continue,
                    Err(e) => return Err(format!("Could not reserve download task: {e}")),
                }
            };
            let path = if gallery { root.join(format!("v2-download-{id}")) } else { root.to_path_buf() };
            let reservation = if gallery {
                fs::create_dir(&path)
            } else {
                OpenOptions::new().write(true).create_new(true)
                    .open(path.join(format!("{id}{FLAT_RECORD_SUFFIX}"))).map(drop)
            };
            match reservation {
                Ok(()) => {
                    let workspace = Self { cache_access: Some(cache_access), task_lease, id, path, destination, operation };
                    if let Err(error) = workspace.record("downloading", None, &workspace.destination) {
                        if gallery { let _ = fs::remove_dir(&workspace.path); }
                        else { let _ = fs::remove_file(workspace.record_path()); }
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
    pub(crate) fn id(&self) -> &str { &self.id }
    pub(super) fn task_lease(&self) -> Option<Arc<DownloadTaskLease>> { self.task_lease.clone() }

    fn is_gallery(&self) -> bool {
        matches!(self.operation, "gallery_files" | "gallery_zip")
    }

    pub(crate) fn record_path(&self) -> PathBuf {
        if self.is_gallery() { self.path.join(RECORD_NAME) }
        else { self.path.join(format!("{}{FLAT_RECORD_SUFFIX}", self.id)) }
    }

    fn owns_file(&self, path: &Path) -> bool {
        path.parent() == Some(self.path.as_path())
            && path.file_name().and_then(|name| name.to_str()).is_some_and(|name| {
                if self.is_gallery() { !name.eq_ignore_ascii_case(RECORD_NAME) }
                else { artifact_id(name) == Some(&self.id) && flat_record_id(path).is_none() }
            })
    }

    pub(crate) fn attempt_files(&self) -> Result<Vec<PathBuf>, String> {
        if !super::runtime_paths::plain_cache_directory(&self.path) {
            return Err("Unsafe download cache directory.".to_owned());
        }
        let mut files = Vec::new();
        for entry in fs::read_dir(&self.path).map_err(|e| e.to_string())? {
            let path = entry.map_err(|e| e.to_string())?.path();
            if self.owns_file(&path) { files.push(path); }
        }
        Ok(files)
    }

    fn remove_empty_record(&self) -> io::Result<()> {
        if !self.attempt_files().map_err(io::Error::other)?.is_empty() { return Ok(()); }
        fs::remove_file(self.record_path())?;
        if self.is_gallery() { fs::remove_dir(&self.path)?; }
        Ok(())
    }

    fn verified_record_path(&self) -> Result<PathBuf, String> {
        if !super::runtime_paths::plain_cache_directory(&self.path)
            || (self.is_gallery() && !self.path.parent().is_some_and(super::runtime_paths::plain_cache_directory)) {
            return Err("Unsafe download workspace journal directory.".into());
        }
        let record = self.record_path();
        super::runtime_paths::verify_cache_file_entry(&record)?;
        Ok(record)
    }

    fn record(&self, state: &'static str, source: Option<&Path>, destination: &Path) -> Result<(), String> {
        self.record_publication(state, source, destination, None)
    }

    fn record_publication(&self, state: &'static str, source: Option<&Path>, destination: &Path, publication: Option<&PublicationEvidence>) -> Result<(), String> {
        write_yaml_file(&self.verified_record_path()?, &WorkspaceRecord {
            managed_lifecycle: true, attempt_id: (!self.is_gallery()).then(|| self.id()),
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
        if !self.owns_file(source)
            || !super::runtime_paths::plain_cache_directory(&self.path)
            || (self.is_gallery() && !self.path.parent().is_some_and(super::runtime_paths::plain_cache_directory)) {
            return Err("Output is outside its download workspace.".to_owned());
        }
        let name = source.file_name().and_then(|name| name.to_str()).ok_or("Invalid workspace filename.")?;
        artifacts::validate_destination_name(name)?;
        let metadata = fs::symlink_metadata(source)
            .map_err(|e| format!("Could not inspect download output: {e}"))?;
        if !metadata.is_file() || cache_metadata_is_link(&metadata) || metadata.len() == 0 {
            return Err("Download output is not a nonempty regular file.".to_owned());
        }
        Ok(())
    }

    /// Subtitle filenames are supplied by the extractor, and --sub-langs
    /// can contain regex syntax. Inspect the actual private directory rather
    /// than constructing a filesystem path from the requested language.
    pub(crate) fn confirm_subtitle_output(&self, expected: &Path, language: Option<&str>) -> Result<PathBuf, String> {
        if expected.parent() != Some(self.path.as_path()) || !super::runtime_paths::plain_cache_directory(&self.path)
            || !self.path.parent().is_some_and(super::runtime_paths::plain_cache_directory) {
            return Err("Invalid private subtitle output directory.".into());
        }
        let stem = expected.file_stem().and_then(|s| s.to_str()).ok_or("Invalid subtitle output stem.")?;
        let ext = expected.extension().and_then(|s| s.to_str()).ok_or("Invalid subtitle output extension.")?;
        let prefix = format!("{stem}.");
        let preferred = language.filter(|lang| !lang.is_empty()).map(|lang| format!("{stem}.{lang}"));
        let mut candidates = Vec::new();
        for path in self.attempt_files()? {
            let Some(candidate_stem) = path.file_stem().and_then(|s| s.to_str()) else { continue; };
            if !path.extension().and_then(|s| s.to_str()).is_some_and(|s| s.eq_ignore_ascii_case(ext))
                || (candidate_stem != stem && !candidate_stem.starts_with(&prefix)) { continue; }
            if candidate_stem.strip_prefix(&prefix).is_some_and(artifacts::is_unfinished_suffix) { continue; }
            self.validate_source(&path)?;
            let rank = if preferred.as_deref() == Some(candidate_stem) { 0 } else if candidate_stem == stem { 1 } else { 2 };
            candidates.push((rank, path));
        }
        candidates.sort_by_key(|(rank, _)| *rank);
        match candidates.as_slice() {
            [] => Err(format!("yt-dlp finished, but no matching subtitle file was found: {}", expected.display())),
            [(_, path)] => Ok(path.clone()),
            [(rank, path), (next, _), ..] if rank < next => Ok(path.clone()),
            _ => Err("Several matching subtitle files were produced; no arbitrary file was selected. Workspace retained.".into()),
        }
    }

    pub(crate) fn fresh_attempt(&self) -> Result<Self, String> {
        let root = if self.is_gallery() { self.path.parent().ok_or("Missing workspace root.")? } else { &self.path };
        // A missing root Child slot is not proof of descendant exit. Do not
        // mark the old attempt disposable while a retained Job owns its lease.
        if self.task_lease.as_ref().is_some_and(|lease| Arc::strong_count(lease) != 1) {
            return Err("Cannot retry while previous download task is still protected by its process tree.".into());
        }
        let record = self.verified_record_path()?;
        if super::yaml_store::read_yaml_file::<serde_yaml::Value>(&record)
            .and_then(|v| v.get("state").and_then(|v| v.as_str()).map(str::to_owned)).as_deref() == Some("downloading") {
            self.record("discarded", None, &self.destination)?;
        }
        Self::create(root, &self.destination, self.operation)
    }

    /// Copy a reusable playback-cache source into an export attempt without
    /// moving or modifying the original, even on the same filesystem.
    pub(crate) fn stage_existing_media(&self, source: &Path, target: &Path, cancel: &AtomicBool) -> Result<(), String> {
        if !self.owns_file(target) {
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
        if !self.owns_file(output) {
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
        decide: impl FnOnce(&[DeliveryConflictPair], bool) -> Result<DeliveryConflictDecision, String>,
    ) -> Result<String, String> {
        self.validate_source(source)?;
        self.record("ready_to_deliver", Some(source), &self.destination)?;
        let parent = self.destination.parent().ok_or("Missing subtitle destination folder.")?;
        let name = self.destination.file_name().and_then(|v| v.to_str()).ok_or("Invalid subtitle destination name.")?;
        let stem = self.destination.file_stem().and_then(|v| v.to_str()).ok_or("Invalid subtitle destination stem.")?;
        let suffix = name.strip_prefix(stem).ok_or("Invalid subtitle destination suffix.")?;
        let names = [(stem.to_owned(), suffix.to_owned())];
        let (_lock, targets, replacement) = match artifacts::resolve_group_destinations(parent, &names, cancel, None, |conflicts, can_replace| {
            let pairs: Vec<_> = conflicts.iter().map(|target| DeliveryConflictPair::inspect(source, target)).collect();
            decide(&pairs, can_replace)
        }) {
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
        if let Err(error) = self.remove_empty_record() {
            eprintln!("[download workspace] Could not remove completed record: {error}");
        }
        Ok(destination)
    }
}

impl Drop for DownloadWorkspace {
    fn drop(&mut self) {
        // Flat tasks keep their own exclusive marker and shared cache gate
        // through reclamation. An unresolved child holds another Arc; leave
        // its files alone until a later maintenance event confirms exit.
        // Gallery retains the previous whole-cache cleanup protocol.
        let _gallery_cleanup = if let Some(lease) = self.task_lease.as_ref() {
            if Arc::strong_count(lease) != 1 { return; }
            None
        } else {
            drop(self.cache_access.take());
            let Ok(access) = super::app_instance_registry::try_cache_cleanup_access() else { return; };
            Some(access)
        };
        if !super::runtime_paths::plain_cache_directory(&self.path) { return; }
        let root = if self.is_gallery() { let Some(root) = self.path.parent() else { return; }; root } else { &self.path };
        if super::runtime_paths::managed_cache_cleanup_root(root).ok().flatten().is_none() { return; }
        let cleanup_target = if self.is_gallery() { self.path.clone() } else { self.record_path() };
        let Ok(path) = cleanup_target.canonicalize() else { return; };
        if super::download_workspace_recovery::verify_replacement_recovery_outside_cleanup(std::slice::from_ref(&path)).is_err() { return; }
        if let Err(error) = super::download_workspace_recovery::cleanup::reclaim_workspace(&path) {
            eprintln!("[download workspace] Deferred private workspace cleanup {}: {error}", path.display());
        }
    }
}

/// Reuse the already reserved attempt identity; never generate a second ID
/// for individual sidecars, post-process passes or publication.
pub(super) fn valid_attempt_id(id: &str) -> bool {
    id.len() == 32 && id.bytes().all(|b| b.is_ascii_digit() || (b'a'..=b'f').contains(&b))
}

pub(super) fn flat_record_id(path: &Path) -> Option<&str> {
    path.file_name()?.to_str()?.strip_suffix(FLAT_RECORD_SUFFIX).filter(|id| valid_attempt_id(id))
}

pub(super) fn artifact_id(name: &str) -> Option<&str> {
    let id = name.get(..32).filter(|id| valid_attempt_id(id))?;
    let suffix = &name[32..];
    (suffix.starts_with('.') || suffix.starts_with("__") || suffix.starts_with(" - ")).then_some(id)
}

/// Metadata-derived filenames keep the original tool-generated name after
/// the ID. Strip only the exact owning attempt prefix at final delivery.
pub(crate) fn workspace_metadata_name<'a>(source: &'a Path, id: &str) -> Result<&'a str, String> {
    source.file_name().and_then(|name| name.to_str()).and_then(|name| name.strip_prefix(id))
        .and_then(|name| name.strip_prefix("__")).filter(|name| !name.is_empty())
        .ok_or_else(|| "Artifact does not belong to the workspace metadata family.".to_owned())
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
    publish_without_overwrite_impl(source, target, prefer_move, cancel, false, |_| Ok(()))
}

fn publish_without_overwrite_observed(source: &Path, target: &Path, prefer_move: bool, cancel: &AtomicBool,
    before_commit: impl FnMut(&Path) -> Result<(), String>) -> Result<(), String> {
    publish_without_overwrite_impl(source, target, prefer_move, cancel, true, before_commit)
}

fn publish_without_overwrite_impl(source: &Path, target: &Path, prefer_move: bool, cancel: &AtomicBool,
    track_staging: bool, mut before_commit: impl FnMut(&Path) -> Result<(), String>) -> Result<(), String> {
    let parent = target.parent().ok_or_else(|| "Missing destination folder.".to_owned())?;
    fs::create_dir_all(parent).map_err(|e| format!("Could not create destination folder: {e}"))?;
    match fs::symlink_metadata(target) {
        Ok(_) => return Err(format!("Destination already exists: {}", target.display())),
        Err(e) if e.kind() == ErrorKind::NotFound => {},
        Err(e) => return Err(format!("Could not inspect destination: {e}")),
    }
    if cancel.load(Ordering::Relaxed) { return Err(DELIVERY_CANCELLED.to_owned()); }
    let source_metadata = fs::symlink_metadata(source).map_err(|e| e.to_string())?;
    if !source_metadata.is_file() || cache_metadata_is_link(&source_metadata) || source_metadata.len() == 0 {
        return Err("Delivery source is not a nonempty regular file.".into());
    }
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
    if !metadata.is_file() || cache_metadata_is_link(&metadata) || metadata.len() != source_metadata.len()
        || metadata.modified().map_err(|e| e.to_string())? != source_metadata.modified().map_err(|e| e.to_string())? {
        return Err("Delivery source changed before copy.".into());
    }
    for _ in 0..16 {
        let nonce = random_id()?;
        let target_id = target.file_name().and_then(|name| name.to_str()).and_then(artifact_id)
            .filter(|id| parent.join(format!("{id}{FLAT_RECORD_SUFFIX}")).is_file());
        let source_id = source.file_name().and_then(|name| name.to_str()).and_then(artifact_id)
            .filter(|id| source.parent().is_some_and(|p| p.join(format!("{id}{FLAT_RECORD_SUFFIX}")).is_file()));
        let staging_name = if let Some(id) = target_id {
            format!("{id}.copy-{nonce}.tmp")
        } else if let Some(id) = source_id {
            format!("delivery-{id}-{nonce}.tmp")
        } else {
            format!("delivery-{nonce}.tmp")
        };
        let staging = parent.join(staging_name);
        let mut file = match OpenOptions::new().write(true).create_new(true).open(&staging) {
            Ok(file) => file,
            Err(e) if e.kind() == ErrorKind::AlreadyExists => continue,
            Err(e) => return Err(format!("Could not create delivery staging file: {e}")),
        };
        let locator = if track_staging {
            match locations::remember_staging(source, target, &staging) {
                Ok(locator) => Some(locator),
                Err(error) => {
                    drop(file);
                    let _ = fs::remove_file(&staging);
                    return Err(error);
                }
            }
        } else { None };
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
            let current = input.metadata()?;
            if copied != metadata.len() || current.len() != metadata.len() || current.modified()? != metadata.modified()? {
                return Err(io::Error::new(ErrorKind::InvalidData, "Output changed during delivery"));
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
        let staging_gone = if result.is_ok() { true } else {
            match fs::remove_file(&staging) {
                Ok(()) => true,
                Err(e) => {
                    eprintln!("[delivery] Retained staging {}: {e}", staging.display());
                    false
                }
            }
        };
        if staging_gone {
            if let Some(locator) = locator.as_ref() { locations::forget_staging(locator); }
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
