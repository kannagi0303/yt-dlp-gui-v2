#[cfg(feature = "desktop")]
pub(crate) mod app_identity;
pub(crate) mod audio_cache_policy;
pub(crate) mod app_instance_registry;
pub(crate) mod aria2_progress;
pub(crate) mod async_http;
mod browser_cookie_persistence;
mod browser_dependency_tools;
mod browser_app_update;
mod browser_extractor;
mod browser_gallery_media;
mod browser_gallery_path;
mod browser_gallery_timeline;
mod browser_native_cookies;
pub(crate) mod native_host_registration;
pub(crate) mod browser_native_messaging;
mod browser_shared_settings;
pub(crate) mod cache_lock;
mod app_update_target;
mod app_update_files;
mod app_update_runner_lifetime;
mod component_update;
mod component_update_workspace;
mod config;
pub(crate) mod conversion_choice;
pub(crate) mod cookie_site_index;
mod cookie_site_scope;
pub(crate) mod edition;
pub(crate) mod download_workspace;
pub(crate) mod export_dialog;
#[cfg(feature = "desktop")]
pub(crate) mod delivery_file_preview;
pub(crate) mod download_progress_format;
pub(crate) mod download_transfer_progress;
mod download_section_encoding;
pub(crate) mod download_workspace_recovery;
#[cfg(feature = "desktop")]
pub(crate) mod extractor_index;
mod gallery_browser_stream;
pub(crate) mod gallery_canonical_metadata;
pub(crate) mod gallery_dl;
pub(crate) mod gallery_workspace;
pub(crate) mod gallery_xmp;
pub(crate) mod gallery_xmp_packet;
#[cfg(feature = "desktop")]
mod media_session;
#[cfg(feature = "desktop")]
mod notification;
pub(crate) mod operation_diagnostics;
mod output_actions;
pub(crate) mod passive_dependency_update;
mod passive_dependency_observer;
pub(crate) mod passive_yt_dlp_maintenance;
pub(crate) mod passive_use_events;
mod passive_native_maintenance;
pub(crate) mod passive_gallery_maintenance;
pub(crate) mod portable_cleanup;
mod prepare_check;
pub(crate) mod process_guard;
#[cfg(windows)]
mod windows_tool_job;
mod tool_use_access;
mod tool_update_recovery;
pub(crate) mod queue_store;
pub(crate) mod queue_thumbnail_cache;
pub(crate) mod render_backend;
pub(crate) mod runtime_paths;
mod sha256;
pub(crate) mod startup_diagnostics;
pub(crate) mod subtitle_metadata;
mod tool_install;
mod tools;
mod yt_dlp_managed_config;
pub(crate) mod yt_dlp_use_access;
mod yt_dlp_publication;
pub(crate) mod wgpu_api;
pub(crate) mod xmp;
pub(crate) mod yaml_store;
#[cfg(windows)]
mod yaml_resource_usage;
mod youtube_login_rescue;
pub(crate) mod yt_dlp_chapters;
mod yt_dlp_playlist_analysis;

pub(crate) use app_instance_registry::register_app_instance;
#[cfg(windows)]
pub(crate) use config::runtime_config_file_path;
pub use component_update::{
    ComponentOwnership, ComponentUpdateAction, ComponentUpdateEntry,
    ComponentUpdateEvent, ComponentUpdateSnapshot, ComponentUpdateStatus, ManagedComponentId,
    apply_update_args_requested, cleanup_applied_update, component_update_startup_snapshot, refresh_passive_gallery_update,
    launch_pending_app_update, parse_apply_update_args, probe_dependency_tool_version,
    resume_pending_app_update_on_launch, run_apply_update,
    run_component_update_action,
};
pub use config::{
    AppConfig, AudioPolicy, BackgroundLight, CompatibilityTarget, ConfigFileOption, ContainerPolicy,
    FormatPickerViewPreference, FrameRatePolicy, InterfaceStyle, OutputFileActionMode, PostProcessMode,
    ResolutionPolicy, SerializableCacheLocationMode, SubtitlePolicy, ThemeAccentColor, ThemeMode,
    TranscodeIntentMode, TranscodeIntentSettings, TranscodeSettingKey, UnknownFilesizeFormatPolicy,
    VideoCodecPolicy, WindowPosition, WindowSize, YoutubeVideoPlaylistMode,
    available_yt_dlp_config_files, normalize_ui_scale_percent, yt_dlp_configs_dir_display,
};
pub use edition::{
    load_current_runtime_edition, parse_edition_command, run_edition_command, runtime_window_title,
    set_runtime_edition,
};
#[cfg(feature = "desktop")]
pub use media_session::{
    MediaSession, MediaSessionCommand, MediaSessionPlaybackStatus, MediaSessionTimeline,
    MediaSessionTrack,
};
#[cfg(feature = "desktop")]
pub use notification::{send_download_failed_windows_toast, send_download_finished_windows_toast};

pub use output_actions::{
    open_external_url, open_output_file, open_output_folder, output_file_exists,
    output_parent_folder_exists,
};
pub use portable_cleanup::run_startup_transient_cleanup;
pub use prepare_check::{
    PrepareReport, PrepareRequirement, PrepareStatus, collect_dependency_presence_report,
    collect_prepare_report,
};
pub(crate) use process_guard::terminate_process_tree;
pub use process_guard::{
    force_cleanup_tracked_processes, install_process_cleanup_panic_hook,
    run_tracked_command_output, spawn_tracked_child,
};
pub use startup_diagnostics::{
    record_startup_checkpoint, record_startup_error,
    record_startup_event,
};
pub use tool_install::{
    DependencyTool, dependency_tool_exists, dependency_tool_is_available,
    dependency_tool_path_is_managed, detect_dependency_tool,
};
pub(crate) use tools::MusicCacheCommands;
pub use tools::{
    AnalyzeError, AnalyzeOutput, BrowserCookieProfileOption, BrowserCookieSourceOption,
    CacheLocationMode, DownloadRequest, DownloadTargetKind, FINAL_OUTPUT_PATH_PREFIX, FileTimeMode,
    PreparedDownload, ToolPaths, YoutubePlaylistRisk, classify_youtube_playlist,
    configure_background_command, display_output_dir, humanize_yt_dlp_error,
    is_windows_known_folder_segment, playlist_entry_url, resolve_output_dir, resolve_tool_path,
    youtube_url_force_single_video, youtube_url_has_video_and_playlist,
};
pub(crate) mod yt_dlp_source_analysis;
pub use youtube_login_rescue::{
    YoutubeLoginRescueBrowserInfo, YoutubeLoginRescueCookieExport, YoutubeLoginRescueEvent,
    detect_default_youtube_login_rescue_browser, normalize_cookie_rescue_target_url,
    run_youtube_login_rescue_cookie_export,
};
