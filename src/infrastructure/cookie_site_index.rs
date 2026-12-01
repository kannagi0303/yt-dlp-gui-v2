use crate::infrastructure::cache_lock::CacheLock;
use std::{
    fs,
    path::{Path, PathBuf},
};

use serde::{Deserialize, Serialize};

use super::{runtime_paths::{application_root, cache_metadata_is_link, ensure_installation_data_subdirectory, plain_cache_directory, verify_cache_file_entry},
    yaml_store::{read_yaml_file, write_bytes_atomically}};

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
pub(crate) struct CookieSiteIndex {
    #[serde(default)]
    pub(crate) sites: Vec<CookieSiteIndexEntry>,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
pub(crate) struct CookieSiteIndexEntry {
    #[serde(default)]
    pub(crate) id: String,
    #[serde(default)]
    pub(crate) display_name: String,
    #[serde(default)]
    pub(crate) login_url: String,
    #[serde(default)]
    pub(crate) match_domains: Vec<String>,
    #[serde(default)]
    pub(crate) cookie_domains: Vec<String>,
    #[serde(default)]
    pub(crate) cookie_file: String,
    #[serde(default)]
    pub(crate) builtin: bool,
    #[serde(default)]
    pub(crate) updated_unix: u64,
    #[serde(default)]
    pub(crate) auto_update_from_extension: bool,
    #[serde(default)]
    pub(crate) last_browser_snapshot_unix_ms: u64,
}

pub(crate) fn cookie_site_index_path(cookie_dir: &Path) -> PathBuf {
    cookie_dir.join("sites.yaml")
}

pub(crate) fn read_cookie_site_index(cookie_dir: &Path) -> Result<Option<CookieSiteIndex>, String> {
    let path = cookie_site_index_path(cookie_dir);
    let data = application_root().join("data");
    if cookie_dir != data.join("cookies") { return Err("Invalid managed Cookie directory.".into()); }
    for directory in [data.as_path(), cookie_dir] {
        match fs::symlink_metadata(directory) {
            Ok(m) if m.is_dir() && !cache_metadata_is_link(&m) => {},
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Ok(None),
            _ => return Err("Unsafe or inaccessible managed Cookie directory.".into()),
        }
    }
    match fs::symlink_metadata(&path) {
        Ok(m) if m.is_file() && !cache_metadata_is_link(&m) => {},
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Ok(None),
        _ => return Err("Unsafe or inaccessible Cookie index file.".into()),
    }
    read_yaml_file(&path)
        .ok_or_else(|| format!("Could not parse cookie site index: {}", path.display()))
        .map(Some)
}

pub(crate) fn read_cookie_site_index_or_default(cookie_dir: &Path) -> CookieSiteIndex {
    read_cookie_site_index(cookie_dir).ok().flatten().unwrap_or_default()
}

pub(crate) fn write_cookie_site_index(
    cookie_dir: &Path,
    index: &CookieSiteIndex,
) -> Result<(), String> {
    let text = serde_yaml::to_string(index)
        .map_err(|_| "Could not serialize cookie site index.".to_owned())?;
    write_cookie_store_file_atomically(&cookie_site_index_path(cookie_dir), text.as_bytes())
}

/// Hold across the entire read/modify/write, including the Cookie file.
/// Every writer uses the same cross-process resource lease; Drop releases it.
pub(crate) fn lock_cookie_store(cookie_dir: &Path) -> Result<CacheLock, String> {
    if cookie_dir != application_root().join("data/cookies") { return Err("Invalid managed Cookie directory.".into()); }
    ensure_installation_data_subdirectory("cookies")?;
    let lock = super::cache_lock::open("cookies.lock")
        .map_err(|e| format!("Could not open cookie store lock: {e}"))?;
    lock.lock()
        .map_err(|_| "Could not lock cookie store.".to_owned())?;
    Ok(lock)
}

/// Stage on the same volume, then replace without deleting the last good file.
pub(crate) fn write_cookie_store_file_atomically(
    target: &Path,
    bytes: &[u8],
) -> Result<(), String> {
    let parent = target.parent().ok_or("Cookie save target is invalid.")?;
    let data = application_root().join("data");
    if parent != data.join("cookies") || !plain_cache_directory(&data) || !plain_cache_directory(parent) {
        return Err("Unsafe managed Cookie save directory.".into());
    }
    let name = target.file_name().and_then(|name| name.to_str()).ok_or("Cookie save target is invalid.")?;
    super::download_workspace::validate_destination_name(name)?;
    if name != "sites.yaml" && !name.ends_with(".cookies.txt") { return Err("Invalid managed Cookie filename.".into()); }
    verify_cache_file_entry(target)?;
    if name == "sites.yaml" {
        let text = std::str::from_utf8(bytes).map_err(|e| e.to_string())?;
        super::yaml_store::write_yaml_text_atomically(target, text)
    } else {
        write_bytes_atomically(target, bytes)
    }
}
