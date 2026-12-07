//! The browser can read and change only these explicitly shared preferences.
use serde::Deserialize;
use serde_json::{Value, json};
use std::path::Path;

use super::{
    browser_native_messaging::configured_output_directory_display,
    config::{AppConfig, PostProcessMode, SerializableCacheLocationMode, available_yt_dlp_config_files, runtime_config_file_path, update_cache},
    conversion_choice::ConversionChoice,
    runtime_paths::effective_cache_root,
    tools::{CacheLocationMode, FileTimeMode},
};

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct SettingsPatch {
    cache_mode: Option<SerializableCacheLocationMode>,
    cache_directory: Option<String>,
    proxy_enabled: Option<bool>,
    proxy_url: Option<String>,
    yt_dlp_config_path: Option<String>,
    force_analysis: Option<bool>,
    no_check_certificates: Option<bool>,
    impersonate: Option<String>,
    thumbnail_mode: Option<PostProcessMode>,
    subtitle_mode: Option<PostProcessMode>,
    chapter_mode: Option<PostProcessMode>,
    conversion_enabled: Option<bool>,
    conversion_choice: Option<ConversionChoice>,
    concurrent_fragments: Option<usize>,
    live_from_start: Option<bool>,
    limit_rate: Option<String>,
    chapter_compatibility_mode: Option<bool>,
    always_show_download_range: Option<bool>,
    file_time_mode: Option<FileTimeMode>,
    use_aria2: Option<bool>,
    auto_update_dependencies: Option<bool>,
    batch_limit_enabled: Option<bool>,
    batch_limit_count: Option<usize>,
    unknown_filesize_format_policy: Option<super::config::UnknownFilesizeFormatPolicy>,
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

// Send authoritative choice state and click targets, not duplicate browser codec rules.
fn conversion_settings(config: &AppConfig) -> Value {
    let settings = &config.transcode_intent;
    let choices = |row: &[ConversionChoice]| row.iter().map(|&choice| json!({
        "choice": choice,
        "selected": choice.is_selected(settings),
        "compatible": choice.is_compatible(settings),
        "request": choice.clicked_value(settings),
    })).collect::<Vec<_>>();
    json!({
        "enabled": config.post_download_conversion_enabled,
        "rows": [
            { "field": "video", "choices": choices(&ConversionChoice::VIDEO) },
            { "field": "audio", "choices": choices(&ConversionChoice::AUDIO) },
            { "field": "container", "choices": choices(&ConversionChoice::CONTAINER) },
            { "field": "subtitle", "choices": choices(&ConversionChoice::SUBTITLE) },
        ],
    })
}

pub(super) fn read() -> Result<Value, String> {
    let (config, tools) = AppConfig::load_runtime()?;
    let dependencies = super::browser_dependency_tools::rows(&tools);
    let config_files = available_yt_dlp_config_files().into_iter()
        .map(|option| json!({ "name": option.name, "path": option.path }))
        .collect::<Vec<_>>();
    let proxy_editable = editable_proxy_url(&config.proxy_url);
    Ok(json!({
        "downloadDirectory": configured_output_directory_display(&config),
        "cacheMode": config.configured_cache_location(),
        "cacheDirectory": config.configured_cache_directory().display().to_string(),
        "cacheDefaultDirectory": effective_cache_root(CacheLocationMode::YtDlpDefault, "").display().to_string(),
        "cacheWindowsDirectory": effective_cache_root(CacheLocationMode::WindowsTemp, "").display().to_string(),
        "canClearCache": true,
        "proxyEnabled": config.proxy_enabled,
        "proxyUrl": proxy_editable.then_some(&config.proxy_url),
        "configFiles": config_files,
        "ytDlpConfigPath": config.yt_dlp_config_path,
        "forceAnalysis": config.force_analysis,
        "noCheckCertificates": config.no_check_certificates,
        "impersonate": config.impersonate,
        "thumbnailMode": config.thumbnail_mode,
        "subtitleMode": config.subtitle_mode,
        "chapterMode": config.chapter_mode,
        "downloadConversion": conversion_settings(&config),
        "concurrentFragments": config.concurrent_fragments,
        "liveFromStart": config.live_from_start,
        "limitRate": config.limit_rate,
        "chapterCompatibilityMode": config.chapter_compatibility_mode,
        "alwaysShowDownloadRange": config.always_show_download_range,
        "fileTimeMode": config.file_time_mode,
        "useAria2": config.use_aria2,
        "autoUpdateDependencies": config.auto_update_dependencies,
        "batchLimitEnabled": config.batch_limit_enabled,
        "batchLimitCount": config.batch_limit_count,
        "unknownFilesizeFormatPolicy": config.unknown_filesize_format_policy,
        "dependencies": dependencies,
    }))
}

#[cfg(windows)]
pub(super) fn watch(mut send: impl FnMut(Value) -> Result<(), String>) -> Result<(), String> {
    use super::yaml_store::{YamlChange, watch};
    use std::sync::mpsc;

    enum Event {
        SnapshotReady,
        Invalidated(String),
        Stopped(String),
        Disconnected,
    }

    let (events, receiver) = mpsc::channel();
    let watch_events = events.clone();
    let _watch = watch(&runtime_config_file_path(), &[], move |change| {
        let event = match change {
            YamlChange::Snapshot(_) | YamlChange::Changed { .. } => Event::SnapshotReady,
            YamlChange::Invalidated(error) => Event::Invalidated(error),
            YamlChange::Stopped(error) => Event::Stopped(error),
        };
        let _ = watch_events.send(event);
    })?;
    std::thread::spawn(move || {
        // After the initial request, this read-only stream ends when the
        // browser disconnects and closes stdin.
        let _ = std::io::copy(&mut std::io::stdin().lock(), &mut std::io::sink());
        let _ = events.send(Event::Disconnected);
    });

    let mut previous = Value::Null;
    for event in receiver {
        match event {
            Event::SnapshotReady => {
                let current = read()?;
                if current != previous {
                    send(current.clone())?;
                    previous = current;
                }
            }
            Event::Invalidated(error) => eprintln!("[shared-yaml] {error}"),
            Event::Stopped(error) => return Err(error),
            Event::Disconnected => break,
        }
    }
    Ok(())
}

pub(super) fn choose_cache_directory() -> Result<Value, String> {
    let (config, _) = AppConfig::load_runtime()?;
    Ok(
        json!({ "cacheDirectory": config.pick_cache_directory("Choose cache folder").map(|path| path.display().to_string()) }),
    )
}

pub(super) fn update(request: &Value) -> Result<Value, String> {
    let patch: SettingsPatch = serde_json::from_value(request["settings"].clone())
        .map_err(|_| "Invalid shared settings fields or values.")?;
    let cache_directory = patch.cache_directory.as_deref().map(str::trim);
    let proxy_url = patch.proxy_url.as_deref().map(str::trim);
    if proxy_url.is_some_and(|value| !editable_proxy_url(value)) {
        return Err("Enter an HTTP or SOCKS proxy URL without authentication or a path.".into());
    }
    if let Some(path) = &patch.yt_dlp_config_path {
        if !path.is_empty() && !available_yt_dlp_config_files().iter().any(|option| option.path == *path) {
            return Err("Choose an available yt-dlp configuration file.".into());
        }
    }
    if patch.concurrent_fragments.is_some_and(|value| !matches!(value, 1 | 2 | 4 | 8)) {
        return Err("Invalid concurrent fragment count.".into());
    }
    if patch.batch_limit_count == Some(0) { return Err("Playlist count must be positive.".into()); }

    let guard = update_cache::lock_config_file(&runtime_config_file_path())?;
    let mut latest = update_cache::read_config_locked(&guard)?.unwrap_or_default();
    if let Some(mode) = patch.cache_mode {
        latest.cache_location_mode = mode;
    }
    if let Some(directory) = cache_directory {
        latest.set_configured_cache_directory(Path::new(directory))?;
    }
    if patch.cache_mode.is_some() || cache_directory.is_some() {
        latest.cache_location_mode = latest.configured_cache_location();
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
    if let Some(path) = patch.yt_dlp_config_path { latest.set_yt_dlp_config_path(path); }
    if let Some(value) = patch.force_analysis { latest.force_analysis = value; }
    if let Some(value) = patch.no_check_certificates { latest.no_check_certificates = value; }
    if let Some(value) = patch.impersonate { latest.set_impersonate(value); }
    if let Some(value) = patch.thumbnail_mode { latest.thumbnail_mode = value; }
    if let Some(value) = patch.subtitle_mode { latest.subtitle_mode = value; }
    if let Some(value) = patch.chapter_mode { latest.chapter_mode = value; }
    if let Some(value) = patch.conversion_enabled { latest.post_download_conversion_enabled = value; }
    if let Some(choice) = patch.conversion_choice {
        choice.apply(&mut latest.transcode_intent);
    }
    if let Some(value) = patch.concurrent_fragments { latest.concurrent_fragments = value; }
    if let Some(value) = patch.live_from_start { latest.live_from_start = value; }
    if let Some(value) = patch.limit_rate { latest.set_limit_rate(value); }
    if let Some(value) = patch.chapter_compatibility_mode { latest.chapter_compatibility_mode = value; }
    if let Some(value) = patch.always_show_download_range { latest.always_show_download_range = value; }
    if let Some(value) = patch.file_time_mode { latest.file_time_mode = value; }
    if let Some(value) = patch.use_aria2 { latest.use_aria2 = value; }
    if let Some(enabled) = patch.auto_update_dependencies {
        latest.apply_auto_update_dependencies(enabled)?;
    }
    if let Some(value) = patch.batch_limit_enabled { latest.batch_limit_enabled = value; }
    if let Some(value) = patch.batch_limit_count { latest.batch_limit_count = value; }
    if let Some(value) = patch.unknown_filesize_format_policy { latest.unknown_filesize_format_policy = value; }
    update_cache::write_config_to_path_locked(&guard, &latest)?;
    drop(guard);
    read()
}
