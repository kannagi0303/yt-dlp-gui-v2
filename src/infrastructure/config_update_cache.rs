//! Component and dependency updates merge into the current shared runtime state.
use super::{
    AppConfig, config_file_path,
    store::{lock_config_file, read_config_from_path, try_lock_config_file},
};
use serde_yaml::Value;

pub(crate) fn read_runtime_component_update_cache() -> Option<Value> {
    // Atomic snapshots: do not take a write lock merely to read history.
    read_config_from_path(&config_file_path())
        .ok()
        .and_then(|config| component_cache_for_current_build(&config))
}

pub(crate) fn import_runtime_component_update_cache(cache: &Value) -> Result<Value, String> {
    let path = config_file_path();
    let guard = lock_config_file(&path)?;
    let mut config = guard.config()?;
    if config.component_update_cache.is_some() {
        return Ok(component_cache_for_current_build(&config).unwrap_or_default());
    }
    config.component_update_cache = Some(cache.clone());
    guard.commit(&config)?;
    Ok(component_cache_for_current_build(&config).unwrap_or_default())
}

/// A factual completed component change merges only its own history entry.
/// Never changes the whole-snapshot check timestamp or live preference.
pub(super) fn try_merge_runtime_component_update_cache(
    update: impl FnOnce(Option<&Value>) -> Option<Value>,
) -> bool {
    let path = config_file_path();
    let Some(guard) = try_lock_config_file(&path) else {
        return false;
    };
    let Ok(mut config) = guard.config() else {
        return false;
    };
    let Some(next) = update(config.component_update_cache.as_ref()) else {
        return false;
    };
    config.component_update_cache = Some(next);
    guard.commit(&config).is_ok()
}

pub(crate) fn write_runtime_component_update_cache(
    merge: impl FnOnce(Option<Value>) -> Result<Value, String>,
) -> Result<(), String> {
    let guard = lock_config_file(&config_file_path())?;
    let mut config = guard.config()?;
    let mut cache = merge(component_cache_for_current_build(&config))?;
    if !cfg!(feature = "desktop") {
        config.host_update_cache = take_app_history_entry(&mut cache);
        if let Some(gui_entry) = config
            .component_update_cache
            .clone()
            .and_then(|mut current| take_app_history_entry(&mut current))
        {
            if let Some(entries) = cache["entries"].as_sequence_mut() {
                entries.push(gui_entry);
            }
        }
        cache["selected"] = config
            .component_update_cache
            .as_ref()
            .map_or(Value::Null, |current| current["selected"].clone());
    }
    config.component_update_cache = Some(cache);
    guard.commit(&config)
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
    let index = entries
        .iter()
        .position(|entry| entry["id"].as_str() == Some("App"))?;
    Some(entries.remove(index))
}

/// None means disabled/unreadable. Some(None) means enabled, no state yet.
/// No normalization/save, discovery or probing is performed on this read.
pub(crate) fn read_runtime_passive_yt_dlp_state() -> Option<Option<Value>> {
    let config = read_config_from_path(&config_file_path()).ok()?;
    config
        .auto_update_dependencies
        .then_some(config.passive_yt_dlp_state)
}

/// Re-read the live preference and state under the shared writer lock. The
/// closure returns None if there is no changed state to publish. Never writes
/// a stale whole AppConfig from a worker, or holds this lock during a tool or
/// network operation. Failure is maintenance-only, not a media error.
pub(crate) fn try_update_runtime_passive_yt_dlp_state(
    update: impl FnOnce(Option<&Value>) -> Option<Value>,
) -> bool {
    let Some(guard) = try_lock_config_file(&config_file_path()) else {
        return false;
    };
    let Ok(mut config) = guard.config() else {
        return false;
    };
    if !config.auto_update_dependencies {
        return false;
    }
    let Some(next) = update(config.passive_yt_dlp_state.as_ref()) else {
        return false;
    };
    if config.passive_yt_dlp_state.as_ref() == Some(&next) {
        return false;
    }
    config.passive_yt_dlp_state = Some(next);
    guard.commit(&config).is_ok()
}
