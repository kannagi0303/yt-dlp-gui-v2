//! Configuration and component history share a single YAML transaction gate.
//! GUI and Native Host merge against the latest committed document under it.
use std::path::Path;
use serde_yaml::Value;
use super::{AppConfig, config_file_path, document};
use crate::infrastructure::yaml_store;

pub(super) type ConfigFileGuard = yaml_store::YamlWriteGuard;

pub(in crate::infrastructure) fn lock_config_file(path: &Path) -> Result<ConfigFileGuard, String> {
    yaml_store::lock_yaml(path)
}

pub(in crate::infrastructure) fn try_lock_config_file(path: &Path) -> Option<ConfigFileGuard> {
    yaml_store::try_lock_yaml(path).ok().flatten()
}

pub(in crate::infrastructure) fn read_config_from_path(path: &Path) -> Result<Option<AppConfig>, String> {
    yaml_store::read_yaml_text(path)?.map(|content| document::decode(&content)
        .map_err(|e| format!("Could not parse {}: {e}", path.display()))).transpose()
}

pub(in crate::infrastructure) fn read_config_locked(guard: &ConfigFileGuard) -> Result<Option<AppConfig>, String> {
    guard.read_text()?.map(|text| document::decode(&text)).transpose()
}

/// The guard identifies the exact document and keeps the transaction open.
pub(in crate::infrastructure) fn write_config_to_path_locked(guard: &ConfigFileGuard, config: &AppConfig) -> Result<(), String> {
    guard.write_text(&document::encode(config)?)
}

pub(crate) fn read_runtime_component_update_cache() -> Option<Value> {
    // Atomic snapshots: do not take a write lock merely to read history.
    read_config_from_path(&config_file_path()).ok().flatten()
        .and_then(|config| component_cache_for_current_build(&config))
}

pub(crate) fn import_runtime_component_update_cache(cache: &Value) -> Result<Value, String> {
    let path = config_file_path();
    let _guard = lock_config_file(&path)?;
    let mut config = read_config_locked(&_guard)?.unwrap_or_default();
    if config.component_update_cache.is_some() {
        return Ok(component_cache_for_current_build(&config).unwrap_or_default());
    }
    config.component_update_cache = Some(cache.clone());
    write_config_to_path_locked(&_guard, &config)?;
    Ok(component_cache_for_current_build(&config).unwrap_or_default())
}

/// A factual completed component change merges only its own history entry.
/// Never changes the whole-snapshot check timestamp or live preference.
pub(super) fn try_merge_runtime_component_update_cache(update: impl FnOnce(Option<&Value>) -> Option<Value>) -> bool {
    let path = config_file_path();
    let Some(_guard) = try_lock_config_file(&path) else { return false; };
    let Ok(config) = read_config_locked(&_guard) else { return false; };
    let mut config = config.unwrap_or_default();
    let Some(next) = update(config.component_update_cache.as_ref()) else { return false; };
    config.component_update_cache = Some(next);
    write_config_to_path_locked(&_guard, &config).is_ok()
}

pub(crate) fn write_runtime_component_update_cache(
    merge: impl FnOnce(Option<Value>) -> Result<Value, String>,
) -> Result<(), String> {
    let _guard = lock_config_file(&config_file_path())?;
    let mut config = read_config_locked(&_guard)?.unwrap_or_default();
    let mut cache = merge(component_cache_for_current_build(&config))?;
    if !cfg!(feature = "desktop") {
        config.host_update_cache = take_app_history_entry(&mut cache);
        if let Some(gui_entry) = config.component_update_cache.clone().and_then(|mut current| take_app_history_entry(&mut current)) {
            if let Some(entries) = cache["entries"].as_sequence_mut() {
                entries.push(gui_entry);
            }
        }
        cache["selected"] = config.component_update_cache.as_ref()
            .map_or(Value::Null, |current| current["selected"].clone());
    }
    config.component_update_cache = Some(cache);
    write_config_to_path_locked(&_guard, &config)
}

fn component_cache_for_current_build(config: &AppConfig) -> Option<Value> {
    let mut cache = config.component_update_cache.clone()?;
    if !cfg!(feature = "desktop") {
        let _ = take_app_history_entry(&mut cache);
        if let Some(entry) = &config.host_update_cache {
            if let Some(entries) = cache["entries"].as_sequence_mut() {
                entries.push(entry.clone());
            }
        }
        if cache["selected"].as_str() == Some("App") {
            cache["selected"] = Value::Null;
        }
    }
    Some(cache)
}

fn take_app_history_entry(cache: &mut Value) -> Option<Value> {
    let entries = cache.get_mut("entries")?.as_sequence_mut()?;
    let index = entries.iter().position(|entry| entry["id"].as_str() == Some("App"))?;
    Some(entries.remove(index))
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
    update_passive_yt_dlp_state_locked(&_guard, update)
}

fn update_passive_yt_dlp_state_locked(
    guard: &ConfigFileGuard,
    update: impl FnOnce(Option<&Value>) -> Option<Value>,
) -> bool {
    let Ok(config) = read_config_locked(guard) else { return false; };
    let mut config = config.unwrap_or_default();
    if !config.auto_update_dependencies { return false; }
    let Some(next) = update(config.passive_yt_dlp_state.as_ref()) else { return false; };
    if config.passive_yt_dlp_state.as_ref() == Some(&next) { return false; }
    config.passive_yt_dlp_state = Some(next);
    write_config_to_path_locked(guard, &config).is_ok()
}
