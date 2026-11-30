//! Shared audio cache retention used by playback, lookup and guarded cleanup.
//! Cache is reusable across launches; a read-only lookup must never delete it.
use std::fs;
use std::path::Path;
use std::time::{SystemTime, UNIX_EPOCH};

use serde::Deserialize;

use super::runtime_paths::{cache_metadata_is_link, plain_cache_directory};
use super::yaml_store::read_yaml_file;

const RETENTION_SECONDS: u64 = 7 * 24 * 60 * 60;

pub(crate) fn audio_cache_timestamp_is_fresh(updated_unix_seconds: u64) -> bool {
    let now = SystemTime::now().duration_since(UNIX_EPOCH)
        .map(|duration| duration.as_secs()).unwrap_or_default();
    updated_unix_seconds > 0
        && now.saturating_sub(updated_unix_seconds) <= RETENTION_SECONDS
}

#[derive(Deserialize)]
struct AudioCacheRetentionManifest {
    updated_unix_seconds: u64,
}

/// Called only by guarded cleanup/statistics. Covers and lyrics are shared
/// stores, not individual stream workspaces. Never inspect linked entries.
/// Preserve the normal seven-day fallback for interrupted cache creation.
pub(crate) fn audio_cache_directory_is_expired(path: &Path) -> bool {
    // All current stream and flat cache keys come from music_cache_key()
    // (music_ plus 16 hex digits). Unknown directories are not aged out.
    let recognized = path.file_name().and_then(|name| name.to_str())
        .and_then(|name| name.strip_prefix("music_"))
        .is_some_and(|key| key.len() == 16 && key.bytes().all(|b| b.is_ascii_hexdigit()));
    if !recognized || !plain_cache_directory(path) {
        return false;
    }
    let manifest_path = path.join("manifest.yaml");
    match fs::symlink_metadata(&manifest_path) {
        Ok(metadata) if metadata.is_file() && !cache_metadata_is_link(&metadata) => {
            if let Some(manifest) = read_yaml_file::<AudioCacheRetentionManifest>(&manifest_path) {
                return !audio_cache_timestamp_is_fresh(manifest.updated_unix_seconds);
            }
        }
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => {}
        _ => return false,
    }
    fs::symlink_metadata(path).ok().and_then(|metadata| metadata.modified().ok())
        .and_then(|modified| SystemTime::now().duration_since(modified).ok())
        .is_some_and(|age| age.as_secs() > RETENTION_SECONDS)
}
