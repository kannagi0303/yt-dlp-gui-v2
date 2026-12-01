//! Per-directory Music cache writer coordination. Callers hold the shared
//! registry cleanup gate before taking a key lease. Windows uses Shared YAML.
use crate::infrastructure::cache_lock::CacheLock;
use std::fs;
use std::io::ErrorKind;
use std::path::{Component, Path};
use serde::{Deserialize, Serialize};
use crate::infrastructure::yaml_store::read_yaml_file;

use crate::infrastructure::runtime_paths::{cache_metadata_is_link, ensure_owned_cache_root, plain_cache_directory};

pub(super) fn prepare_music_cache_directory(audio_root: &Path, dir: &Path) -> Result<(), String> {
    let root = audio_root.parent().ok_or("Missing Music cache root.")?;
    if audio_root.file_name() != Some(std::ffi::OsStr::new("audio")) || dir == audio_root {
        return Err("Invalid Music audio cache directory.".to_owned());
    }
    dir.strip_prefix(audio_root).map_err(|_| "Music cache directory escapes audio root.")?;
    let relative = dir.strip_prefix(root).map_err(|_| "Music cache directory escapes its root.")?;
    ensure_owned_cache_root(root)?;
    let mut path = root.to_path_buf();
    for component in relative.components() {
        let Component::Normal(name) = component else { return Err("Invalid Music cache directory.".to_owned()); };
        path.push(name);
        match fs::create_dir(&path) {
            Ok(()) => {},
            Err(e) if e.kind() == ErrorKind::AlreadyExists => {},
            Err(e) => return Err(format!("Could not create Music cache directory: {e}")),
        }
        if !plain_cache_directory(&path) {
            return Err(format!("Unsafe Music cache directory: {}", path.display()));
        }
    }
    Ok(())
}

pub(super) fn verify_music_cache_file(path: &Path) -> Result<(), String> {
    match fs::symlink_metadata(path) {
        Ok(meta) if meta.is_file() && !cache_metadata_is_link(&meta) => Ok(()),
        Err(e) if e.kind() == ErrorKind::NotFound => Ok(()),
        _ => Err(format!("Unsafe Music cache file: {}", path.display())),
    }
}

pub(super) fn lock_music_cache_writer(dir: &Path, name: &str) -> Result<CacheLock, String> {
    let file = crate::infrastructure::cache_lock::open_for_path(name, dir)
        .map_err(|e| format!("Could not open Music cache lock: {e}"))?;
    file.lock().map_err(|e| format!("Could not lock Music cache writer: {e}"))?;
    Ok(file)
}

/// The same on-disk record is used by the downloader, playback, lookup,
/// export and analysis. Expected length in a completed record is the actual
/// completed byte count, not the extractor's initial estimate.
#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(default)]
pub(super) struct MusicCacheManifest {
    pub(super) source_url: String,
    pub(super) title: String,
    pub(super) album_title: String,
    pub(super) duration_seconds: Option<f64>,
    pub(super) ext: String,
    pub(super) format_id: String,
    pub(super) acodec: String,
    pub(super) audio_only: bool,
    pub(super) thumbnail_url: String,
    pub(super) cover_file: String,
    pub(super) expected_bytes: Option<u64>,
    pub(super) downloaded_bytes: Option<u64>,
    pub(super) ranges: Vec<MusicCacheRange>,
    pub(super) complete: bool,
    pub(super) updated_unix_seconds: u64,
}

#[derive(Clone, Copy, Debug, Default, Serialize, Deserialize)]
pub(super) struct MusicCacheRange {
    pub(super) start: u64,
    pub(super) end: u64,
}

pub(super) fn existing_music_audio_root(audio_root: &Path) -> bool {
    let Some(root) = audio_root.parent() else { return false; };
    audio_root.file_name() == Some(std::ffi::OsStr::new("audio"))
        && matches!(crate::infrastructure::runtime_paths::managed_cache_cleanup_root(root), Ok(Some(_)))
        && plain_cache_directory(audio_root)
}

pub(super) fn existing_music_cache_directory(audio_root: &Path, dir: &Path) -> bool {
    if dir == audio_root || !existing_music_audio_root(audio_root) { return false; }
    let Ok(relative) = dir.strip_prefix(audio_root) else { return false; };
    let mut path = audio_root.to_path_buf();
    for component in relative.components() {
        let Component::Normal(name) = component else { return false; };
        path.push(name);
        if !plain_cache_directory(&path) { return false; }
    }
    true
}

pub(super) fn regular_music_cache_length(path: &Path) -> Option<u64> {
    let metadata = fs::symlink_metadata(path).ok()?;
    (metadata.is_file() && !cache_metadata_is_link(&metadata)).then_some(metadata.len())
}

pub(super) fn read_music_cache_manifest(path: &Path) -> Option<MusicCacheManifest> {
    regular_music_cache_length(path)?;
    read_yaml_file(path)
}

impl MusicCacheManifest {
    pub(super) fn matches_stream(&self, source: &str, ext: &str, format_id: &str, acodec: &str) -> bool {
        self.source_url == source && self.ext == ext && self.format_id == format_id && self.acodec == acodec
    }

    pub(super) fn is_complete_for_length(&self, len: u64) -> bool {
        if !self.complete || !self.audio_only || self.source_url.trim().is_empty()
            || self.ext.trim().is_empty() || len == 0 || self.expected_bytes != Some(len)
            || self.downloaded_bytes.is_some_and(|bytes| bytes != len)
            || !crate::infrastructure::audio_cache_policy::audio_cache_timestamp_is_fresh(self.updated_unix_seconds)
        { return false; }
        // Legacy records without ranges may only qualify with explicit byte
        // evidence. Current writers publish a single complete range.
        if self.ranges.is_empty() { return self.downloaded_bytes == Some(len); }
        let mut ranges = self.ranges.clone();
        ranges.sort_by_key(|range| (range.start, range.end));
        let mut end = 0;
        for range in ranges {
            if range.start > end || range.end <= range.start || range.end > len { return false; }
            end = end.max(range.end);
        }
        end == len
    }
}

/// Writers already hold the audio writer lock. A second, shared lifetime lease protects
/// readers (including adopted prefetch playback) after that writer exits.
/// An exclusive reset must not wait on playback: crossfade can need the old
/// player to finish only after the target starts. Fail safely on contention.
pub(super) fn open_music_generation_lock(dir: &Path) -> Result<CacheLock, String> {
    crate::infrastructure::cache_lock::open_for_path("audio-gen", dir)
        .map_err(|e| format!("Could not open Music cache generation lock: {e}"))
}

pub(super) fn lock_completed_music_cache(media: &Path) -> Result<(CacheLock, MusicCacheManifest), String> {
    let dir = media.parent().ok_or("Missing Music media directory.")?;
    let audio_root = dir.parent().ok_or("Missing Music audio root.")?;
    if !existing_music_cache_directory(audio_root, dir) {
        return Err("Music cache directory is unavailable or unsafe.".to_owned());
    }
    let guard = open_music_generation_lock(dir)?;
    guard.lock_shared().map_err(|e| format!("Could not read-lock Music cache: {e}"))?;
    let manifest = read_music_cache_manifest(&dir.join("manifest.yaml"))
        .ok_or("Music cache manifest is unavailable.")?;
    let len = regular_music_cache_length(media).ok_or("Music cache media is unavailable.")?;
    let ext = manifest.ext.trim().trim_start_matches('.').chars()
        .filter(|ch| ch.is_ascii_alphanumeric()).collect::<String>().to_ascii_lowercase();
    let file_name = format!("audio.{}", if ext.is_empty() { "bin" } else { ext.as_str() });
    if media.file_name() != Some(std::ffi::OsStr::new(&file_name)) || !manifest.is_complete_for_length(len) {
        return Err("Music cache is no longer complete.".to_owned());
    }
    Ok((guard, manifest))
}
