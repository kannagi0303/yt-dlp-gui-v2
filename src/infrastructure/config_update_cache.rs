//! Component history and passive maintenance state share the executable YAML.
//! All writers hold the same local mutex and OS file lock across read/merge/
//! publish. Readers may read the last complete atomically published snapshot.
use crate::infrastructure::cache_lock::CacheLock;
use std::fs;
use std::path::Path;
use std::sync::{Mutex, MutexGuard, OnceLock, TryLockError};

use serde_yaml::Value;

use super::{AppConfig, config_file_path, document};
use crate::infrastructure::{runtime_paths::cache_metadata_is_link, yaml_store};

fn config_file_mutex() -> &'static Mutex<()> {
    static CONFIG_FILE_MUTEX: OnceLock<Mutex<()>> = OnceLock::new();
    CONFIG_FILE_MUTEX.get_or_init(|| Mutex::new(()))
}

/// Hold the cache coordination guard across the atomic YAML replacement.
pub(super) struct ConfigFileGuard {
    _file: CacheLock,
    _local: MutexGuard<'static, ()>,
}

fn open_config_lock(path: &Path) -> Result<CacheLock, String> {
    if let Some(parent) = path.parent().filter(|p| !p.as_os_str().is_empty()) {
        fs::create_dir_all(parent)
            .map_err(|e| format!("Could not create config folder: {e}"))?;
    }
    crate::infrastructure::cache_lock::open_for_file("config", path)
        .map_err(|e| format!("Could not open config lock: {e}"))
}

pub(super) fn lock_config_file(path: &Path) -> Result<ConfigFileGuard, String> {
    let local = config_file_mutex().lock().unwrap_or_else(std::sync::PoisonError::into_inner);
    let file = open_config_lock(path)?;
    file.lock().map_err(|e| format!("Could not lock config file: {e}"))?;
    Ok(ConfigFileGuard { _file: file, _local: local })
}

/// Maintenance must not make media work wait for a concurrent config writer.
/// Contention or unavailable storage simply defers this observation.
pub(super) fn try_lock_config_file(path: &Path) -> Option<ConfigFileGuard> {
    let local = match config_file_mutex().try_lock() {
        Ok(guard) => guard,
        Err(TryLockError::Poisoned(error)) => error.into_inner(),
        Err(TryLockError::WouldBlock) => return None,
    };
    let file = open_config_lock(path).ok()?;
    file.try_lock().ok()?;
    Some(ConfigFileGuard { _file: file, _local: local })
}

fn config_file_is_regular(path: &Path) -> Result<bool, String> {
    match fs::symlink_metadata(path) {
        Ok(meta) if meta.is_file() && !cache_metadata_is_link(&meta) => Ok(true),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(false),
        Err(error) => Err(format!("Could not inspect {}: {error}", path.display())),
        _ => Err(format!("Unsafe config file: {}", path.display())),
    }
}

pub(super) fn read_config_from_path(path: &Path) -> Result<Option<AppConfig>, String> {
    if !config_file_is_regular(path)? { return Ok(None); }
    let content = match fs::read_to_string(path) {
        Ok(content) => content,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(None),
        Err(error) => return Err(format!("Could not read {}: {error}", path.display())),
    };
    document::decode(&content)
        .map(Some)
        .map_err(|error| format!("Could not parse {}: {error}", path.display()))
}

/// Caller must hold ConfigFileGuard for this path.
pub(super) fn write_config_to_path_locked(path: &Path, config: &AppConfig) -> Result<(), String> {
    config_file_is_regular(path)?;
    let document = document::encode(config)?;
    yaml_store::write_yaml_text_atomically(path, &document)
}

pub(crate) fn read_runtime_component_update_cache() -> Option<Value> {
    // Atomic snapshots: do not take a write lock merely to read history.
    read_config_from_path(&config_file_path()).ok().flatten()
        .and_then(|config| config.component_update_cache)
}

pub(crate) fn import_runtime_component_update_cache(cache: &Value) -> Result<Value, String> {
    let path = config_file_path();
    let _guard = lock_config_file(&path)?;
    let mut config = read_config_from_path(&path)?.unwrap_or_default();
    if let Some(current) = config.component_update_cache.as_ref() {
        return Ok(current.clone());
    }
    config.component_update_cache = Some(cache.clone());
    write_config_to_path_locked(&path, &config)?;
    Ok(cache.clone())
}

pub(crate) fn write_runtime_component_update_cache(cache: &Value) -> Result<(), String> {
    write_component_update_cache_to_path(&config_file_path(), cache)
}

/// A factual completed component change merges only its own history entry.
/// Never changes the whole-snapshot check timestamp or live preference.
pub(super) fn try_merge_runtime_component_update_cache(update: impl FnOnce(Option<&Value>) -> Option<Value>) -> bool {
    let path = config_file_path();
    let Some(_guard) = try_lock_config_file(&path) else { return false; };
    let Ok(config) = read_config_from_path(&path) else { return false; };
    let mut config = config.unwrap_or_default();
    let Some(next) = update(config.component_update_cache.as_ref()) else { return false; };
    config.component_update_cache = Some(next);
    write_config_to_path_locked(&path, &config).is_ok()
}

fn write_component_update_cache_to_path(path: &Path, cache: &Value) -> Result<(), String> {
    let _guard = lock_config_file(path)?;
    let mut config = read_config_from_path(path)?.unwrap_or_default();
    config.component_update_cache = Some(cache.clone());
    write_config_to_path_locked(path, &config)
}

/// None means disabled/unreadable. Some(None) means enabled, no state yet.
/// No normalization/save, discovery or probing is performed on this read.
pub(crate) fn read_runtime_passive_yt_dlp_state() -> Option<Option<Value>> {
    let config = read_config_from_path(&config_file_path()).ok()?.unwrap_or_default();
    config.auto_update_dependencies.then_some(config.passive_yt_dlp_state)
}

/// Re-read the live preference and state under the shared writer lock. The
/// closure returns None if there is no changed state to publish. Never writes
/// a stale whole AppConfig from a worker, or holds this lock during a tool or
/// network operation. Failure is maintenance-only, not a media error.
pub(crate) fn try_update_runtime_passive_yt_dlp_state(
    update: impl FnOnce(Option<&Value>) -> Option<Value>,
) -> bool {
    let path = config_file_path();
    try_update_passive_yt_dlp_state_at(&path, update)
}

fn try_update_passive_yt_dlp_state_at(
    path: &Path,
    update: impl FnOnce(Option<&Value>) -> Option<Value>,
) -> bool {
    let Some(_guard) = try_lock_config_file(path) else { return false; };
    update_passive_yt_dlp_state_locked(path, update)
}

fn update_passive_yt_dlp_state_locked(
    path: &Path,
    update: impl FnOnce(Option<&Value>) -> Option<Value>,
) -> bool {
    let Ok(config) = read_config_from_path(path) else { return false; };
    let mut config = config.unwrap_or_default();
    if !config.auto_update_dependencies { return false; }
    let Some(next) = update(config.passive_yt_dlp_state.as_ref()) else { return false; };
    if config.passive_yt_dlp_state.as_ref() == Some(&next) { return false; }
    config.passive_yt_dlp_state = Some(next);
    write_config_to_path_locked(path, &config).is_ok()
}
