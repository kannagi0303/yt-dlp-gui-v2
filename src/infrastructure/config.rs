use std::fs;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};

use crate::i18n::LanguageSelection;

use super::tool_install::{DependencyTool, detect_dependency_tool};
use super::tools::{CacheLocationMode, FileTimeMode, ToolPaths};

#[path = "config_document.rs"]
mod document;
#[path = "config_update_cache.rs"]
pub(super) mod update_cache;

pub(crate) use update_cache::{
    import_runtime_component_update_cache, read_runtime_component_update_cache, write_runtime_component_update_cache,
    read_runtime_passive_yt_dlp_state, try_update_runtime_passive_yt_dlp_state,
};

#[derive(Clone, Debug)]
pub struct ConfigFileOption {
    pub name: String,
    pub path: String,
}

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub(crate) enum BrowserIntegrationOwner {
    #[default]
    Gui,
    Host,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(default)]
pub struct AppConfig {
    #[serde(alias = "TargetPath")]
    pub download_dir: String,
    #[serde(alias = "PathTEMP")]
    pub cache_dir: String,
    pub cache_location_mode: SerializableCacheLocationMode,
    #[serde(alias = "PathYTDLP")]
    pub yt_dlp_path: String,
    pub gallery_dl_path: String,
    pub yt_dlp_config_path: String,
    #[serde(alias = "PathFFMPEG")]
    pub ffmpeg_path: String,
    #[serde(alias = "PathAria2")]
    pub aria2c_path: String,
    #[serde(alias = "PathDeno")]
    pub deno_path: String,
    pub use_browser_cookies: bool,
    pub browser_cookie_source: String,
    pub browser_cookie_profile: String,
    pub browser_cookie_file: String,
    pub youtube_subs_po_token: String,
    pub youtube_extractor_args: String,
    pub concurrent_fragments: usize,
    pub live_from_start: bool,
    #[serde(alias = "ProxyEnabled")]
    pub proxy_enabled: bool,
    #[serde(alias = "ProxyUrl")]
    pub proxy_url: String,
    pub no_check_certificates: bool,
    pub impersonate: String,
    #[serde(alias = "LimitRate")]
    pub limit_rate: String,
    #[serde(alias = "TimeRange")]
    pub download_sections: String,
    pub chapter_compatibility_mode: bool,
    pub always_show_download_range: bool,
    #[serde(alias = "ModifiedType")]
    pub file_time_mode: FileTimeMode,
    #[serde(alias = "UseAria2")]
    pub use_aria2: bool,
    pub thumbnail_mode: PostProcessMode,
    pub subtitle_mode: PostProcessMode,
    pub chapter_mode: PostProcessMode,
    #[serde(alias = "apple_tv_hevc_post_process")]
    pub post_download_conversion_enabled: bool,
    #[serde(alias = "IsMonitor")]
    pub auto_paste_clipboard: bool,
    pub clipboard_auto_add: bool,
    #[serde(alias = "AutoDownloadAnalysed")]
    pub auto_analyze: bool,
    pub force_analysis: bool,
    pub analysis_choice_yt_dlp: bool,
    pub analysis_choice_gallery_dl: bool,
    pub direct_download_on_add: bool,
    pub output_file_action_mode: OutputFileActionMode,
    pub batch_limit_enabled: bool,
    pub batch_limit_count: usize,
    pub youtube_video_playlist_mode: YoutubeVideoPlaylistMode,
    pub youtube_high_risk_playlist_prompt: bool,
    pub windows_toast_enabled: bool,
    pub browser_integration_enabled: bool,
    pub(crate) browser_integration_owner: BrowserIntegrationOwner,
    pub music_volume: f32,
    pub music_playback_mode: String,
    #[serde(skip_serializing)]
    pub queue_display_mode: String,
    pub app_mode: String,
    pub show_log_tab: bool,
    pub unknown_filesize_format_policy: UnknownFilesizeFormatPolicy,
    pub transcode_intent: TranscodeIntentSettings,
    pub language: LanguageSelection,
    pub theme_mode: ThemeMode,
    pub render_backend: super::render_backend::RenderBackend,
    pub wgpu_api: super::wgpu_api::WgpuApi,
    pub theme_accent_color: ThemeAccentColor,
    #[serde(default)]
    pub interface_style: InterfaceStyle,
    #[serde(deserialize_with = "BackgroundLight::read_setting")]
    pub ambient_light: BackgroundLight,
    pub ui_scale_percent: u16,
    #[serde(default, skip_serializing_if = "is_zero_f32")]
    pub options_scroll_offset: f32,
    #[serde(default, skip_serializing_if = "is_zero_f32")]
    pub advance_scroll_offset: f32,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub format_picker_view_preference: Option<FormatPickerViewPreference>,
    #[serde(alias = "AlwaysOnTop")]
    pub keep_window_on_top: bool,
    pub remember_window_position: bool,
    pub remember_window_size: bool,
    #[serde(
        default,
        rename = "persist_window_state",
        alias = "RememberWindowStatePosition",
        skip_serializing
    )]
    legacy_persist_window_state: Option<bool>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub window_position: Option<WindowPosition>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub window_size: Option<WindowSize>,
    pub enable_batch_panel: bool,
    pub prepare_skipped: bool,
    /// Passive maintenance preference shared by desktop and Native Host.
    /// Runtime activation is wired only after safe update coordination is ready.
    pub auto_update_dependencies: bool,
    /// About version-check history persists in the shared YAML.
    #[serde(default)]
    pub component_update_cache: Option<serde_yaml::Value>,
    pub(crate) host_update_cache: Option<serde_yaml::Value>,
    /// Passive yt-dlp evidence, separate from About history; worker-owned.
    #[serde(default)]
    pub(crate) passive_yt_dlp_state: Option<serde_yaml::Value>,
    #[serde(skip)]
    config_path: Option<PathBuf>,
    // Local edit baseline, independent of concurrent writers and never serialized.
    #[serde(skip)]
    saved_settings: std::cell::RefCell<Option<serde_yaml::Value>>,
    #[serde(skip)]
    unrecognized_settings: serde_yaml::Mapping,
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum PostProcessMode {
    #[serde(rename = "off")]
    Off,
    #[serde(rename = "download")]
    Download,
    #[serde(rename = "embed")]
    Embed,
}

#[derive(Clone, Copy, Debug, Default, Serialize, Deserialize, PartialEq, Eq)]
pub enum UnknownFilesizeFormatPolicy {
    #[default]
    #[serde(rename = "off")]
    Off,
    #[serde(rename = "filter")]
    Filter,
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum FormatPickerViewPreference {
    #[serde(rename = "filter")]
    Filter,
    #[serde(rename = "table")]
    Table,
}

impl UnknownFilesizeFormatPolicy {
    pub fn variants() -> [Self; 2] {
        [Self::Off, Self::Filter]
    }

    pub fn label_key(self) -> &'static str {
        match self {
            Self::Off => "options.unknown_filesize_formats.off",
            Self::Filter => "options.unknown_filesize_formats.filter",
        }
    }
}

impl Default for PostProcessMode {
    fn default() -> Self {
        Self::Off
    }
}

impl PostProcessMode {
    pub fn writes(self) -> bool {
        matches!(self, Self::Download | Self::Embed)
    }

    pub fn embeds(self) -> bool {
        matches!(self, Self::Embed)
    }

    pub fn variants() -> [Self; 3] {
        [Self::Off, Self::Download, Self::Embed]
    }

    pub fn label_key(self) -> &'static str {
        match self {
            Self::Off => "advance.none",
            Self::Download => "advance.download",
            Self::Embed => "advance.embed",
        }
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq)]
pub struct WindowPosition {
    pub x: f32,
    pub y: f32,
}

impl WindowPosition {
    pub fn new(x: f32, y: f32) -> Option<Self> {
        if x.is_finite() && y.is_finite() {
            Some(Self { x, y })
        } else {
            None
        }
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq)]
pub struct WindowSize {
    pub width: f32,
    pub height: f32,
}

impl WindowSize {
    pub fn new(width: f32, height: f32) -> Option<Self> {
        if width.is_finite() && height.is_finite() && width >= 320.0 && height >= 240.0 {
            Some(Self { width, height })
        } else {
            None
        }
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum YoutubeVideoPlaylistMode {
    #[serde(rename = "ask")]
    Ask,
    #[serde(rename = "video")]
    Video,
    #[serde(rename = "ignore")]
    Ignore,
}

impl Default for YoutubeVideoPlaylistMode {
    fn default() -> Self {
        Self::Ask
    }
}

impl YoutubeVideoPlaylistMode {
    pub fn label(self) -> &'static str {
        match self {
            Self::Ask => "Ask",
            Self::Video => "Video",
            Self::Ignore => "Ignore",
        }
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum OutputFileActionMode {
    #[serde(rename = "menu")]
    Menu,
    #[serde(rename = "open_folder")]
    OpenFolder,
    #[serde(rename = "open_file")]
    OpenFile,
}

impl Default for OutputFileActionMode {
    fn default() -> Self {
        Self::Menu
    }
}

impl OutputFileActionMode {
    pub fn label(self) -> &'static str {
        match self {
            Self::Menu => "Show menu",
            Self::OpenFolder => "Open folder",
            Self::OpenFile => "Open file",
        }
    }

    pub fn variants() -> [Self; 3] {
        [Self::Menu, Self::OpenFolder, Self::OpenFile]
    }
}

#[derive(Clone, Copy, Debug, Default, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum InterfaceStyle {
    Flat,
    #[default]
    Glass,
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum BackgroundLight {
    Solid,
    Ambient,
    Aura,
}

impl BackgroundLight {
    fn read_setting<'de, D: serde::Deserializer<'de>>(d: D) -> Result<Self, D::Error> {
        #[derive(Deserialize)]
        #[serde(untagged)]
        enum Setting {
            Switch(bool),
            Mode(BackgroundLight),
        }
        Ok(match Setting::deserialize(d)? {
            Setting::Switch(false) => Self::Solid,
            Setting::Switch(true) => Self::Ambient,
            Setting::Mode(mode) => mode,
        })
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum ThemeMode {
    #[serde(rename = "system")]
    System,
    #[serde(rename = "light")]
    Light,
    #[serde(rename = "dark")]
    Dark,
}

impl Default for ThemeMode {
    fn default() -> Self {
        Self::System
    }
}

impl ThemeMode {
    pub fn label(self) -> &'static str {
        match self {
            Self::System => "Follow system",
            Self::Light => "Light",
            Self::Dark => "Dark",
        }
    }

    pub fn variants() -> [Self; 3] {
        [Self::System, Self::Light, Self::Dark]
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum ThemeAccentColor {
    #[serde(rename = "off")]
    Off,
    #[serde(rename = "system")]
    System,
    #[serde(rename = "blue")]
    Blue,
    #[serde(rename = "purple")]
    Purple,
    #[serde(rename = "pink")]
    Pink,
    #[serde(rename = "green")]
    Green,
    #[serde(rename = "orange")]
    Orange,
    #[serde(rename = "slate")]
    Slate,
}

impl Default for ThemeAccentColor {
    fn default() -> Self {
        Self::Off
    }
}

impl ThemeAccentColor {
    pub fn label(self) -> &'static str {
        match self {
            Self::Off => "Off",
            Self::System => "Blue",
            Self::Blue => "Soft blue",
            Self::Purple => "Purple",
            Self::Pink => "Pink",
            Self::Green => "Green",
            Self::Orange => "Orange",
            Self::Slate => "Slate",
        }
    }

    pub fn variants() -> [Self; 8] {
        [
            Self::Off,
            Self::System,
            Self::Blue,
            Self::Purple,
            Self::Pink,
            Self::Green,
            Self::Orange,
            Self::Slate,
        ]
    }

    pub fn rgb(self) -> (u8, u8, u8) {
        match self {
            Self::Off | Self::System | Self::Blue => (74, 144, 226),
            Self::Purple => (145, 111, 224),
            Self::Pink => (220, 104, 158),
            Self::Green => (83, 164, 112),
            Self::Orange => (224, 136, 69),
            Self::Slate => (120, 132, 150),
        }
    }
}

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq, Eq)]
#[serde(default)]
pub struct TranscodeIntentSettings {
    #[serde(skip_serializing)]
    pub intent_mode: TranscodeIntentMode,
    #[serde(skip_serializing)]
    pub compatibility_target: CompatibilityTarget,
    pub video_codec_policy: VideoCodecPolicy,
    pub container_policy: ContainerPolicy,
    #[serde(skip_serializing)]
    pub encoder_policy: EncoderPolicy,
    #[serde(skip_serializing)]
    pub quality_target: QualityTarget,
    #[serde(skip_serializing)]
    pub size_ratio_percent: u8,
    #[serde(skip_serializing)]
    pub target_size_mb: u32,
    #[serde(skip_serializing)]
    pub resolution_policy: ResolutionPolicy,
    #[serde(skip_serializing)]
    pub frame_rate_policy: FrameRatePolicy,
    #[serde(skip_serializing)]
    pub encode_effort: EncodeEffort,
    #[serde(skip_serializing)]
    pub pass_policy: PassPolicy,
    pub audio_policy: AudioPolicy,
    pub subtitle_policy: SubtitlePolicy,
    #[serde(skip_serializing)]
    pub hdr_policy: HdrPolicy,
    #[serde(skip_serializing)]
    pub locked_keys: Vec<TranscodeSettingKey>,
}

impl Default for TranscodeIntentSettings {
    fn default() -> Self {
        Self {
            intent_mode: TranscodeIntentMode::ReduceSize,
            compatibility_target: CompatibilityTarget::MostDevices,
            video_codec_policy: VideoCodecPolicy::Auto,
            container_policy: ContainerPolicy::Auto,
            encoder_policy: EncoderPolicy::Auto,
            quality_target: QualityTarget::High,
            size_ratio_percent: 100,
            target_size_mb: 900,
            resolution_policy: ResolutionPolicy::AutoBalance,
            frame_rate_policy: FrameRatePolicy::Source,
            encode_effort: EncodeEffort::Normal,
            pass_policy: PassPolicy::Auto,
            audio_policy: AudioPolicy::Auto,
            subtitle_policy: SubtitlePolicy::Preserve,
            hdr_policy: HdrPolicy::Compatible,
            locked_keys: Vec::new(),
        }
    }
}

impl TranscodeIntentSettings {
    /// The output-conversion plan is executable only for non-source choices.
    /// Both frontends must use this same predicate before scheduling conversion.
    pub(crate) fn requires_output_conversion(&self) -> bool {
        self.video_codec_policy != VideoCodecPolicy::Auto
            || self.audio_policy != AudioPolicy::Auto
            || self.container_policy != ContainerPolicy::Auto
            || self.subtitle_policy != SubtitlePolicy::Preserve
    }

    pub fn normalized(mut self) -> Self {
        self.size_ratio_percent = self.size_ratio_percent.clamp(5, 100);
        self.target_size_mb = self.target_size_mb.clamp(1, 999_999);
        self.locked_keys.sort();
        self.locked_keys.dedup();
        self
    }

    pub fn is_locked(&self, key: TranscodeSettingKey) -> bool {
        self.locked_keys.contains(&key)
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum TranscodeIntentMode {
    #[serde(rename = "reduce_size")]
    ReduceSize,
    #[serde(rename = "quality_first")]
    QualityFirst,
    #[serde(rename = "target_size")]
    TargetSize,
    #[serde(rename = "fast_transcode")]
    FastTranscode,
    #[serde(rename = "device_compat")]
    DeviceCompat,
}

impl Default for TranscodeIntentMode {
    fn default() -> Self {
        Self::ReduceSize
    }
}

impl TranscodeIntentMode {
    pub fn label(self) -> &'static str {
        match self {
            Self::ReduceSize => "Smaller file",
            Self::QualityFirst => "Quality first",
            Self::TargetSize => "Size target",
            Self::FastTranscode => "Format",
            Self::DeviceCompat => "Compatibility target",
        }
    }

    pub fn variants() -> [Self; 5] {
        [
            Self::ReduceSize,
            Self::QualityFirst,
            Self::TargetSize,
            Self::FastTranscode,
            Self::DeviceCompat,
        ]
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum CompatibilityTarget {
    #[serde(rename = "most_devices")]
    MostDevices,
    #[serde(rename = "windows")]
    Windows,
    #[serde(rename = "mac")]
    Mac,
    #[serde(rename = "apple")]
    Apple,
    #[serde(rename = "apple_tv_legacy")]
    AppleTvLegacy,
    #[serde(rename = "apple_tv_modern")]
    AppleTvModern,
    #[serde(rename = "iphone_ipad")]
    IphoneIpad,
    #[serde(rename = "android_tv")]
    AndroidTv,
    #[serde(rename = "android_phone_tablet")]
    AndroidPhoneTablet,
    #[serde(rename = "browser_mp4")]
    BrowserMp4,
    #[serde(rename = "tv_nas")]
    TvNas,
    #[serde(rename = "old_device")]
    OldDevice,
}

impl Default for CompatibilityTarget {
    fn default() -> Self {
        Self::MostDevices
    }
}

impl CompatibilityTarget {
    pub fn label(self) -> &'static str {
        match self {
            Self::MostDevices => "Most devices / not sure",
            Self::Windows => "Windows PC",
            Self::Mac => "Mac",
            Self::Apple => "Apple devices",
            Self::AppleTvLegacy => "Apple TV legacy",
            Self::AppleTvModern => "Apple TV modern",
            Self::IphoneIpad => "iPhone / iPad",
            Self::AndroidTv => "Android TV / Chromecast",
            Self::AndroidPhoneTablet => "Android phone / tablet",
            Self::BrowserMp4 => "Browser-safe MP4",
            Self::TvNas => "Generic TV / NAS",
            Self::OldDevice => "Old TV / USB playback",
        }
    }

    pub fn variants() -> [Self; 12] {
        [
            Self::MostDevices,
            Self::Windows,
            Self::Mac,
            Self::Apple,
            Self::AppleTvLegacy,
            Self::AppleTvModern,
            Self::IphoneIpad,
            Self::AndroidTv,
            Self::AndroidPhoneTablet,
            Self::BrowserMp4,
            Self::TvNas,
            Self::OldDevice,
        ]
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum VideoCodecPolicy {
    #[serde(rename = "auto")]
    Auto,
    #[serde(rename = "h264")]
    H264,
    #[serde(rename = "hevc")]
    Hevc,
    #[serde(rename = "av1")]
    Av1,
}

impl Default for VideoCodecPolicy {
    fn default() -> Self {
        Self::Auto
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum ContainerPolicy {
    #[serde(rename = "auto", alias = "source")]
    Auto,
    #[serde(rename = "mp4")]
    Mp4,
    #[serde(rename = "mkv")]
    Mkv,
    #[serde(rename = "mov")]
    Mov,
}

impl Default for ContainerPolicy {
    fn default() -> Self {
        Self::Auto
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum EncoderPolicy {
    #[serde(rename = "auto")]
    Auto,
    #[serde(rename = "hardware_first")]
    HardwareFirst,
    #[serde(rename = "software")]
    Software,
}

impl Default for EncoderPolicy {
    fn default() -> Self {
        Self::Auto
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum QualityTarget {
    #[serde(rename = "standard")]
    Standard,
    #[serde(rename = "high")]
    High,
    #[serde(rename = "near_original")]
    NearOriginal,
}

impl Default for QualityTarget {
    fn default() -> Self {
        Self::High
    }
}

impl QualityTarget {
    pub fn label(self) -> &'static str {
        match self {
            Self::Standard => "Standard",
            Self::High => "High quality",
            Self::NearOriginal => "Near original",
        }
    }

    pub fn variants() -> [Self; 3] {
        [Self::Standard, Self::High, Self::NearOriginal]
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum ResolutionPolicy {
    #[serde(rename = "auto_balance")]
    AutoBalance,
    #[serde(rename = "keep_original")]
    KeepOriginal,
    #[serde(rename = "max_1080p")]
    Max1080p,
    #[serde(rename = "max_720p")]
    Max720p,
}

impl Default for ResolutionPolicy {
    fn default() -> Self {
        Self::AutoBalance
    }
}

impl ResolutionPolicy {
    pub fn label(self) -> &'static str {
        match self {
            Self::AutoBalance => "Auto balance",
            Self::KeepOriginal => "Keep original",
            Self::Max1080p => "Max 1080p",
            Self::Max720p => "Max 720p",
        }
    }

    pub fn variants() -> [Self; 4] {
        [
            Self::AutoBalance,
            Self::KeepOriginal,
            Self::Max1080p,
            Self::Max720p,
        ]
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum FrameRatePolicy {
    #[serde(rename = "source")]
    Source,
    #[serde(rename = "fps_24")]
    Fps24,
    #[serde(rename = "fps_25")]
    Fps25,
    #[serde(rename = "fps_30")]
    Fps30,
    #[serde(rename = "fps_60")]
    Fps60,
}

impl Default for FrameRatePolicy {
    fn default() -> Self {
        Self::Source
    }
}

impl FrameRatePolicy {
    pub fn label(self) -> &'static str {
        match self {
            Self::Source => "Source",
            Self::Fps24 => "Up to 24 fps",
            Self::Fps25 => "Up to 25 fps",
            Self::Fps30 => "Up to 30 fps",
            Self::Fps60 => "Up to 60 fps",
        }
    }

    pub fn variants() -> [Self; 5] {
        [
            Self::Source,
            Self::Fps24,
            Self::Fps25,
            Self::Fps30,
            Self::Fps60,
        ]
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum EncodeEffort {
    #[serde(rename = "fast")]
    Fast,
    #[serde(rename = "normal")]
    Normal,
    #[serde(rename = "detailed")]
    Detailed,
    #[serde(rename = "extreme")]
    Extreme,
}

impl Default for EncodeEffort {
    fn default() -> Self {
        Self::Normal
    }
}

impl EncodeEffort {
    pub fn label(self) -> &'static str {
        match self {
            Self::Fast => "Fast",
            Self::Normal => "Normal",
            Self::Detailed => "Detailed",
            Self::Extreme => "Extreme",
        }
    }

    pub fn variants() -> [Self; 4] {
        [Self::Fast, Self::Normal, Self::Detailed, Self::Extreme]
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum PassPolicy {
    #[serde(rename = "auto")]
    Auto,
    #[serde(rename = "one_pass")]
    OnePass,
    #[serde(rename = "two_pass")]
    TwoPass,
}

impl Default for PassPolicy {
    fn default() -> Self {
        Self::Auto
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum AudioPolicy {
    #[serde(rename = "auto", alias = "preserve_surround")]
    Auto,
    #[serde(rename = "aac", alias = "compatible")]
    Aac,
    #[serde(rename = "opus")]
    Opus,
    #[serde(rename = "flac")]
    Flac,
}

impl Default for AudioPolicy {
    fn default() -> Self {
        Self::Auto
    }
}

impl AudioPolicy {
    pub fn label(self) -> &'static str {
        match self {
            Self::Auto => "Source",
            Self::Aac => "AAC",
            Self::Opus => "Opus",
            Self::Flac => "FLAC",
        }
    }

    pub fn variants() -> [Self; 4] {
        [Self::Auto, Self::Aac, Self::Opus, Self::Flac]
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum SubtitlePolicy {
    #[serde(rename = "preserve", alias = "remove")]
    Preserve,
    #[serde(rename = "embed", alias = "compatible")]
    Embed,
    #[serde(rename = "burn")]
    Burn,
}

impl Default for SubtitlePolicy {
    fn default() -> Self {
        Self::Preserve
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum HdrPolicy {
    #[serde(rename = "compatible")]
    Compatible,
    #[serde(rename = "preserve_hdr")]
    PreserveHdr,
}

impl Default for HdrPolicy {
    fn default() -> Self {
        Self::Compatible
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq, PartialOrd, Ord)]
pub enum TranscodeSettingKey {
    #[serde(rename = "compatibility_target")]
    CompatibilityTarget,
    #[serde(rename = "video_codec_policy")]
    VideoCodecPolicy,
    #[serde(rename = "container_policy")]
    ContainerPolicy,
    #[serde(rename = "encoder_policy")]
    EncoderPolicy,
    #[serde(rename = "quality_target")]
    QualityTarget,
    #[serde(rename = "size_ratio")]
    SizeRatio,
    #[serde(rename = "target_size")]
    TargetSize,
    #[serde(rename = "resolution_policy")]
    ResolutionPolicy,
    #[serde(rename = "frame_rate_policy")]
    FrameRatePolicy,
    #[serde(rename = "encode_effort")]
    EncodeEffort,
    #[serde(rename = "pass_policy")]
    PassPolicy,
    #[serde(rename = "audio_policy")]
    AudioPolicy,
}

impl TranscodeSettingKey {
    pub fn label(self) -> &'static str {
        match self {
            Self::CompatibilityTarget => "Compatibility",
            Self::VideoCodecPolicy => "Video codec",
            Self::ContainerPolicy => "Container",
            Self::EncoderPolicy => "Encoder",
            Self::QualityTarget => "Quality",
            Self::SizeRatio => "Size ratio",
            Self::TargetSize => "Target size",
            Self::ResolutionPolicy => "Resolution",
            Self::FrameRatePolicy => "FPS limit",
            Self::EncodeEffort => "Effort",
            Self::PassPolicy => "Size control",
            Self::AudioPolicy => "Audio",
        }
    }
}

impl Default for AppConfig {
    fn default() -> Self {
        Self {
            download_dir: String::new(),
            cache_dir: String::new(),
            cache_location_mode: SerializableCacheLocationMode::V2Cache,
            yt_dlp_path: String::new(),
            gallery_dl_path: String::new(),
            yt_dlp_config_path: String::new(),
            ffmpeg_path: String::new(),
            aria2c_path: String::new(),
            deno_path: String::new(),
            use_browser_cookies: false,
            browser_cookie_source: "chrome".to_owned(),
            browser_cookie_profile: String::new(),
            browser_cookie_file: String::new(),
            youtube_subs_po_token: String::new(),
            youtube_extractor_args: String::new(),
            concurrent_fragments: 1,
            live_from_start: true,
            proxy_enabled: false,
            proxy_url: String::new(),
            no_check_certificates: false,
            impersonate: String::new(),
            limit_rate: String::new(),
            download_sections: String::new(),
            chapter_compatibility_mode: false,
            always_show_download_range: false,
            file_time_mode: FileTimeMode::None,
            use_aria2: false,
            thumbnail_mode: PostProcessMode::Off,
            subtitle_mode: PostProcessMode::Off,
            chapter_mode: PostProcessMode::Off,
            post_download_conversion_enabled: false,
            auto_paste_clipboard: false,
            clipboard_auto_add: false,
            auto_analyze: false,
            force_analysis: false,
            analysis_choice_yt_dlp: true,
            analysis_choice_gallery_dl: true,
            direct_download_on_add: false,
            output_file_action_mode: OutputFileActionMode::Menu,
            batch_limit_enabled: false,
            batch_limit_count: 100,
            youtube_video_playlist_mode: YoutubeVideoPlaylistMode::Ask,
            youtube_high_risk_playlist_prompt: true,
            windows_toast_enabled: false,
            browser_integration_enabled: true,
            browser_integration_owner: BrowserIntegrationOwner::Gui,
            music_volume: 0.80,
            music_playback_mode: "sequential".to_owned(),
            queue_display_mode: "normal".to_owned(),
            app_mode: "origin".to_owned(),
            show_log_tab: true,
            unknown_filesize_format_policy: UnknownFilesizeFormatPolicy::Off,
            transcode_intent: TranscodeIntentSettings::default(),
            language: LanguageSelection::Auto,
            theme_mode: ThemeMode::System,
            render_backend: Default::default(),
            wgpu_api: Default::default(),
            theme_accent_color: ThemeAccentColor::Off,
            interface_style: InterfaceStyle::default(),
            ambient_light: BackgroundLight::Solid,
            ui_scale_percent: 100,
            options_scroll_offset: 0.0,
            advance_scroll_offset: 0.0,
            format_picker_view_preference: None,
            keep_window_on_top: false,
            remember_window_position: false,
            remember_window_size: false,
            legacy_persist_window_state: None,
            window_position: None,
            window_size: None,
            enable_batch_panel: true,
            prepare_skipped: false,
            auto_update_dependencies: true,
            component_update_cache: None,
            host_update_cache: None,
            passive_yt_dlp_state: None,
            config_path: None,
            saved_settings: std::cell::RefCell::new(None),
            unrecognized_settings: serde_yaml::Mapping::new(),
        }
    }
}

fn normalize_app_mode_value(value: &str) -> String {
    match value.trim().to_ascii_lowercase().as_str() {
        "origin" => "origin".to_owned(),
        "standard" => "standard".to_owned(),
        "audio" => "audio".to_owned(),
        _ => "origin".to_owned(),
    }
}

fn queue_display_mode_from_app_mode_value(value: &str) -> String {
    if value == "audio" {
        "audio".to_owned()
    } else {
        "normal".to_owned()
    }
}

pub(super) fn read_runtime_cache_root() -> Option<PathBuf> {
    let config = update_cache::read_config_from_path(&config_file_path()).ok()?.unwrap_or_default();
    Some(config.tool_paths().effective_cache_root())
}

impl AppConfig {
    pub fn load_runtime() -> Result<(Self, ToolPaths), String> {
        Self::load_from_path(config_file_path())
    }

    /// Runtime entry points that start cache consumers must establish a custom
    /// workspace before any worker can create or reuse fixed cache filenames.
    pub fn load_runtime_with_cache() -> Result<(Self, ToolPaths), String> {
        let (config, tools) = Self::load_runtime()?;
        let root = tools.effective_cache_root();
        super::runtime_paths::prepare_effective_cache_root(&root)
            .map_err(|error| format!("Could not initialize cache directory {}: {error}", root.display()))?;
        if super::runtime_paths::managed_cache_cleanup_root(&root).ok().flatten().is_some() {
            if let Err(e) = super::download_workspace_recovery::locations::remember_root(&root) {
                eprintln!("[cache] Could not remember cache root: {e}");
            }
        }
        Ok((config, tools))
    }

    fn load_from_path(config_path: PathBuf) -> Result<(Self, ToolPaths), String> {
        // Existing snapshots are atomic. Reading settings for Native Host
        // analysis/status must not publish a new snapshot or wait for a writer.
        let mut config = match update_cache::read_config_from_path(&config_path)? {
            Some(config) => config,
            None => {
                // First launch still initializes the sparse configuration.
                // Re-read under the writer lock before creating anything.
                let _guard = update_cache::lock_config_file(&config_path)?;
                match update_cache::read_config_locked(&_guard)? {
                    Some(config) => config,
                    None => {
                        let initial = Self::default();
                        update_cache::write_config_to_path_locked(&_guard, &initial)?;
                        initial
                    }
                }
            }
        };
        config.config_path = Some(config_path);
        config.normalize();
        config.queue_display_mode = queue_display_mode_from_app_mode_value(&config.app_mode);
        let baseline = serde_yaml::to_value(&config).map_err(|e| e.to_string())?;
        *config.saved_settings.get_mut() = Some(baseline);
        let mut tool_paths = config.tool_paths();
        normalize_tool_path(&mut tool_paths.yt_dlp, DependencyTool::YtDlp);
        normalize_tool_path(&mut tool_paths.gallery_dl, DependencyTool::GalleryDl);
        normalize_tool_path(&mut tool_paths.ffmpeg, DependencyTool::Ffmpeg);
        normalize_tool_path(&mut tool_paths.aria2c, DependencyTool::Aria2c);
        normalize_tool_path(&mut tool_paths.deno, DependencyTool::Deno);
        Ok((config, tool_paths))
    }

    pub fn save(&self) -> Result<(), String> {
        let Some(path) = self.config_path.as_ref() else { return Ok(()); };
        let edited = serde_yaml::to_value(self).map_err(|e| e.to_string())?;
        let mut baseline = self.saved_settings.borrow_mut();
        let previous = baseline.as_ref().ok_or("Settings edit baseline is unavailable")?;
        if previous == &edited { return Ok(()); }
        let _write_guard = update_cache::lock_config_file(path)?;
        let current = update_cache::read_config_locked(&_write_guard)?.unwrap_or_default();
        // Apply only schema-owned leaves changed by this GUI snapshot. Keep
        // separately committed preferences, worker state and unknown settings.
        if let Some(latest) = document::merge_gui_changes(current, previous, &edited)? {
            update_cache::write_config_to_path_locked(&_write_guard, &latest)?;
        }
        // Never adopt the other process's values as our local baseline: this
        // snapshot still holds its own displayed values until explicitly refreshed.
        *baseline = Some(edited);
        Ok(())
    }

    /// Explicit user action only. Do not save a whole stale GUI snapshot.
    /// Update the in-memory switch only after the disk transaction succeeds.
    pub(crate) fn save_auto_update_dependencies(&mut self, enabled: bool) -> Result<(), String> {
        let path = self.config_path.as_ref().ok_or("Settings path is unavailable")?;
        let _guard = update_cache::lock_config_file(path)?;
        let mut latest = update_cache::read_config_locked(&_guard)?.unwrap_or_default();
        latest.apply_auto_update_dependencies(enabled)?;
        update_cache::write_config_to_path_locked(&_guard, &latest)?;
        self.auto_update_dependencies = enabled;
        Ok(())
    }

    pub(super) fn apply_auto_update_dependencies(&mut self, enabled: bool) -> Result<(), String> {
        self.auto_update_dependencies = enabled;
        if !enabled {
            // Invalidate a queued Host ticket even if the user turns the
            // preference back on before the one-shot worker actually starts.
            if let Some(mut state) = super::passive_dependency_observer::PassiveYtDlpState::decode(self.passive_yt_dlp_state.as_ref()) {
                state.native_pending = None;
                state.enable_generation = state.enable_generation.saturating_add(1);
                self.passive_yt_dlp_state = Some(serde_yaml::to_value(state).map_err(|error| error.to_string())?);
            }
        }
        Ok(())
    }

    /// Refresh on entry to Settings, not on every egui frame. The maintenance
    /// core independently reads the live persisted preference on every admission.
    pub(crate) fn refresh_auto_update_dependencies(&mut self) -> Result<(), String> {
        let path = self.config_path.as_ref().ok_or("Settings path is unavailable")?;
        self.auto_update_dependencies = update_cache::read_config_from_path(path)?
            .unwrap_or_default().auto_update_dependencies;
        Ok(())
    }

    #[cfg(windows)]
    pub(crate) fn refresh_browser_shared_settings(&mut self) -> Result<(), String> {
        let path = self.config_path.as_ref().ok_or("Settings path is unavailable")?;
        let mut latest = update_cache::read_config_from_path(path)?.unwrap_or_default();
        latest.normalize();
        let snapshot = serde_yaml::to_value(&latest).map_err(|error| error.to_string())?;
        let baseline = self.saved_settings.get_mut().as_mut().ok_or("Settings edit baseline is unavailable")?;

        // Rebase the same fields that the settings page exposes. Other GUI
        // state and its edit baseline can still be saved independently.
        macro_rules! adopt_fields {
            ($($field:ident),+ $(,)?) => {$(
                self.$field = latest.$field;
                baseline[stringify!($field)] = snapshot[stringify!($field)].clone();
            )+};
        }
        adopt_fields!(
            download_dir, cache_location_mode, cache_dir, yt_dlp_config_path, force_analysis,
            proxy_enabled, proxy_url, no_check_certificates, impersonate, concurrent_fragments,
            live_from_start, limit_rate, chapter_compatibility_mode, always_show_download_range, file_time_mode, use_aria2,
            auto_update_dependencies, batch_limit_enabled, batch_limit_count, unknown_filesize_format_policy,
            thumbnail_mode, subtitle_mode, chapter_mode,
            post_download_conversion_enabled,
            yt_dlp_path, gallery_dl_path, ffmpeg_path, aria2c_path, deno_path,
        );
        // Only these four conversion choices are persisted and exposed to the
        // browser. Preserve the desktop's non-serialized intent fields.
        self.transcode_intent.video_codec_policy = latest.transcode_intent.video_codec_policy;
        self.transcode_intent.audio_policy = latest.transcode_intent.audio_policy;
        self.transcode_intent.container_policy = latest.transcode_intent.container_policy;
        self.transcode_intent.subtitle_policy = latest.transcode_intent.subtitle_policy;
        baseline["transcode_intent"] = snapshot["transcode_intent"].clone();
        Ok(())
    }

    /// A folder selection commits only the directory. Other settings writers
    /// preserve this value even when holding a snapshot from before the change.
    pub(crate) fn save_selected_download_dir(&mut self, directory: &str) -> Result<(), String> {
        let path = self.config_path.as_ref().ok_or("Settings path is unavailable")?;
        let _guard = update_cache::lock_config_file(path)?;
        let mut latest = update_cache::read_config_locked(&_guard)?.unwrap_or_default();
        latest.set_download_dir(directory)?;
        update_cache::write_config_to_path_locked(&_guard, &latest)?;
        self.download_dir = latest.download_dir;
        Ok(())
    }

    fn set_download_dir(&mut self, path: &str) -> Result<(), String> {
        let resolved = super::tools::resolve_output_dir(path)?;
        self.download_dir = portable_path_string(&resolved);
        Ok(())
    }

    pub(crate) fn selected_dependency_path(&self, tool: DependencyTool) -> &str {
        match tool {
            DependencyTool::YtDlp => &self.yt_dlp_path,
            DependencyTool::GalleryDl => &self.gallery_dl_path,
            DependencyTool::Ffmpeg => &self.ffmpeg_path,
            DependencyTool::Aria2c => &self.aria2c_path,
            DependencyTool::Deno => &self.deno_path,
        }
    }

    #[cfg(windows)]
    pub(crate) fn resolved_dependency_path(&self, tool: DependencyTool) -> String {
        let mut path = self.selected_dependency_path(tool).to_owned();
        normalize_tool_path(&mut path, tool);
        path
    }

    pub(crate) fn set_dependency_path(&mut self, tool: DependencyTool, path: String) {
        match tool {
            DependencyTool::YtDlp => self.set_yt_dlp_path(path),
            DependencyTool::GalleryDl => self.set_gallery_dl_path(path),
            DependencyTool::Ffmpeg => self.set_ffmpeg_path(path),
            DependencyTool::Aria2c => self.set_aria2c_path(path),
            DependencyTool::Deno => self.set_deno_path(path),
        }
    }

    pub(crate) fn configured_cache_location(&self) -> SerializableCacheLocationMode {
        let mode = self.cache_location_mode;
        // Older sparse YAML defaults to v2_cache. Treat its built-in folder
        // as Default without losing an explicitly configured custom folder.
        if mode == SerializableCacheLocationMode::V2Cache
            && super::runtime_paths::is_application_cache_root(&self.configured_cache_directory())
        {
            SerializableCacheLocationMode::YtDlpDefault
        } else {
            mode
        }
    }

    pub(crate) fn configured_cache_directory(&self) -> PathBuf {
        super::runtime_paths::configured_cache_root(&self.cache_dir)
    }

    pub(crate) fn set_configured_cache_directory(&mut self, path: &Path) -> Result<(), String> {
        if !path.is_absolute() || !path.is_dir() {
            return Err("Choose an existing cache directory.".into());
        }
        self.cache_dir = portable_path_string(path);
        Ok(())
    }

    pub(crate) fn pick_cache_directory(&self, title: &str) -> Option<PathBuf> {
        let directory = self.configured_cache_directory();
        let dialog = rfd::FileDialog::new().set_title(title);
        let dialog = if directory.is_dir() { dialog.set_directory(directory) } else { dialog };
        dialog.pick_folder()
    }

    pub fn set_yt_dlp_path(&mut self, path: impl Into<String>) {
        self.yt_dlp_path = normalize_stored_path(&path.into());
    }

    pub fn set_gallery_dl_path(&mut self, path: impl Into<String>) {
        self.gallery_dl_path = normalize_stored_path(&path.into());
    }

    pub fn set_yt_dlp_config_path(&mut self, path: impl Into<String>) {
        let path = path.into();
        self.yt_dlp_config_path = if path.trim().is_empty() {
            String::new()
        } else {
            normalize_stored_path(&path)
        };
    }

    pub fn set_ffmpeg_path(&mut self, path: impl Into<String>) {
        self.ffmpeg_path = normalize_stored_path(&path.into());
    }

    pub fn set_aria2c_path(&mut self, path: impl Into<String>) {
        self.aria2c_path = normalize_stored_path(&path.into());
    }

    pub fn set_deno_path(&mut self, path: impl Into<String>) {
        self.deno_path = normalize_stored_path(&path.into());
    }

    pub fn set_proxy_url(&mut self, value: impl Into<String>) {
        self.proxy_url = value.into().trim().to_owned();
    }

    pub fn set_impersonate(&mut self, value: impl Into<String>) {
        self.impersonate = value.into().trim().to_owned();
    }

    pub fn set_limit_rate(&mut self, value: impl Into<String>) {
        self.limit_rate = value.into().trim().to_owned();
    }

    pub fn set_download_sections(&mut self, value: impl Into<String>) {
        self.download_sections = value.into().trim().to_owned();
    }

    fn tool_paths(&self) -> ToolPaths {
        ToolPaths {
            yt_dlp: self.yt_dlp_path.clone(),
            gallery_dl: self.gallery_dl_path.clone(),
            yt_dlp_config: self.yt_dlp_config_path.clone(),
            ffmpeg: self.ffmpeg_path.clone(),
            aria2c: self.aria2c_path.clone(),
            deno: self.deno_path.clone(),
            cache_mode: self.configured_cache_location().into_runtime(),
            cache_dir: self.cache_dir.clone(),
            browser_cookie_source: self.browser_cookie_source.clone(),
            browser_cookie_profile: self.browser_cookie_profile.clone(),
            browser_cookie_file: self.browser_cookie_file.clone(),
            youtube_subs_po_token: self.youtube_subs_po_token.clone(),
            youtube_extractor_args: self.youtube_extractor_args.clone(),
            concurrent_fragments: self.concurrent_fragments,
            live_from_start: self.live_from_start,
            proxy_enabled: self.proxy_enabled,
            proxy_url: self.proxy_url.clone(),
            no_check_certificates: self.no_check_certificates,
            impersonate: self.impersonate.clone(),
            limit_rate: self.limit_rate.clone(),
            download_sections: self.download_sections.clone(),
            chapter_compatibility_mode: self.chapter_compatibility_mode,
            file_time_mode: self.file_time_mode,
            managed_download_config: None,
        }
    }

    fn normalize(&mut self) {
        let app_dir = app_dir();

        // A disconnected drive or missing directory is not a request to
        // change the configured destination. Only an empty setting uses default.
        if self.download_dir.trim().is_empty() {
            self.download_dir = portable_path_string(&app_dir.join("download"));
        }

        // A cache directory may not exist yet (first launch or after cleanup).
        // Preserve the configured location rather than saving a silent fallback.
        if self.cache_dir.trim().is_empty() {
            self.cache_dir = portable_path_string(&app_dir.join("cache"));
        }

        if !self.browser_cookie_file.trim().is_empty() {
            self.browser_cookie_file = normalize_stored_path(&self.browser_cookie_file);
        }
        self.youtube_subs_po_token = self.youtube_subs_po_token.trim().to_owned();
        self.youtube_extractor_args = self.youtube_extractor_args.trim().to_owned();
        self.concurrent_fragments = normalize_concurrent_fragments(self.concurrent_fragments);
        self.proxy_url = self.proxy_url.trim().to_owned();
        self.impersonate = self.impersonate.trim().to_owned();
        self.limit_rate = self.limit_rate.trim().to_owned();
        self.download_sections = self.download_sections.trim().to_owned();

        if let Some(legacy) = self.legacy_persist_window_state.take() {
            self.remember_window_position = legacy;
            self.remember_window_size = legacy;
        }

        self.ui_scale_percent = normalize_ui_scale_percent(self.ui_scale_percent);
        self.options_scroll_offset = normalize_ui_scroll_offset(self.options_scroll_offset);
        self.advance_scroll_offset = normalize_ui_scroll_offset(self.advance_scroll_offset);
        self.music_volume = self.music_volume.clamp(0.0, 1.0);
        self.music_playback_mode = match self
            .music_playback_mode
            .trim()
            .to_ascii_lowercase()
            .as_str()
        {
            "repeat_all" | "repeat" | "loop" => "repeat_all".to_owned(),
            "shuffle" | "random" => "shuffle".to_owned(),
            "repeat_one" | "single" | "one" => "repeat_one".to_owned(),
            _ => "sequential".to_owned(),
        };
        self.app_mode = normalize_app_mode_value(&self.app_mode);
        self.queue_display_mode = queue_display_mode_from_app_mode_value(&self.app_mode);
        self.transcode_intent = self.transcode_intent.clone().normalized();

        if let Some(position) = self.window_position {
            if WindowPosition::new(position.x, position.y).is_none() {
                self.window_position = None;
            }
        }
        if let Some(size) = self.window_size {
            if WindowSize::new(size.width, size.height).is_none() {
                self.window_size = None;
            }
        }
    }
}

fn is_zero_f32(value: &f32) -> bool {
    *value == 0.0
}

fn normalize_ui_scroll_offset(value: f32) -> f32 {
    if value.is_finite() {
        value.max(0.0)
    } else {
        0.0
    }
}

fn normalize_tool_path(path: &mut String, kind: DependencyTool) {
    // An explicit external selection stays authoritative even while offline.
    if path.trim().is_empty() {
        *path = detect_dependency_tool(kind)
            .map(|path| portable_path_string(&path))
            .unwrap_or_else(|| kind.default_portable_path().to_owned());
    }
}

pub fn normalize_ui_scale_percent(value: u16) -> u16 {
    value.clamp(80, 200)
}

fn normalize_concurrent_fragments(value: usize) -> usize {
    match value {
        1 | 2 | 4 | 8 => value,
        0 => 1,
        3 => 4,
        5..=7 => 8,
        _ => 8,
    }
}

pub fn available_yt_dlp_config_files() -> Vec<ConfigFileOption> {
    let dir = yt_dlp_configs_dir();
    let files = if dir.is_dir() {
        fs::read_dir(&dir)
            .ok()
            .into_iter()
            .flat_map(|entries| entries.flatten())
            .map(|entry| entry.path())
            .filter(|path| path.is_file())
            .collect::<Vec<_>>()
    } else {
        Vec::new()
    };

    let mut items = files
        .into_iter()
        .map(|path| ConfigFileOption {
            name: path
                .file_stem()
                .map(|value| value.to_string_lossy().to_string())
                .filter(|value| !value.trim().is_empty())
                .unwrap_or_else(|| path.display().to_string()),
            path: portable_path_string(&path),
        })
        .collect::<Vec<_>>();
    items.sort_by(|left, right| left.name.cmp(&right.name).then(left.path.cmp(&right.path)));
    items
}

pub fn yt_dlp_configs_dir_display() -> String {
    portable_path_string(&yt_dlp_configs_dir())
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum SerializableCacheLocationMode {
    #[serde(rename = "yt_dlp_default")]
    YtDlpDefault,
    #[serde(rename = "v2_cache")]
    V2Cache,
    #[serde(rename = "windows_temp")]
    WindowsTemp,
}

impl Default for SerializableCacheLocationMode {
    fn default() -> Self {
        Self::V2Cache
    }
}

impl SerializableCacheLocationMode {
    pub(crate) fn into_runtime(self) -> CacheLocationMode {
        match self {
            Self::YtDlpDefault => CacheLocationMode::YtDlpDefault,
            Self::V2Cache => CacheLocationMode::V2Cache,
            Self::WindowsTemp => CacheLocationMode::WindowsTemp,
        }
    }
}

pub(crate) fn runtime_config_file_path() -> PathBuf {
    config_file_path()
}

fn passive_tool_paths(config: &AppConfig) -> ToolPaths {
    let mut tools = config.tool_paths();
    // Sparse YAML omits the managed path. Keep explicit paths intact so a
    // missing external selection cannot authorize a managed installation.
    if tools.yt_dlp.trim().is_empty() {
        tools.yt_dlp = DependencyTool::YtDlp.default_portable_path().to_owned();
    }
    if tools.gallery_dl.trim().is_empty() {
        tools.gallery_dl = DependencyTool::GalleryDl.default_portable_path().to_owned();
    }
    tools
}

/// Read the live preference and selected tools without saving, discovery or
/// version probes. Used only after an actual use event.
pub(super) fn passive_runtime_tools() -> Option<ToolPaths> {
    let config = update_cache::read_config_from_path(&config_file_path()).ok()?.unwrap_or_default();
    config.auto_update_dependencies.then(|| passive_tool_paths(&config))
}

/// One atomic read of the preference, selected tool and generation.
pub(super) fn passive_runtime_snapshot() -> Option<(ToolPaths, super::passive_dependency_observer::PassiveYtDlpState)> {
    let config = update_cache::read_config_from_path(&config_file_path()).ok()?.unwrap_or_default();
    if !config.auto_update_dependencies { return None; }
    let state = super::passive_dependency_observer::PassiveYtDlpState::decode(config.passive_yt_dlp_state.as_ref())?;
    Some((passive_tool_paths(&config), state))
}

/// Nonblocking configuration transaction held only through the final rename.
/// A preference write and publication are ordered, not a read-then-rename race.
pub(super) struct PassivePublicationConfig {
    _guard: update_cache::ConfigFileGuard,
    pub(super) tools: ToolPaths,
    pub(super) state: super::passive_dependency_observer::PassiveYtDlpState,
}

pub(super) fn try_merge_passive_component_history(update: impl FnOnce(Option<&serde_yaml::Value>) -> Option<serde_yaml::Value>) -> bool {
    update_cache::try_merge_runtime_component_update_cache(update)
}

pub(super) fn try_passive_publication_config() -> Option<PassivePublicationConfig> {
    let _guard = update_cache::try_lock_config_file(&config_file_path())?;
    let (tools, state) = passive_runtime_snapshot()?;
    Some(PassivePublicationConfig { _guard, tools, state })
}

fn config_file_path() -> PathBuf {
    portable_root_dir().join("yt-dlp-gui.yaml")
}

fn yt_dlp_configs_dir() -> PathBuf {
    portable_root_dir().join("configs")
}

fn app_dir() -> PathBuf {
    portable_root_dir()
}

pub(super) fn portable_root_dir() -> PathBuf {
    super::runtime_paths::application_root()
}

fn normalize_stored_path(path: &str) -> String {
    let candidate = PathBuf::from(path.trim());
    if candidate.is_absolute() {
        portable_path_string(&candidate)
    } else {
        // Do not consult target/debug or the current drive to reinterpret a
        // user's relative selection. The runtime resolver owns that policy.
        path.trim().to_owned()
    }
}

fn portable_path_string(path: &Path) -> String {
    let app_dir = app_dir();
    if let Ok(relative) = path.strip_prefix(&app_dir) {
        let relative = relative.display().to_string().replace('/', "\\");
        if relative.is_empty() {
            ".\\".to_owned()
        } else {
            format!(".\\{relative}")
        }
    } else {
        path.display().to_string()
    }
}
