//! The browser can read and change only these explicitly shared preferences.
use serde::Deserialize;
use serde_json::{Value, json};
use std::path::Path;

use super::{
    browser_native_messaging::configured_output_directory_display,
    config::{AppConfig, SerializableCacheLocationMode, runtime_config_file_path, update_cache},
    runtime_paths::configured_cache_root,
    tool_install::{DependencyTool, dependency_tool_is_available},
};

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct SettingsPatch {
    cache_mode: Option<SerializableCacheLocationMode>,
    cache_directory: Option<String>,
    proxy_enabled: Option<bool>,
    proxy_url: Option<String>,
    auto_update_dependencies: Option<bool>,
}

fn editable_proxy_url(value: &str) -> bool {
    if value.is_empty() {
        return true;
    }
    let Ok(url) = reqwest::Url::parse(value) else {
        return false;
    };
    matches!(
        url.scheme(),
        "http" | "https" | "socks4" | "socks4a" | "socks5" | "socks5h"
    ) && url.has_host()
        && url.username().is_empty()
        && url.password().is_none()
        && matches!(url.path(), "" | "/")
        && url.query().is_none()
        && url.fragment().is_none()
}

pub(super) fn read() -> Result<Value, String> {
    let (config, tools) = AppConfig::load_runtime()?;
    let dependencies = [
        (DependencyTool::YtDlp, &tools.yt_dlp),
        (DependencyTool::GalleryDl, &tools.gallery_dl),
        (DependencyTool::Ffmpeg, &tools.ffmpeg),
        (DependencyTool::Aria2c, &tools.aria2c),
        (DependencyTool::Deno, &tools.deno),
    ].map(|(tool, path)| json!({ "name": tool.label(), "available": dependency_tool_is_available(tool, path) }));
    let proxy_editable = editable_proxy_url(&config.proxy_url);
    Ok(json!({
        "downloadDirectory": configured_output_directory_display(&config),
        "cacheMode": config.cache_location_mode,
        "cacheDirectory": configured_cache_root(&config.cache_dir).display().to_string(),
        "proxyEnabled": config.proxy_enabled,
        "proxyUrl": proxy_editable.then_some(&config.proxy_url),
        "autoUpdateDependencies": config.auto_update_dependencies,
        "dependencies": dependencies,
    }))
}

pub(super) fn choose_cache_directory() -> Result<Value, String> {
    let (config, _) = AppConfig::load_runtime()?;
    let directory = configured_cache_root(&config.cache_dir);
    let dialog = rfd::FileDialog::new();
    let dialog = if directory.is_dir() {
        dialog.set_directory(directory)
    } else {
        dialog
    };
    Ok(json!({ "cacheDirectory": dialog.pick_folder().map(|path| path.display().to_string()) }))
}

pub(super) fn update(request: &Value) -> Result<Value, String> {
    let patch: SettingsPatch = serde_json::from_value(request["settings"].clone())
        .map_err(|_| "Invalid shared settings fields or values.")?;
    let cache_directory = patch.cache_directory.as_deref().map(str::trim);
    if let Some(directory) = cache_directory {
        let path = Path::new(directory);
        if !path.is_absolute() || !path.is_dir() {
            return Err("Choose an existing cache directory.".into());
        }
    }
    let proxy_url = patch.proxy_url.as_deref().map(str::trim);
    if proxy_url.is_some_and(|value| !editable_proxy_url(value)) {
        return Err("Enter an HTTP or SOCKS proxy URL without authentication or a path.".into());
    }

    let guard = update_cache::lock_config_file(&runtime_config_file_path())?;
    let mut latest = update_cache::read_config_locked(&guard)?.unwrap_or_default();
    if let Some(mode) = patch.cache_mode {
        latest.cache_location_mode = mode;
    }
    if let Some(directory) = cache_directory {
        latest.cache_dir = directory.to_owned();
    }
    if let Some(enabled) = patch.proxy_enabled {
        latest.proxy_enabled = enabled;
    }
    if let Some(value) = proxy_url {
        if !editable_proxy_url(latest.proxy_url.trim()) {
            return Err("Edit the existing advanced proxy URL in the desktop app.".into());
        }
        latest.set_proxy_url(value);
    }
    if let Some(enabled) = patch.auto_update_dependencies {
        latest.apply_auto_update_dependencies(enabled)?;
    }
    update_cache::write_config_to_path_locked(&guard, &latest)?;
    drop(guard);
    read()
}
