//! Component history and passive maintenance state share the executable YAML.
//! All writers hold the same local mutex and OS file lock across read/merge/
//! publish. Readers may read the last complete atomically published snapshot.
use std::fs::{self, File, OpenOptions};
use std::path::Path;
use std::sync::{Mutex, MutexGuard, OnceLock, TryLockError};

use serde_yaml::Value;

use super::{AppConfig, config_file_path, document};
use crate::infrastructure::{runtime_paths::cache_metadata_is_link, yaml_store};

fn config_file_mutex() -> &'static Mutex<()> {
    static CONFIG_FILE_MUTEX: OnceLock<Mutex<()>> = OnceLock::new();
    CONFIG_FILE_MUTEX.get_or_init(|| Mutex::new(()))
}

/// The OS lock is on a stable sibling, not the YAML that is atomically replaced.
/// Never delete the lock file (an open file handle is the actual lock owner).
pub(super) struct ConfigFileGuard {
    _file: File,
    _local: MutexGuard<'static, ()>,
}

fn open_config_lock(path: &Path) -> Result<File, String> {
    if let Some(parent) = path.parent().filter(|p| !p.as_os_str().is_empty()) {
        fs::create_dir_all(parent)
            .map_err(|e| format!("Could not create config folder: {e}"))?;
    }
    let lock_path = path.with_extension("yaml.lock");
    match fs::symlink_metadata(&lock_path) {
        Ok(m) if m.is_file() && !cache_metadata_is_link(&m) => {},
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => {},
        Ok(_) => return Err("Unsafe config lock file".into()),
        Err(e) => return Err(format!("Could not inspect config lock: {e}")),
    }
    OpenOptions::new().read(true).write(true).create(true).truncate(false)
        .open(lock_path).map_err(|e| format!("Could not open config lock: {e}"))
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

pub(super) fn read_config_from_path(path: &Path) -> Result<Option<AppConfig>, String> {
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
    let document = document::encode(config)?;
    yaml_store::write_yaml_text_atomically(path, &document)
}

pub(crate) fn read_runtime_component_update_cache() -> Option<Value> {
    // Atomic snapshots: do not take a write lock merely to read history.
    read_config_from_path(&config_file_path()).ok().flatten()
        .and_then(|config| config.component_update_cache)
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


#[cfg(test)]
mod tests {
    use super::*;

    struct TempConfig(std::path::PathBuf);
    impl TempConfig {
        fn new() -> Self {
            let mut random = [0u8; 16];
            getrandom::fill(&mut random).unwrap();
            let dir = std::env::temp_dir().join(format!("v2-passive-config-test-{:032x}", u128::from_le_bytes(random)));
            fs::create_dir(&dir).unwrap();
            Self(dir.join("test.yaml"))
        }
    }
    impl Drop for TempConfig {
        fn drop(&mut self) {
            if let Some(parent) = self.0.parent() { let _ = fs::remove_dir_all(parent); }
        }
    }

    fn update_for_test(path: &Path, update: impl FnOnce(Option<&Value>) -> Option<Value>) -> bool {
        let _guard = lock_config_file(path).unwrap();
        update_passive_yt_dlp_state_locked(path, update)
    }

    #[test]
    fn passive_write_preserves_about_and_honors_disabled_setting() {
        let temp = TempConfig::new();
        let about = serde_yaml::to_value("existing about history").unwrap();
        let passive = serde_yaml::to_value("new passive evidence").unwrap();
        write_component_update_cache_to_path(&temp.0, &about).unwrap();
        assert!(update_for_test(&temp.0, |_| Some(passive.clone())));
        let mut config = read_config_from_path(&temp.0).unwrap().unwrap();
        assert_eq!(config.component_update_cache.as_ref(), Some(&about));
        assert_eq!(config.passive_yt_dlp_state.as_ref(), Some(&passive));
        assert!(!update_for_test(&temp.0, |_| Some(passive.clone())));
        config.auto_update_dependencies = false;
        {
            let _guard = lock_config_file(&temp.0).unwrap();
            write_config_to_path_locked(&temp.0, &config).unwrap();
        }
        assert!(!update_for_test(&temp.0, |_| panic!("disabled maintenance ran")));
        let saved = read_config_from_path(&temp.0).unwrap().unwrap();
        assert_eq!(saved.passive_yt_dlp_state, Some(passive));
    }
}
