use std::cmp::Ordering;
use std::fs::{self, File, OpenOptions};
use std::io::{BufReader, Read, Write};
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::sync::{Mutex, OnceLock, mpsc};

#[cfg(windows)]
use std::os::windows::process::CommandExt;
use std::thread;
use std::time::{Duration, SystemTime, UNIX_EPOCH};

use serde::{Deserialize, Serialize};

use super::app_instance_registry::try_app_update_access;
use super::app_update_target::AppUpdateTarget;
use super::app_update_files::{copy_verified, ensure_update_directory, plain_file_exists, random_update_id, read_update_yaml, replace_target_executable, validate_update_directory, write_update_yaml};
use super::async_http::{self, ClientOptions};
use super::component_update_workspace::{ComponentUpdateWorkspace, try_component_update_access, try_component_update_access_at};
use super::sha256::sha256_hex_file;
use super::tool_install::{self, DependencyTool};
use super::yaml_store::{read_yaml_file, write_yaml_file};

const USER_AGENT: &str = "yt-dlp-gui";
// GitHub owner: かんなぎ (Kannagi) / Shirase Hiyori.
// Keep the value itself as the repository owner so update checks continue to work.
const APP_OWNER: &str = "kannagi0303";
const APP_REPO: &str = "yt-dlp-gui-v2";
const DOWNLOAD_BUFFER: usize = 1024 * 1024;
const DOWNLOAD_RETRY_ATTEMPTS: usize = 3;
const DOWNLOAD_RETRY_BACKOFF_BASE_MS: u64 = 600;
const APPLY_WAIT_TIMEOUT: Duration = Duration::from_secs(30);
const APPLY_POLL_INTERVAL: Duration = Duration::from_millis(250);
// Bound automatic re-launches after failed or interrupted runner startup.
// Explicit retries are still available in About.
const MAX_AUTOMATIC_APPLY_ATTEMPTS: u32 = 3;
const YT_DLP_ASSET_NAME: &str = "yt-dlp.exe";
const YT_DLP_DIRECT_ASSET_URL: &str =
    "https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe";
const YT_DLP_LATEST_RELEASE_URL: &str = "https://github.com/yt-dlp/yt-dlp/releases/latest";
const GALLERY_DL_ASSET_NAME: &str = "gallery-dl.exe";
const GALLERY_DL_DIRECT_ASSET_URL: &str =
    "https://codeberg.org/mikf/gallery-dl/releases/download/latest/gallery-dl.exe";
const GALLERY_DL_LATEST_RELEASE_URL: &str = "https://codeberg.org/mikf/gallery-dl/releases/latest";
const FFMPEG_ASSET_NAME: &str = "ffmpeg-master-latest-win64-gpl.zip";
const FFMPEG_DIRECT_ASSET_URL: &str = "https://github.com/BtbN/FFmpeg-Builds/releases/latest/download/ffmpeg-master-latest-win64-gpl.zip";
const FFMPEG_LATEST_RELEASE_URL: &str = "https://github.com/BtbN/FFmpeg-Builds/releases/tag/latest";
const DENO_ASSET_NAME: &str = "deno-x86_64-pc-windows-msvc.zip";
const DENO_DIRECT_ASSET_URL: &str =
    "https://github.com/denoland/deno/releases/latest/download/deno-x86_64-pc-windows-msvc.zip";
const DENO_LATEST_RELEASE_URL: &str = "https://github.com/denoland/deno/releases/latest";

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum ComponentUpdateProviderKind {
    AppGithubRelease,
    YtDlpNativeLikeRelease,
    GalleryDlCodebergRelease,
    FfmpegAutoBuildRelease,
    DenoGithubRelease,
    Aria2cGithubRelease,
}

#[derive(Clone, Copy, Debug)]
struct ComponentUpdateProvider {
    kind: ComponentUpdateProviderKind,
    owner: &'static str,
    repo: &'static str,
    asset_name: Option<&'static str>,
    direct_release_url: Option<&'static str>,
    direct_asset_url: Option<&'static str>,
}

fn component_update_provider(id: ManagedComponentId) -> ComponentUpdateProvider {
    match id {
        ManagedComponentId::App => ComponentUpdateProvider {
            kind: ComponentUpdateProviderKind::AppGithubRelease,
            owner: APP_OWNER,
            repo: APP_REPO,
            asset_name: None,
            direct_release_url: None,
            direct_asset_url: None,
        },
        ManagedComponentId::YtDlp => ComponentUpdateProvider {
            kind: ComponentUpdateProviderKind::YtDlpNativeLikeRelease,
            owner: "yt-dlp",
            repo: "yt-dlp",
            asset_name: Some(YT_DLP_ASSET_NAME),
            direct_release_url: Some(YT_DLP_LATEST_RELEASE_URL),
            direct_asset_url: Some(YT_DLP_DIRECT_ASSET_URL),
        },
        ManagedComponentId::GalleryDl => ComponentUpdateProvider {
            kind: ComponentUpdateProviderKind::GalleryDlCodebergRelease,
            owner: "mikf",
            repo: "gallery-dl",
            asset_name: Some(GALLERY_DL_ASSET_NAME),
            direct_release_url: Some(GALLERY_DL_LATEST_RELEASE_URL),
            direct_asset_url: Some(GALLERY_DL_DIRECT_ASSET_URL),
        },
        ManagedComponentId::Ffmpeg => ComponentUpdateProvider {
            kind: ComponentUpdateProviderKind::FfmpegAutoBuildRelease,
            owner: "BtbN",
            repo: "FFmpeg-Builds",
            asset_name: Some(FFMPEG_ASSET_NAME),
            direct_release_url: Some(FFMPEG_LATEST_RELEASE_URL),
            direct_asset_url: Some(FFMPEG_DIRECT_ASSET_URL),
        },
        ManagedComponentId::Deno => ComponentUpdateProvider {
            kind: ComponentUpdateProviderKind::DenoGithubRelease,
            owner: "denoland",
            repo: "deno",
            asset_name: Some(DENO_ASSET_NAME),
            direct_release_url: Some(DENO_LATEST_RELEASE_URL),
            direct_asset_url: Some(DENO_DIRECT_ASSET_URL),
        },
        ManagedComponentId::Aria2c => ComponentUpdateProvider {
            kind: ComponentUpdateProviderKind::Aria2cGithubRelease,
            owner: "aria2",
            repo: "aria2",
            asset_name: None,
            direct_release_url: None,
            direct_asset_url: None,
        },
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq, Hash)]
pub enum ManagedComponentId {
    App,
    YtDlp,
    GalleryDl,
    Ffmpeg,
    Deno,
    Aria2c,
}

impl ManagedComponentId {
    pub const CORE_TOOLS: [Self; 4] = [Self::YtDlp, Self::GalleryDl, Self::Ffmpeg, Self::Deno];
    pub const ALL: [Self; 6] = [
        Self::App,
        Self::YtDlp,
        Self::GalleryDl,
        Self::Ffmpeg,
        Self::Deno,
        Self::Aria2c,
    ];

    pub fn label(self) -> &'static str {
        match self {
            Self::App => AppUpdateTarget::CURRENT.asset().trim_end_matches(".exe"),
            Self::YtDlp => "yt-dlp",
            Self::GalleryDl => "gallery-dl",
            Self::Ffmpeg => "FFmpeg",
            Self::Deno => "Deno",
            Self::Aria2c => "Aria2",
        }
    }

    pub fn is_optional(self) -> bool {
        matches!(self, Self::Aria2c)
    }

    pub fn as_dependency_tool(self) -> Option<DependencyTool> {
        match self {
            Self::App => None,
            Self::YtDlp => Some(DependencyTool::YtDlp),
            Self::GalleryDl => Some(DependencyTool::GalleryDl),
            Self::Ffmpeg => Some(DependencyTool::Ffmpeg),
            Self::Deno => Some(DependencyTool::Deno),
            Self::Aria2c => Some(DependencyTool::Aria2c),
        }
    }

    pub fn for_dependency_tool(tool: DependencyTool) -> Self {
        match tool {
            DependencyTool::YtDlp => Self::YtDlp,
            DependencyTool::GalleryDl => Self::GalleryDl,
            DependencyTool::Ffmpeg => Self::Ffmpeg,
            DependencyTool::Aria2c => Self::Aria2c,
            DependencyTool::Deno => Self::Deno,
        }
    }

    fn dir_name(self) -> &'static str {
        match self {
            Self::App => AppUpdateTarget::CURRENT.workspace(),
            Self::YtDlp => "yt-dlp",
            Self::GalleryDl => "gallery-dl",
            Self::Ffmpeg => "ffmpeg",
            Self::Deno => "deno",
            Self::Aria2c => "aria2c",
        }
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum ComponentOwnership {
    ManagedPortable,
    External,
    Missing,
    Unknown,
}

impl ComponentOwnership {
    pub fn label(self) -> &'static str {
        match self {
            Self::ManagedPortable => "v2 managed",
            Self::External => "external",
            Self::Missing => "missing",
            Self::Unknown => "unknown",
        }
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum ComponentUpdateStatus {
    Unknown,
    Checking,
    UpToDate,
    UpdateAvailable,
    Missing,
    Downloading,
    Staged,
    PendingRestart,
    Applying,
    Installed,
    Skipped,
    Failed,
}

impl ComponentUpdateStatus {
    pub fn label(self) -> &'static str {
        match self {
            Self::Unknown => "unknown",
            Self::Checking => "checking",
            Self::UpToDate => "up to date",
            Self::UpdateAvailable => "update available",
            Self::Missing => "missing",
            Self::Downloading => "downloading",
            Self::Staged => "staged",
            Self::PendingRestart => "pending restart",
            Self::Applying => "applying",
            Self::Installed => "installed",
            Self::Skipped => "skipped",
            Self::Failed => "failed",
        }
    }
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct ComponentUpdateEntry {
    pub id: ManagedComponentId,
    pub label: String,
    pub ownership: ComponentOwnership,
    pub status: ComponentUpdateStatus,
    pub local_version: Option<String>,
    pub latest_version: Option<String>,
    /// True only for release metadata obtained from the remote provider.
    /// Historical snapshots without this field and unversioned direct assets
    /// must not be presented as a verified current release. Not a checksum proof.
    #[serde(default)]
    pub remote_metadata_known: bool,
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    gallery_passively_checked: bool,
    pub latest_url: Option<String>,
    pub release_notes_markdown: Option<String>,
    pub progress: Option<u8>,
    #[serde(default)]
    pub total_size_bytes: Option<u64>,
    pub message: String,
}

impl ComponentUpdateEntry {
    pub fn new(id: ManagedComponentId) -> Self {
        Self {
            id,
            label: id.label().to_owned(),
            ownership: ComponentOwnership::Unknown,
            status: ComponentUpdateStatus::Unknown,
            local_version: None,
            latest_version: None,
            remote_metadata_known: false,
            gallery_passively_checked: false,
            latest_url: None,
            release_notes_markdown: None,
            progress: None,
            total_size_bytes: None,
            message: String::new(),
        }
    }

    pub fn has_update(&self) -> bool {
        matches!(self.status, ComponentUpdateStatus::UpdateAvailable)
    }

    /// Last-checked App release is informative until the next check, but
    /// must never be presented as an upgrade if it is older or unparseable.
    pub fn app_has_newer_checked_release(&self) -> bool {
        self.id == ManagedComponentId::App
            && self.latest_version.as_deref().is_some_and(|remote| {
                app_update_release_is_newer(self.local_version.as_deref(), remote)
            })
    }

    pub fn can_apply_tool_update(&self) -> bool {
        self.ownership == ComponentOwnership::ManagedPortable
            && matches!(
                self.status,
                ComponentUpdateStatus::UpdateAvailable | ComponentUpdateStatus::Missing
            )
            && self.id != ManagedComponentId::App
    }
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
pub struct ComponentUpdateSnapshot {
    pub entries: Vec<ComponentUpdateEntry>,
    pub selected: Option<ManagedComponentId>,
    pub running: bool,
    pub message: String,
    pub checked_at_unix: Option<u64>,
    #[serde(default)]
    pub(super) gallery_passive_times: super::passive_dependency_update::RemoteCheckTimes,
}

impl ComponentUpdateSnapshot {
    pub fn entry(&self, id: ManagedComponentId) -> Option<&ComponentUpdateEntry> {
        self.entries.iter().find(|entry| entry.id == id)
    }

    pub fn entry_mut(&mut self, id: ManagedComponentId) -> Option<&mut ComponentUpdateEntry> {
        self.entries.iter_mut().find(|entry| entry.id == id)
    }

    pub fn ensure_entry_mut(&mut self, id: ManagedComponentId) -> &mut ComponentUpdateEntry {
        if self.entry(id).is_none() {
            self.entries.push(ComponentUpdateEntry::new(id));
        }
        self.entry_mut(id).expect("entry just inserted")
    }

    pub fn selected_entry(&self) -> Option<&ComponentUpdateEntry> {
        self.selected
            .and_then(|id| self.entry(id))
            .or_else(|| self.entry(ManagedComponentId::App))
            .or_else(|| self.entries.first())
    }
}

#[derive(Clone, Debug)]
pub enum ComponentUpdateAction {
    CheckAll,
    CheckMany(Vec<ManagedComponentId>),
    UpdateAllManaged,
    UpdateMany(Vec<ManagedComponentId>),
    UpdateOne(ManagedComponentId),
}

#[derive(Clone, Debug)]
pub enum ComponentUpdateEvent {
    Snapshot(ComponentUpdateSnapshot),
    Finished(ComponentUpdateSnapshot),
}

#[derive(Clone, Debug)]
enum ParallelComponentUpdateEvent {
    Progress(ComponentUpdateEntry),
    Finished(ComponentUpdateEntry),
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct PendingAppUpdateManifest {
    #[serde(default)]
    target_kind: AppUpdateTarget,
    pub state: PendingAppUpdateState,
    pub version: String,
    pub staged_exe: PathBuf,
    #[serde(default)]
    pub staged_sha256: Option<String>,
    pub target_exe: PathBuf,
    pub backup_exe: PathBuf,
    pub release_url: Option<String>,
    pub downloaded_at_unix: u64,
    pub attempt_count: u32,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    runner_name: Option<String>,
    pub last_error: Option<String>,
}

pub(super) const APP_UPDATE_READY: &str = "downloaded; restart required";

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum PendingAppUpdateState {
    DownloadedStaged,
    ApplyRequested,
    Applying,
    Applied,
    Failed,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
struct InstalledAppVersionManifest {
    version: String,
    installed_at_unix: u64,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
struct InstalledComponentManifest {
    entries: Vec<InstalledComponentRecord>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
struct InstalledComponentRecord {
    id: ManagedComponentId,
    repo_owner: String,
    repo_name: String,
    release_tag: String,
    release_url: Option<String>,
    asset_id: Option<u64>,
    asset_name: String,
    asset_url: String,
    asset_size: Option<u64>,
    asset_updated_at: Option<String>,
    executable_path: PathBuf,
    executable_size: u64,
    executable_modified_unix: Option<u64>,
    executable_hash_fnv1a64: String,
    reported_version: Option<String>,
    installed_at_unix: u64,
}

#[derive(Clone, Debug)]
enum InstalledReleaseIdentity {
    Verified {
        tag: String,
        asset_id: Option<u64>,
        asset_name: String,
        asset_size: Option<u64>,
        asset_updated_at: Option<String>,
    },
    NotRecorded,
    FingerprintChanged,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
struct GithubRelease {
    tag_name: String,
    name: Option<String>,
    html_url: Option<String>,
    body: Option<String>,
    draft: Option<bool>,
    prerelease: Option<bool>,
    assets: Vec<GithubReleaseAsset>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
struct GithubReleaseAsset {
    id: Option<u64>,
    name: String,
    browser_download_url: String,
    size: Option<u64>,
    updated_at: Option<String>,
    // GitHub supplies a digest for modern assets. Older releases may require
    // the exact named checksum manifest. The manual provider remains unchanged.
    #[serde(default)]
    digest: Option<String>,
}

#[derive(Clone, Debug)]
struct RemoteRelease {
    tag: String,
    // Only an explicitly requested manual download may use this route.
    unversioned_fallback: bool,
    name: Option<String>,
    url: Option<String>,
    notes_markdown: Option<String>,
    asset: Option<ReleaseAsset>,
}

#[derive(Clone, Debug)]
struct ReleaseAsset {
    id: Option<u64>,
    name: String,
    url: String,
    size: Option<u64>,
    updated_at: Option<String>,
    checksum_sha256: Option<String>,
}

#[derive(Clone, Debug)]
struct DownloadedAsset {
    path: PathBuf,
    file_name: String,
    size_bytes: Option<u64>,
}

#[derive(Clone, Copy)]
struct DownloadAssetProgress {
    percent: Option<u8>,
    total_size_bytes: Option<u64>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
struct DownloadPartMetadata {
    asset_id: Option<u64>,
    asset_name: String,
    asset_url: String,
    asset_size: Option<u64>,
    asset_updated_at: Option<String>,
    asset_checksum_sha256: Option<String>,
}

fn component_update_cache_snapshot(cache_root: &Path) -> ComponentUpdateSnapshot {
    let mut snapshot = read_component_update_history();
    reset_cached_remote_check_state_for_session(&mut snapshot);
    refresh_snapshot_local_component_state(&mut snapshot, cache_root);
    refresh_pending_app_entry(&mut snapshot);
    snapshot
}

pub fn component_update_startup_snapshot() -> ComponentUpdateSnapshot {
    let mut snapshot = read_component_update_history();
    reset_cached_remote_check_state_for_session(&mut snapshot);
    refresh_snapshot_local_component_presence(&mut snapshot);
    refresh_passive_gallery_update(&mut snapshot);
    refresh_pending_app_entry(&mut snapshot);
    snapshot
}

/// Only merge a background gallery-dl result. Manual check history and other
/// components keep their existing session behavior.
pub fn refresh_passive_gallery_update(snapshot: &mut ComponentUpdateSnapshot) {
    if snapshot.running { return; }
    let id = ManagedComponentId::GalleryDl;
    let history = read_component_update_history();
    if let Some(entry) = history.entry(id).filter(|entry| entry.gallery_passively_checked
        && component_ownership(id) == ComponentOwnership::ManagedPortable) {
        snapshot.ensure_entry_mut(id).clone_from(entry);
    }
}

mod passive_gallery;
pub(super) use passive_gallery::{check_gallery_release, install_gallery_release};

fn reset_cached_remote_check_state_for_session(snapshot: &mut ComponentUpdateSnapshot) {
    snapshot.running = false;
    snapshot.message.clear();
    for entry in &mut snapshot.entries {
        reset_cached_entry_remote_check_state_for_session(entry);
    }
}

fn reset_cached_entry_remote_check_state_for_session(entry: &mut ComponentUpdateEntry) {
    // Old snapshots could contain an inferred local version masquerading as
    // remote metadata. Keep only provenance-aware dependency history.
    if entry.id.as_dependency_tool().is_some() && !entry.remote_metadata_known {
        entry.latest_version = None;
    }
    // Keep the last checked remote version as *informational* cached data;
    // reset its status and URL so an old check never authorizes an update.
    entry.latest_url = None;
    entry.release_notes_markdown = None;
    entry.progress = None;
    entry.total_size_bytes = None;

    entry.status = match entry.status {
        ComponentUpdateStatus::Missing => ComponentUpdateStatus::Missing,
        _ => ComponentUpdateStatus::Unknown,
    };

    entry.message = match entry.status {
        ComponentUpdateStatus::Missing => "not installed".to_owned(),
        _ => "not checked".to_owned(),
    };
}

// A persisted pending installation is authoritative, not the About history.
// A failed apply stays available for explicit retry, not an automatic loop.
fn refresh_pending_app_entry(snapshot: &mut ComponentUpdateSnapshot) {
    if !app_self_update_disabled() {
        apply_pending_app_entry(snapshot.ensure_entry_mut(ManagedComponentId::App));
    }
}

fn apply_pending_app_entry(entry: &mut ComponentUpdateEntry) {
    let Some(manifest) = pending_app_update_manifest() else { return; };
    if std::env::current_exe().ok().as_ref() != Some(&manifest.target_exe) {
        return;
    }
    let Some(stage) = manifest.staged_exe.parent() else { return; };
    let stage_valid = is_known_app_stage(stage, &portable_root_dir())
        && validate_update_directory(stage, false).is_ok()
        && plain_file_exists(&manifest.staged_exe).unwrap_or(false);
    if matches!(manifest.state, PendingAppUpdateState::Applying | PendingAppUpdateState::ApplyRequested)
        && stage_valid {
        entry.latest_version = Some(manifest.version);
        entry.status = ComponentUpdateStatus::Applying;
        entry.message = "Application update is awaiting completion".to_owned();
        return;
    }
    let invalid_stage = !stage_valid || (manifest.state == PendingAppUpdateState::Failed
        && manifest.staged_sha256.as_ref().is_some_and(|hash| {
            sha256_hex_file(&manifest.staged_exe).ok().as_ref() != Some(hash)
        }));
    if invalid_stage {
        if manifest.state == PendingAppUpdateState::Failed && entry.status == ComponentUpdateStatus::Unknown {
            entry.status = ComponentUpdateStatus::Failed;
            entry.message = manifest.last_error.unwrap_or_else(|| "Check for updates again to download the staged update.".to_owned());
        }
        return;
    }
    if matches!(manifest.state, PendingAppUpdateState::DownloadedStaged
        | PendingAppUpdateState::ApplyRequested | PendingAppUpdateState::Applying
        | PendingAppUpdateState::Failed)
        && manifest.staged_exe.is_file()
        && app_update_release_is_newer(entry.local_version.as_deref(), &manifest.version)
    {
        entry.latest_version = Some(manifest.version);
        entry.status = ComponentUpdateStatus::PendingRestart;
        entry.progress = None;
        entry.total_size_bytes = None;
        entry.message = manifest.last_error.unwrap_or_else(|| APP_UPDATE_READY.to_owned());
    }
}

fn sanitize_component_history(history: &mut ComponentUpdateSnapshot) {
    // Persist only the history needed by About. Active transfers, remote
    // download URLs and release notes are transient and can be large.
    history.running = false;
    history.message.clear();
    for entry in &mut history.entries {
        entry.latest_url = None;
        entry.release_notes_markdown = None;
        entry.progress = None;
        entry.total_size_bytes = None;
        entry.message.clear();
    }
}

fn save_component_update_cache(snapshot: &ComponentUpdateSnapshot, changed: &[ManagedComponentId]) {
    let mut history = snapshot.clone();
    sanitize_component_history(&mut history);
    if super::config::write_runtime_component_update_cache(|current| {
        let mut current: ComponentUpdateSnapshot = current.and_then(|value| serde_yaml::from_value(value).ok()).unwrap_or_default();
        for id in changed {
            if let Some(entry) = history.entry(*id) {
                current.ensure_entry_mut(*id).clone_from(entry);
            }
        }
        if changed.iter().any(|id| id.as_dependency_tool().is_some()) {
            current.checked_at_unix = history.checked_at_unix;
        }
        current.selected = history.selected.or(current.selected);
        serde_yaml::to_value(current).map_err(|error| error.to_string())
    }).is_ok() {
        remove_legacy_component_history();
    }
}

fn legacy_component_update_state_path() -> PathBuf {
    manifest_cache_dir().join("state.yaml")
}

fn remove_legacy_component_history() {
    let path = legacy_component_update_state_path();
    if path.parent().is_some_and(|parent| validate_update_directory(parent, true).is_ok())
        && plain_file_exists(&path).unwrap_or(false) {
        let _ = fs::remove_file(path);
    }
}

pub(super) fn read_component_update_history() -> ComponentUpdateSnapshot {
    if let Some(value) = super::config::read_runtime_component_update_cache() {
        if let Ok(snapshot) = serde_yaml::from_value::<ComponentUpdateSnapshot>(value) {
            remove_legacy_component_history();
            return snapshot;
        }
        // An invalid unified record is not permission to import over it.
        return ComponentUpdateSnapshot::default();
    }
    let legacy_path = legacy_component_update_state_path();
    let Ok(Some(snapshot)) = read_update_yaml::<ComponentUpdateSnapshot>(&legacy_path) else {
        return ComponentUpdateSnapshot::default();
    };
    let mut history = snapshot.clone();
    sanitize_component_history(&mut history);
    let Ok(value) = serde_yaml::to_value(&history) else { return snapshot; };
    // The startup path can race a real update. Re-read the live cache under
    // the same settings writer transaction and only import into absence.
    if let Ok(live) = super::config::import_runtime_component_update_cache(&value) {
        if let Ok(current) = serde_yaml::from_value::<ComponentUpdateSnapshot>(live) {
            remove_legacy_component_history();
            return current;
        }
    }
    snapshot
}

pub(super) fn protected_app_stage(target: AppUpdateTarget) -> Result<Option<PathBuf>, String> {
    let path = pending_app_update_manifest_path_at(&portable_root_dir(), target)?;
    let Some(manifest) = read_update_yaml::<PendingAppUpdateManifest>(&path)? else { return Ok(None); };
    if manifest.target_kind != target {
        return Err("Pending update identifies another application target".into());
    }
    Ok(manifest.staged_exe.parent().map(Path::to_path_buf))
}

/// Only checks the durable identity and length; actual resume still checks the
/// exact selected release, range response and final official checksum.
pub(super) fn reusable_update_partial(dir: &Path) -> Result<bool, String> {
    let part = dir.join("asset.part");
    let meta = dir.join("asset.part.yaml");
    if !plain_file_exists(&part)? || !plain_file_exists(&meta)? { return Ok(false); }
    let metadata = match read_update_yaml::<DownloadPartMetadata>(&meta) {
        Ok(Some(metadata)) => metadata,
        _ => return Ok(false),
    };
    let len = fs::metadata(part).map_err(|e| e.to_string())?.len();
    Ok(len > 0 && metadata.asset_id.is_some_and(|id| id > 0)
        && metadata.asset_size.is_some_and(|size| size >= len)
        && !metadata.asset_name.trim().is_empty() && !metadata.asset_url.trim().is_empty()
        && metadata.asset_updated_at.as_ref().is_some_and(|date| !date.trim().is_empty())
        && metadata.asset_checksum_sha256.as_deref().is_some_and(is_sha256_hex))
}

pub fn pending_app_update_manifest() -> Option<PendingAppUpdateManifest> {
    read_manifest_from(&pending_app_update_manifest_path().ok()?)
        .filter(|manifest| manifest.target_kind == AppUpdateTarget::CURRENT)
}

pub fn clear_pending_app_update_manifest() {
    let Ok(path) = pending_app_update_manifest_path() else { return; };
    if path.parent().is_some_and(|parent| validate_update_directory(parent, false).is_ok())
        && matches!(plain_file_exists(&path), Ok(true)) {
        let _ = fs::remove_file(path);
    }
}

pub(super) fn app_self_update_disabled() -> bool {
    super::edition::current_exe_has_edition_manifest()
}

fn app_update_blocked_entry() -> ComponentUpdateEntry {
    let mut entry = ComponentUpdateEntry::new(ManagedComponentId::App);
    entry.ownership = ComponentOwnership::ManagedPortable;
    entry.local_version = current_app_build_version();
    entry.status = ComponentUpdateStatus::Skipped;
    entry.message = "app self-update is disabled for Custom Edition".to_owned();
    entry
}

fn runtime_component_ids() -> Vec<ManagedComponentId> {
    ManagedComponentId::ALL
        .into_iter()
        .filter(|id| {
            !(app_self_update_disabled() && *id == ManagedComponentId::App)
        })
        .collect()
}

pub fn run_component_update_action(
    action: ComponentUpdateAction,
    proxy_url: Option<String>,
    cache_root: &Path,
    mut emit: impl FnMut(ComponentUpdateEvent),
) {
    let _update_access = match try_component_update_access() {
        Ok(access) => access,
        Err(error) => {
            let mut snapshot = component_update_startup_snapshot();
            snapshot.message = error;
            emit(ComponentUpdateEvent::Finished(snapshot));
            return;
        }
    };
    let _cache_access = match super::app_instance_registry::try_child_cache_access() {
        Ok(access) => access,
        Err(error) => {
            let mut snapshot = component_update_startup_snapshot();
            snapshot.message = error.to_string();
            emit(ComponentUpdateEvent::Finished(snapshot));
            return;
        }
    };
    let mut snapshot = component_update_cache_snapshot(cache_root);
    snapshot.running = true;
    snapshot.message = match &action {
        ComponentUpdateAction::CheckAll => "checking updates".to_owned(),
        ComponentUpdateAction::CheckMany(_) => "checking updates".to_owned(),
        ComponentUpdateAction::UpdateAllManaged => "updating managed components".to_owned(),
        ComponentUpdateAction::UpdateMany(ids) => update_many_message(ids),
        ComponentUpdateAction::UpdateOne(id) => format!("updating {}", id.label()),
    };
    if snapshot.entries.is_empty() {
        snapshot.entries = runtime_component_ids()
            .into_iter()
            .map(ComponentUpdateEntry::new)
            .collect();
    }
    mark_action_entries_started(&mut snapshot, &action);
    emit(ComponentUpdateEvent::Snapshot(snapshot.clone()));

    let changed_ids = component_update_action_initial_ids(&action);
    let result = match action {
        ComponentUpdateAction::CheckAll => {
            check_all_components(&mut snapshot, proxy_url.as_deref(), cache_root, &mut emit)
        }
        ComponentUpdateAction::CheckMany(ids) => {
            let ids = deduplicate_component_ids(ids);
            check_components(&mut snapshot, &ids, proxy_url.as_deref(), cache_root, &mut emit)
        }
        ComponentUpdateAction::UpdateAllManaged => {
            update_all_managed(&mut snapshot, proxy_url.as_deref(), cache_root, &mut emit)
        }
        ComponentUpdateAction::UpdateMany(ids) => {
            update_many_managed(&mut snapshot, ids, proxy_url.as_deref(), cache_root, &mut emit)
        }
        ComponentUpdateAction::UpdateOne(id) => {
            update_one_component(&mut snapshot, id, proxy_url.as_deref(), cache_root, &mut emit)
        }
    };

    if let Err(error) = result {
        snapshot.message = error;
    }
    snapshot.running = false;
    snapshot.checked_at_unix = Some(now_unix());
    save_component_update_cache(&snapshot, &changed_ids);
    emit(ComponentUpdateEvent::Finished(snapshot));
}

fn update_many_message(ids: &[ManagedComponentId]) -> String {
    let ids = deduplicate_component_ids(ids.to_vec());
    if ids.is_empty() {
        "no managed components selected".to_owned()
    } else {
        format!(
            "updating {}",
            ids.iter()
                .map(|id| id.label())
                .collect::<Vec<_>>()
                .join(", ")
        )
    }
}

fn mark_action_entries_started(
    snapshot: &mut ComponentUpdateSnapshot,
    action: &ComponentUpdateAction,
) {
    let ids = component_update_action_initial_ids(action);
    let message = match action {
        ComponentUpdateAction::CheckAll | ComponentUpdateAction::CheckMany(_) => "checking",
        ComponentUpdateAction::UpdateAllManaged
        | ComponentUpdateAction::UpdateMany(_)
        | ComponentUpdateAction::UpdateOne(_) => "queued",
    };
    for id in ids.iter().copied() {
        let entry = snapshot.ensure_entry_mut(id);
        entry.status = ComponentUpdateStatus::Checking;
        entry.progress = None;
        entry.message = message.to_owned();
    }
    if matches!(
        action,
        ComponentUpdateAction::UpdateMany(_) | ComponentUpdateAction::UpdateOne(_)
    ) {
        snapshot.selected = ids.first().copied();
    }
}

fn component_update_action_initial_ids(action: &ComponentUpdateAction) -> Vec<ManagedComponentId> {
    match action {
        ComponentUpdateAction::CheckAll | ComponentUpdateAction::UpdateAllManaged => {
            runtime_component_ids()
        }
        ComponentUpdateAction::CheckMany(ids) | ComponentUpdateAction::UpdateMany(ids) => deduplicate_component_ids(ids.clone()),
        ComponentUpdateAction::UpdateOne(id) => vec![*id],
    }
}

fn deduplicate_component_ids(ids: Vec<ManagedComponentId>) -> Vec<ManagedComponentId> {
    let mut result = Vec::new();
    for id in ids {
        if !result.contains(&id) {
            result.push(id);
        }
    }
    result
}

fn refresh_snapshot_local_component_state(snapshot: &mut ComponentUpdateSnapshot, cache_root: &Path) {
    for id in runtime_component_ids() {
        let ownership = component_ownership(id);
        let local_version = local_component_version(id, cache_root);
        let entry = snapshot.ensure_entry_mut(id);
        apply_local_component_probe(entry, ownership, local_version);
    }
    if app_self_update_disabled() {
        snapshot
            .ensure_entry_mut(ManagedComponentId::App)
            .clone_from(&app_update_blocked_entry());
    }
}

fn refresh_snapshot_local_component_presence(snapshot: &mut ComponentUpdateSnapshot) {
    for id in runtime_component_ids() {
        let ownership = component_ownership(id);
        let entry = snapshot.ensure_entry_mut(id);
        let cached_version =
            startup_cached_local_version(id, ownership, entry.local_version.clone());
        apply_local_component_probe(entry, ownership, cached_version);
    }
    if app_self_update_disabled() {
        snapshot
            .ensure_entry_mut(ManagedComponentId::App)
            .clone_from(&app_update_blocked_entry());
    }
}

fn startup_cached_local_version(
    id: ManagedComponentId,
    ownership: ComponentOwnership,
    cached_version: Option<String>,
) -> Option<String> {
    match (id, ownership) {
        (ManagedComponentId::App, _) => current_app_build_version(),
        (_, ComponentOwnership::Missing) => None,
        _ => cached_version,
    }
}

fn apply_local_component_probe(
    entry: &mut ComponentUpdateEntry,
    ownership: ComponentOwnership,
    local_version: Option<String>,
) {
    let local_component_available =
        ownership != ComponentOwnership::Missing || local_version.is_some();

    entry.label = entry.id.label().to_owned();
    entry.ownership = ownership;
    entry.local_version = local_version;

    if local_component_available
        && matches!(
            entry.status,
            ComponentUpdateStatus::Missing | ComponentUpdateStatus::Failed
        )
    {
        entry.status = ComponentUpdateStatus::Unknown;
        entry.progress = None;
        entry.message = "not checked".to_owned();
    } else if !local_component_available {
        entry.status = ComponentUpdateStatus::Missing;
        entry.progress = None;
        entry.message = "not installed".to_owned();
    }
}

fn check_all_components(
    snapshot: &mut ComponentUpdateSnapshot,
    proxy_url: Option<&str>,
    cache_root: &Path,
    emit: &mut impl FnMut(ComponentUpdateEvent),
) -> Result<(), String> {
    let ids = runtime_component_ids();
    check_components(snapshot, &ids, proxy_url, cache_root, emit)
}

fn check_components(
    snapshot: &mut ComponentUpdateSnapshot,
    ids: &[ManagedComponentId],
    proxy_url: Option<&str>,
    cache_root: &Path,
    emit: &mut impl FnMut(ComponentUpdateEvent),
) -> Result<(), String> {
    thread::scope(|scope| {
        let mut handles = Vec::new();
        for id in ids.iter().copied() {
            let proxy = proxy_url.map(str::to_owned);
            let cache_root = cache_root.to_path_buf();
            handles.push((id, scope.spawn(move || check_component(id, proxy.as_deref(), &cache_root))));
        }
        let mut failed = false;
        for (id, handle) in handles {
            match handle.join() {
                Ok(entry) => snapshot.ensure_entry_mut(id).clone_from(&entry),
                Err(_) => {
                    failed = true;
                    let entry = snapshot.ensure_entry_mut(id);
                    entry.status = ComponentUpdateStatus::Failed;
                    entry.progress = None;
                    entry.message = "update check worker panicked".to_owned();
                }
            }
            emit(ComponentUpdateEvent::Snapshot(snapshot.clone()));
        }
        if failed { return Err("One or more update check workers failed".to_owned()); }
        snapshot.message = "update check complete".to_owned();
        Ok(())
    })
}

fn update_all_managed(
    snapshot: &mut ComponentUpdateSnapshot,
    proxy_url: Option<&str>,
    cache_root: &Path,
    emit: &mut impl FnMut(ComponentUpdateEvent),
) -> Result<(), String> {
    check_all_components(snapshot, proxy_url, cache_root, emit)?;

    let ids = runtime_component_ids();
    let targets = component_update_targets(snapshot, &ids, false);
    update_managed_targets(snapshot, targets, proxy_url, cache_root, emit)
}

fn update_many_managed(
    snapshot: &mut ComponentUpdateSnapshot,
    ids: Vec<ManagedComponentId>,
    proxy_url: Option<&str>,
    cache_root: &Path,
    emit: &mut impl FnMut(ComponentUpdateEvent),
) -> Result<(), String> {
    let ids = deduplicate_component_ids(ids)
        .into_iter()
        .filter(|id| {
            !(app_self_update_disabled() && *id == ManagedComponentId::App)
        })
        .collect::<Vec<_>>();
    if ids.is_empty() {
        snapshot.message = "no managed components selected".to_owned();
        return Ok(());
    }

    check_components(snapshot, &ids, proxy_url, cache_root, emit)?;
    let targets = component_update_targets(snapshot, &ids, true);
    update_managed_targets(snapshot, targets, proxy_url, cache_root, emit)
}

fn component_update_targets(
    snapshot: &ComponentUpdateSnapshot,
    ids: &[ManagedComponentId],
    include_optional_missing: bool,
) -> Vec<ManagedComponentId> {
    ids.iter()
        .copied()
        .filter(|id| {
            snapshot.entry(*id).is_some_and(|entry| {
                if !include_optional_missing
                    && entry.id.is_optional()
                    && entry.ownership == ComponentOwnership::Missing
                {
                    return false;
                }

                matches!(
                    entry.status,
                    ComponentUpdateStatus::UpdateAvailable | ComponentUpdateStatus::Missing
                ) && matches!(
                    entry.ownership,
                    ComponentOwnership::ManagedPortable | ComponentOwnership::Missing
                )
            })
        })
        .collect()
}

fn update_managed_targets(
    snapshot: &mut ComponentUpdateSnapshot,
    targets: Vec<ManagedComponentId>,
    proxy_url: Option<&str>,
    cache_root: &Path,
    emit: &mut impl FnMut(ComponentUpdateEvent),
) -> Result<(), String> {
    if targets.is_empty() {
        return Ok(());
    }

    thread::scope(|scope| {
        let (progress_tx, progress_rx) = mpsc::channel();
        let mut handles = Vec::new();
        for id in targets.iter().copied() {
            let proxy = proxy_url.map(str::to_owned);
            if let Some(entry) = snapshot.entry_mut(id) {
                entry.status = ComponentUpdateStatus::Downloading;
                entry.progress = None;
                entry.message = "queued".to_owned();
            }
            let thread_tx = progress_tx.clone();
            let cache_root = cache_root.to_path_buf();
            handles.push((id, scope.spawn(move || {
                let progress_event_tx = thread_tx.clone();
                let entry = update_component_to_entry_with_progress(id, proxy.as_deref(), &cache_root, |entry| {
                    let _ = progress_event_tx.send(ParallelComponentUpdateEvent::Progress(entry));
                });
                let _ = thread_tx.send(ParallelComponentUpdateEvent::Finished(entry));
            })));
        }
        drop(progress_tx);
        emit(ComponentUpdateEvent::Snapshot(snapshot.clone()));

        let mut finished = 0usize;
        while finished < handles.len() {
            match progress_rx.recv() {
                Ok(ParallelComponentUpdateEvent::Progress(entry)) => {
                    snapshot.ensure_entry_mut(entry.id).clone_from(&entry);
                    snapshot.selected = Some(entry.id);
                    emit(ComponentUpdateEvent::Snapshot(snapshot.clone()));
                }
                Ok(ParallelComponentUpdateEvent::Finished(entry)) => {
                    snapshot.ensure_entry_mut(entry.id).clone_from(&entry);
                    snapshot.selected = Some(entry.id);
                    finished += 1;
                    emit(ComponentUpdateEvent::Snapshot(snapshot.clone()));
                }
                Err(_) => break,
            }
        }

        let mut failed = false;
        for (id, handle) in handles {
            if handle.join().is_err() {
                failed = true;
                let entry = snapshot.ensure_entry_mut(id);
                entry.status = ComponentUpdateStatus::Failed;
                entry.progress = None;
                entry.message = "component update worker panicked".to_owned();
                emit(ComponentUpdateEvent::Snapshot(snapshot.clone()));
            }
        }
        if failed { Err("One or more component update workers failed".to_owned()) } else { Ok(()) }
    })
}

fn update_component_to_entry_with_progress(
    id: ManagedComponentId,
    proxy_url: Option<&str>,
    cache_root: &Path,
    mut progress: impl FnMut(ComponentUpdateEntry),
) -> ComponentUpdateEntry {
    let (mut entry, checked_release) = check_component_with_release(id, proxy_url, cache_root, true);
    progress(entry.clone());
    if matches!(
        entry.ownership,
        ComponentOwnership::External | ComponentOwnership::Unknown
    ) {
        entry.status = ComponentUpdateStatus::Skipped;
        entry.message = "external component is not managed by v2".to_owned();
        return entry;
    }
    if !matches!(
        entry.status,
        ComponentUpdateStatus::Missing | ComponentUpdateStatus::UpdateAvailable
    ) {
        return entry;
    }
    let result = (|| {
        let remote = checked_release.ok_or("No checked release available for installation")?;
        if id == ManagedComponentId::App {
            let local = current_app_build_version();
            if !app_update_release_is_newer(local.as_deref(), &remote.tag) {
                return Err(format!(
                    "App update not started: published release {} is not verified newer than local build {}",
                    remote.tag,
                    local.as_deref().unwrap_or("unknown"),
                ));
            }
        }
        entry.latest_version = known_remote_display_version(id, &remote);
        entry.remote_metadata_known = !remote.unversioned_fallback;
        entry.latest_url = remote.url.clone();
        let asset = remote
            .asset
            .clone()
            .ok_or_else(|| format!("{} release asset not found", id.label()))?;
        entry.total_size_bytes = asset.size;
        entry.status = ComponentUpdateStatus::Downloading;
        entry.progress = Some(0);
        entry.message = "downloading".to_owned();
        progress(entry.clone());
        let workspace = ComponentUpdateWorkspace::open(cache_root, id.dir_name())?;
        let downloaded = download_asset_resumable(&workspace.path, &asset, proxy_url, |download_progress| {
            entry.status = ComponentUpdateStatus::Downloading;
            entry.progress = download_progress.percent;
            entry.total_size_bytes = download_progress.total_size_bytes;
            progress(entry.clone());
        })?;
        entry.total_size_bytes = entry.total_size_bytes.or(downloaded.size_bytes);
        match id {
            ManagedComponentId::App => {
                entry.status = ComponentUpdateStatus::Staged;
                entry.progress = Some(100);
                entry.message = "staging".to_owned();
                progress(entry.clone());
                let staged_exe = stage_app_update(&downloaded, &remote, &workspace)?;
                if let Err(error) = write_pending_app_manifest(&remote, staged_exe.clone()) {
                    if let Some(stage) = staged_exe.parent() {
                        if super::component_update_workspace::owned_stage(stage, AppUpdateTarget::CURRENT.workspace(), &portable_root_dir()) {
                            let _ = fs::remove_dir_all(stage);
                        }
                    }
                    return Err(error);
                }
                entry.status = ComponentUpdateStatus::PendingRestart;
                entry.message = APP_UPDATE_READY.to_owned();
            }
            _ => {
                entry.status = ComponentUpdateStatus::Applying;
                entry.progress = Some(0);
                entry.message = tool_apply_stage_message(&downloaded).to_owned();
                progress(entry.clone());
                let published = if id == ManagedComponentId::YtDlp {
                    if !asset.name.eq_ignore_ascii_case(YT_DLP_ASSET_NAME) {
                        return Err("Unexpected yt-dlp release asset".to_owned());
                    }
                    // Only concrete remote metadata provides an expected tag.
                    let expected_tag = (!remote.unversioned_fallback).then_some(remote.tag.as_str());
                    let candidate = super::yt_dlp_publication::StagedYtDlp::prepare(
                        &downloaded.path, cache_root, asset.checksum_sha256.as_deref(), expected_tag,
                    )?;
                    Some(candidate.publish(|| Ok(()))?)
                } else {
                    apply_tool_update(id, &downloaded, &workspace, cache_root, |apply_percent| {
                        entry.status = ComponentUpdateStatus::Applying;
                        entry.progress = apply_percent;
                        entry.message = tool_apply_stage_message(&downloaded).to_owned();
                        progress(entry.clone());
                    })?;
                    None
                };
                // Action lock still held. Reuse the already validated version
                // instead of probing the published executable again.
                let verified_version = published.as_ref().map(|published| published.version.as_str());
                if let Some(version) = verified_version {
                    entry.local_version = Some(version.to_owned());
                }
                write_installed_component_record(id, &remote, &asset, cache_root, verified_version)
                    .map_err(|error| if published.is_some() {
                        format!("yt-dlp was published and validated, but its installed record could not be saved: {error}")
                    } else { error })?;
                if published.is_none() {
                    entry.local_version = local_component_version(id, cache_root);
                }
                entry.status = ComponentUpdateStatus::Installed;
                entry.progress = Some(100);
                entry.message = "installed".to_owned();
            }
        }
        // The installed tool or pending app stage now owns the useful result.
        let _ = fs::remove_file(&downloaded.path);
        Ok::<(), String>(())
    })();
    if let Err(error) = result {
        entry.status = ComponentUpdateStatus::Failed;
        entry.progress = None;
        entry.message = error;
    }
    entry
}

fn update_one_component(
    snapshot: &mut ComponentUpdateSnapshot,
    id: ManagedComponentId,
    proxy_url: Option<&str>,
    cache_root: &Path,
    emit: &mut impl FnMut(ComponentUpdateEvent),
) -> Result<(), String> {
    if id == ManagedComponentId::App && app_self_update_disabled() {
        let entry = app_update_blocked_entry();
        snapshot.ensure_entry_mut(id).clone_from(&entry);
        snapshot.selected = Some(id);
        emit(ComponentUpdateEvent::Snapshot(snapshot.clone()));
        return Ok(());
    }

    snapshot.selected = Some(id);
    let entry = update_component_to_entry_with_progress(id, proxy_url, cache_root, |entry| {
        snapshot.ensure_entry_mut(id).clone_from(&entry);
        snapshot.selected = Some(id);
        emit(ComponentUpdateEvent::Snapshot(snapshot.clone()));
    });
    snapshot.ensure_entry_mut(id).clone_from(&entry);
    emit(ComponentUpdateEvent::Snapshot(snapshot.clone()));
    Ok(())
}

fn check_component(id: ManagedComponentId, proxy_url: Option<&str>, cache_root: &Path) -> ComponentUpdateEntry {
    check_component_with_release(id, proxy_url, cache_root, false).0
}

fn check_component_with_release(id: ManagedComponentId, proxy_url: Option<&str>, cache_root: &Path, allow_direct_asset: bool)
    -> (ComponentUpdateEntry, Option<RemoteRelease>)
{
    if id == ManagedComponentId::App && app_self_update_disabled() {
        return (app_update_blocked_entry(), None);
    }

    let mut checked_release = None;
    let mut entry = ComponentUpdateEntry::new(id);
    entry.status = ComponentUpdateStatus::Checking;
    let ffmpeg_repair = if id == ManagedComponentId::Ffmpeg {
        match super::tool_use_access::check_ffmpeg_recovery() {
            Ok(repair) => repair,
            Err(error) => {
                entry.status = ComponentUpdateStatus::Failed;
                entry.message = error;
                return (entry, None);
            }
        }
    } else { false };
    entry.ownership = component_ownership(id);
    if !ffmpeg_repair {
        entry.local_version = local_component_version(id, cache_root);
    }

    if entry.ownership == ComponentOwnership::Missing {
        entry.status = ComponentUpdateStatus::Missing;
    }

    // An explicit installation (or FFmpeg pair repair) can use the existing
    // fixed official download URL. Do not overwrite an installed executable
    // with an unknown-version asset when an update check failed.
    let allow_unversioned_install = allow_direct_asset
        && (entry.ownership == ComponentOwnership::Missing || ffmpeg_repair);
    match resolve_remote_release(id, proxy_url, allow_unversioned_install) {
        Ok(remote) if remote.unversioned_fallback => {
            // This is a manual download route, not a successful version check.
            // Never compare against an inferred tag or re-anchor installed identity.
            entry.status = if entry.ownership == ComponentOwnership::Missing {
                ComponentUpdateStatus::Missing
            } else {
                ComponentUpdateStatus::UpdateAvailable
            };
            entry.message = "Remote version unknown; explicitly requested latest asset".to_owned();
            if id == ManagedComponentId::GalleryDl {
                super::operation_diagnostics::record("dependency.gallery.release_lookup", serde_json::json!({"status": "manualFallback"}));
            }
            entry.latest_url = remote.url.clone();
            checked_release = Some(remote);
        }
        Ok(remote) => {
            let initial_release_identity = installed_release_identity(id);
            let reanchored_external_change = try_reanchor_external_component(
                id,
                entry.ownership,
                entry.local_version.as_deref(),
                &initial_release_identity,
                &remote,
                cache_root,
            )
            .unwrap_or(false);
            let release_identity = installed_release_identity(id);
            let comparison_version = component_update_comparison_version(
                id,
                entry.local_version.as_deref(),
                &release_identity,
            );
            entry.latest_version = known_remote_display_version(id, &remote);
            entry.remote_metadata_known = true;
            entry.latest_url = remote.url.clone();
            entry.total_size_bytes = remote.asset.as_ref().and_then(|asset| asset.size);
            entry.release_notes_markdown =
                release_notes_range_markdown(id, comparison_version.as_deref(), proxy_url)
                    .ok()
                    .or_else(|| {
                        Some(build_release_notes_markdown(
                            id,
                            comparison_version.as_deref(),
                            &remote,
                        ))
                    });
            if id == ManagedComponentId::App {
                match compare_app_release_versions(entry.local_version.as_deref(), &remote.tag) {
                    None => {
                        entry.status = ComponentUpdateStatus::Failed;
                        entry.message =
                            "Cannot verify App release version; update disabled".to_owned();
                    }
                    Some(Ordering::Less) if remote.asset.is_none() => {
                        entry.status = ComponentUpdateStatus::Failed;
                        entry.message =
                            "App release has no compatible Windows x64 asset".to_owned();
                    }
                    Some(Ordering::Less) => {
                        entry.status = ComponentUpdateStatus::UpdateAvailable;
                        entry.message = "update available".to_owned();
                    }
                    Some(Ordering::Equal | Ordering::Greater) => {
                        entry.status = ComponentUpdateStatus::UpToDate;
                        entry.message = "up to date".to_owned();
                    }
                }
            } else if entry.ownership == ComponentOwnership::Missing {
                entry.status = ComponentUpdateStatus::Missing;
                entry.message = "not installed".to_owned();
            } else if id == ManagedComponentId::Ffmpeg && entry.ownership == ComponentOwnership::ManagedPortable
                && entry.local_version.is_none() && remote.asset.is_some() {
                // A partially published pair or unavailable companion cannot
                // be certified as current by the main EXE's old record alone.
                entry.status = ComponentUpdateStatus::UpdateAvailable;
                entry.message = "FFmpeg pair could not be verified; repair available".to_owned();
            } else if remote_release_matches_comparison(
                comparison_version.as_deref(),
                &release_identity,
                &remote,
            ) {
                entry.status = ComponentUpdateStatus::UpToDate;
                entry.message = if reanchored_external_change {
                    "external update accepted by v2".to_owned()
                } else {
                    "up to date".to_owned()
                };
            } else if comparison_version.is_none()
                && entry.ownership == ComponentOwnership::ManagedPortable
            {
                entry.status = ComponentUpdateStatus::UpdateAvailable;
                entry.message = portable_unknown_release_identity_message(&release_identity);
            } else {
                entry.status = ComponentUpdateStatus::UpdateAvailable;
                entry.message = "update available".to_owned();
            }
            checked_release = Some(remote);
        }
        Err(error) => {
            if id == ManagedComponentId::GalleryDl {
                super::operation_diagnostics::record("dependency.gallery.release_lookup", serde_json::json!({"status": "failed"}));
            }
            // Installation remains a deliberate manual action even if release
            // metadata could not be read. An existing tool is NOT up to date.
            entry.status = if !allow_direct_asset && entry.ownership == ComponentOwnership::Missing {
                ComponentUpdateStatus::Missing
            } else {
                ComponentUpdateStatus::Failed
            };
            entry.message = error;
        }
    }

    if id == ManagedComponentId::App {
        apply_pending_app_entry(&mut entry);
    }

    (entry, checked_release)
}

// The automatic path deliberately does not use resolve_remote_release's
// direct-latest or arbitrary-asset fallback. Reuse its release structures,
// HTTP client, resumable downloader, staging and installed-record writer.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub(super) struct PassiveYtDlpRelease {
    tag: String,
    asset_id: u64,
    asset_size: u64,
    asset_updated_at: String,
    sha256: String,
}

impl PassiveYtDlpRelease {
    pub(super) fn version(&self) -> Option<super::passive_dependency_update::YtDlpVersion> {
        let version = super::passive_dependency_update::YtDlpVersion::parse(&self.tag)?;
        // The tag is also used as a URL path segment. Do not accept arbitrary
        // strings from persisted YAML. Canonical stable tags only.
        (version.canonical_tag() == self.tag && self.asset_id != 0 && self.asset_size != 0
            && !self.asset_updated_at.is_empty() && is_sha256_hex(&self.sha256))
            .then_some(version)
    }

    pub(super) fn matches_bytes(&self, sha256: &str, len: u64) -> bool {
        self.version().is_some() && self.asset_size == len && self.sha256.eq_ignore_ascii_case(sha256)
    }

    pub(super) fn tag(&self) -> &str { &self.tag }

    fn asset(&self) -> Option<ReleaseAsset> {
        self.version()?;
        Some(ReleaseAsset {
            id: Some(self.asset_id), name: YT_DLP_ASSET_NAME.to_owned(),
            url: passive_asset_url(&self.tag, YT_DLP_ASSET_NAME),
            size: Some(self.asset_size), updated_at: Some(self.asset_updated_at.clone()),
            checksum_sha256: Some(self.sha256.to_ascii_lowercase()),
        })
    }

    pub(super) fn strictly_newer_than(&self, old: &Self) -> bool {
        let Some(local) = old.version() else { return false; };
        self.version().is_some() && super::passive_dependency_update::is_strict_stable_upgrade(
            super::passive_dependency_update::VersionReport::Stable(local),
            super::passive_dependency_update::STABLE_REPOSITORY, &self.tag,
            YT_DLP_ASSET_NAME, Some(&self.sha256),
        )
    }
}

#[derive(Debug)]
pub(super) struct PassiveReleaseFailure {
    pub(super) retry_not_before_unix: Option<u64>,
}

impl PassiveReleaseFailure {
    fn invalid() -> Self { Self { retry_not_before_unix: None } }
}

fn passive_asset_url(tag: &str, name: &str) -> String {
    format!("https://github.com/yt-dlp/yt-dlp/releases/download/{tag}/{name}")
}

/// No untrusted error strings reach the passive status/log. Proxy credentials
/// may occur in the HTTP client's error text. Honor numeric Retry-After and
/// GitHub's exhausted-rate-limit reset; otherwise the caller applies its floor.
fn passive_response_bytes(
    url: &str, proxy_url: Option<&str>, limit: usize,
) -> Result<Vec<u8>, PassiveReleaseFailure> {
    let mut options = ClientOptions::new(USER_AGENT);
    options.proxy_url = proxy_url;
    let client = async_http::build_client(options).map_err(|_| PassiveReleaseFailure::invalid())?;
    async_http::block_on(async {
        let mut response = async_http::send_get(&client, url, []).await
            .map_err(|_| PassiveReleaseFailure::invalid())?;
        let status = response.status();
        if !status.is_success() {
            let header = |name: &str| response.headers().get(name)
                .and_then(|value| value.to_str().ok()).and_then(|value| value.parse::<u64>().ok());
            let retry = header("retry-after").map(|seconds| now_unix().saturating_add(seconds));
            let reset = if matches!(status.as_u16(), 403 | 429) && header("x-ratelimit-remaining") == Some(0) {
                header("x-ratelimit-reset")
            } else { None };
            return Err(PassiveReleaseFailure { retry_not_before_unix: retry.max(reset) });
        }
        let mut bytes = Vec::new();
        while let Some(chunk) = response.chunk().await.map_err(|_| PassiveReleaseFailure::invalid())? {
            if bytes.len().saturating_add(chunk.len()) > limit { return Err(PassiveReleaseFailure::invalid()); }
            bytes.extend_from_slice(&chunk);
        }
        Ok(bytes)
    })
}

fn strict_yt_dlp_checksum(text: &str) -> Option<String> {
    let mut found: Option<String> = None;
    for line in text.lines() {
        let mut words = line.split_whitespace();
        let (Some(hash), Some(name)) = (words.next(), words.next()) else { continue; };
        if name.trim_start_matches('*') != YT_DLP_ASSET_NAME { continue; }
        if words.next().is_some() || !is_sha256_hex(hash) { return None; }
        let hash = hash.to_ascii_lowercase();
        if found.as_ref().is_some_and(|previous| previous != &hash) { return None; }
        found = Some(hash);
    }
    found
}

fn exact_passive_asset<'a>(release: &'a GithubRelease, name: &str) -> Option<&'a GithubReleaseAsset> {
    let mut matches = release.assets.iter().filter(|asset| asset.name == name);
    let asset = matches.next()?;
    if matches.next().is_some() || asset.browser_download_url != passive_asset_url(&release.tag_name, name) {
        return None;
    }
    Some(asset)
}

/// `tag` is either None (official latest) or a locally observed numeric stable
/// version to authenticate against that exact historical release. Never use
/// an update URL, repository or checksum supplied by yt-dlp info JSON.
pub(super) fn fetch_passive_yt_dlp_release(
    tag: Option<super::passive_dependency_update::YtDlpVersion>, proxy_url: Option<&str>,
) -> Result<PassiveYtDlpRelease, PassiveReleaseFailure> {
    let endpoint = tag.map_or_else(|| "latest".to_owned(), |version| format!("tags/{}", version.canonical_tag()));
    let url = format!("https://api.github.com/repos/yt-dlp/yt-dlp/releases/{endpoint}");
    let bytes = passive_response_bytes(&url, proxy_url, 2 * 1024 * 1024)?;
    let release: GithubRelease = serde_json::from_slice(&bytes).map_err(|_| PassiveReleaseFailure::invalid())?;
    let version = super::passive_dependency_update::YtDlpVersion::parse(&release.tag_name)
        .ok_or_else(PassiveReleaseFailure::invalid)?;
    if release.draft != Some(false) || release.prerelease != Some(false)
        || version.canonical_tag() != release.tag_name || tag.is_some_and(|expected| expected != version)
    { return Err(PassiveReleaseFailure::invalid()); }
    let asset = exact_passive_asset(&release, YT_DLP_ASSET_NAME).ok_or_else(PassiveReleaseFailure::invalid)?;
    // Prefer GitHub's exact asset digest (one request for modern releases).
    // A missing digest alone may use the official named checksum manifest.
    // Malformed digests do not fall back to weaker guesses.
    let sha256 = match asset.digest.as_deref() {
        Some(digest) => digest.strip_prefix("sha256:").filter(|hash| is_sha256_hex(hash))
            .map(str::to_ascii_lowercase).ok_or_else(PassiveReleaseFailure::invalid)?,
        None => {
            let sums = exact_passive_asset(&release, "SHA2-256SUMS").ok_or_else(PassiveReleaseFailure::invalid)?;
            let bytes = passive_response_bytes(&sums.browser_download_url, proxy_url, 1024 * 1024)?;
            let text = std::str::from_utf8(&bytes).map_err(|_| PassiveReleaseFailure::invalid())?;
            strict_yt_dlp_checksum(text).ok_or_else(PassiveReleaseFailure::invalid)?
        }
    };
    let result = PassiveYtDlpRelease {
        tag: release.tag_name.clone(),
        asset_id: asset.id.ok_or_else(PassiveReleaseFailure::invalid)?,
        asset_size: asset.size.ok_or_else(PassiveReleaseFailure::invalid)?,
        asset_updated_at: asset.updated_at.clone().ok_or_else(PassiveReleaseFailure::invalid)?,
        sha256,
    };
    result.version().ok_or_else(PassiveReleaseFailure::invalid)?;
    Ok(result)
}

pub(super) struct PassivePublicationResult {
    pub(super) version: String,
    pub(super) installed_record_saved: bool,
}

#[derive(Debug)]
pub(super) enum PassiveInstallFailure {
    /// Only a verified candidate blocked at the final publication boundary.
    PublicationBusy(String),
    /// A verified candidate blocked by cooperating resource admission.
    ResourceBusy(String),
    /// A publication-only attempt may not start a new transfer.
    CachedAssetUnavailable,
    BeforeCommit(String),
    AfterCommit(String),
}
impl From<String> for PassiveInstallFailure {
    fn from(message: String) -> Self { Self::BeforeCommit(message) }
}
impl From<&str> for PassiveInstallFailure {
    fn from(message: &str) -> Self { Self::BeforeCommit(message.to_owned()) }
}
impl From<super::yt_dlp_publication::PublicationFailure> for PassiveInstallFailure {
    fn from(error: super::yt_dlp_publication::PublicationFailure) -> Self {
        use super::yt_dlp_publication::PublicationFailure;
        match error {
            PublicationFailure::Busy(message) => Self::PublicationBusy(message),
            PublicationFailure::ResourceBusy(message) => Self::ResourceBusy(message),
            PublicationFailure::BeforeCommit(message) => Self::BeforeCommit(message),
            PublicationFailure::AfterCommit(message) => Self::AfterCommit(message),
        }
    }
}

/// Caller holds the existing component action lock, and has authenticated
/// the old EXE and reserved the passive attempt in the live YAML. The final
/// callback rechecks current identity/config under the publication writer.
/// No alternate installer and no automatic fallback to an unverified asset.
pub(super) fn install_passive_yt_dlp_release<T>(
    old: &PassiveYtDlpRelease,
    remote: &PassiveYtDlpRelease,
    proxy_url: Option<&str>,
    cache_root: &Path,
    allow_download: bool,
    still_allowed: impl Fn() -> bool,
    before_publish: impl FnOnce() -> Result<T, String>,
) -> Result<PassivePublicationResult, PassiveInstallFailure> {
    if !remote.strictly_newer_than(old) || !still_allowed() {
        return Err("Passive yt-dlp update no longer authorized".into());
    }
    let asset = remote.asset().ok_or("Invalid passive yt-dlp asset identity")?;
    // Prepare the configured cache before acquiring its shared reader; custom
    // cache initialization can require the registry's exclusive gate.
    super::runtime_paths::prepare_effective_cache_root(cache_root)
        .map_err(|_| "Could not prepare passive update cache".to_owned())?;
    let cache_access = super::app_instance_registry::lock_background_cache_access()
        .map_err(|_| "Could not acquire passive update cache access".to_owned())?;
    if !still_allowed() { return Err("Passive yt-dlp update cancelled".into()); }
    let workspace = ComponentUpdateWorkspace::open(cache_root, ManagedComponentId::YtDlp.dir_name())?;
    // A previous verified transfer may have finished while a normal task
    // reacquired the live EXE. Reuse only this exact authenticated asset;
    // the workspace name alone is not proof of identity.
    let cached = workspace.path.join("asset");
    let downloaded = if let Some(size) = fs::metadata(&cached).ok().filter(|m| m.is_file()).map(|m| m.len())
        .filter(|size| sha256_hex_file(&cached).ok().is_some_and(|hash| remote.matches_bytes(&hash, *size)))
    {
        DownloadedAsset { path: cached, file_name: asset.name.clone(), size_bytes: Some(size) }
    } else if allow_download {
        download_asset_resumable_with_admission(&workspace.path, &asset, proxy_url, |_| {}, &still_allowed)?
    } else {
        // A persisted ready marker is only a hint. Cleanup, interrupted I/O,
        // or a changed cache root may have removed the asset. Keep the network
        // attempt floor rather than downloading again through this route.
        return Err(PassiveInstallFailure::CachedAssetUnavailable);
    };
    if !still_allowed() { return Err("Passive yt-dlp update cancelled".into()); }
    let candidate = super::yt_dlp_publication::StagedYtDlp::prepare_under_cache_access(
        &downloaded.path, cache_root, asset.checksum_sha256.as_deref(), Some(remote.tag()), &cache_access, Some(&still_allowed),
    )?;
    let published = candidate.publish_classified(before_publish)?;
    let release = RemoteRelease {
        tag: remote.tag.clone(), unversioned_fallback: false, name: None,
        url: Some(format!("https://github.com/yt-dlp/yt-dlp/releases/tag/{}", remote.tag)),
        notes_markdown: None, asset: Some(asset.clone()),
    };
    // Do not probe the newly published executable again. A record write
    // failure after commit is distinct from an installation failure.
    let installed_record_saved = write_installed_component_record(
        ManagedComponentId::YtDlp, &release, &asset, cache_root, Some(&published.version),
    ).is_ok();
    if installed_record_saved {
        // Only update factual yt-dlp history. Do not imply a fresh About
        // check for every component, or replace newer unrelated preferences.
        let _ = super::config::try_merge_passive_component_history(|value| {
            let mut history: ComponentUpdateSnapshot = match value {
                Some(value) => serde_yaml::from_value(value.clone()).ok()?,
                None => ComponentUpdateSnapshot::default(),
            };
            let entry = history.ensure_entry_mut(ManagedComponentId::YtDlp);
            entry.ownership = ComponentOwnership::ManagedPortable;
            entry.local_version = Some(published.version.clone());
            entry.latest_version = Some(remote.tag.clone());
            entry.remote_metadata_known = true;
            entry.status = ComponentUpdateStatus::Installed;
            entry.latest_url = None;
            entry.release_notes_markdown = None;
            entry.progress = None;
            entry.total_size_bytes = None;
            entry.message.clear();
            serde_yaml::to_value(history).ok()
        });
    }
    let _ = fs::remove_file(&downloaded.path);
    Ok(PassivePublicationResult { version: published.version, installed_record_saved })
}

fn resolve_remote_release(
    id: ManagedComponentId,
    proxy_url: Option<&str>,
    allow_direct_asset: bool,
) -> Result<RemoteRelease, String> {
    let release = match id {
        ManagedComponentId::App => {
            github_latest_release(id, APP_OWNER, APP_REPO, proxy_url, select_app_asset)
        }
        ManagedComponentId::YtDlp => {
            github_latest_release(id, "yt-dlp", "yt-dlp", proxy_url, |asset| {
                asset.name.eq_ignore_ascii_case(YT_DLP_ASSET_NAME)
            })
        }
        ManagedComponentId::GalleryDl => {
            codeberg_latest_release(id, "mikf", "gallery-dl", proxy_url, |asset| {
                asset.name.eq_ignore_ascii_case(GALLERY_DL_ASSET_NAME)
            })
        }
        ManagedComponentId::Ffmpeg => {
            github_latest_release_required_asset(id, "BtbN", "FFmpeg-Builds", proxy_url, |asset| {
                asset.name.eq_ignore_ascii_case(FFMPEG_ASSET_NAME)
            })
        }
        ManagedComponentId::Deno => {
            github_latest_release(id, "denoland", "deno", proxy_url, |asset| {
                asset.name.eq_ignore_ascii_case(DENO_ASSET_NAME)
            })
        }
        ManagedComponentId::Aria2c => {
            github_latest_release(id, "aria2", "aria2", proxy_url, |asset| {
                let name = asset.name.to_ascii_lowercase();
                name.contains("win-64bit") && name.ends_with(".zip")
            })
        }
    };
    if allow_direct_asset {
        release.or_else(|error| direct_latest_asset_release(id).ok_or(error))
    } else {
        release
    }
}

fn direct_latest_asset_release(id: ManagedComponentId) -> Option<RemoteRelease> {
    let provider = component_update_provider(id);
    let release_url = provider.direct_release_url?;
    let asset_name = provider.asset_name?;
    let asset_url = provider.direct_asset_url?;
    Some(RemoteRelease {
        tag: "latest".to_owned(),
        unversioned_fallback: true,
        name: Some(format!("{} latest", id.label())),
        url: Some(release_url.to_owned()),
        notes_markdown: None,
        asset: Some(ReleaseAsset {
            id: None,
            name: asset_name.to_owned(),
            url: asset_url.to_owned(),
            size: None,
            updated_at: None,
            checksum_sha256: None,
        }),
    })
}

fn known_remote_display_version(id: ManagedComponentId, remote: &RemoteRelease) -> Option<String> {
    if remote.unversioned_fallback { return None; }
    let version = remote_release_display_version(id, remote);
    (!version.trim().is_empty() && version != "-").then_some(version)
}

fn remote_release_display_version(id: ManagedComponentId, remote: &RemoteRelease) -> String {
    if id == ManagedComponentId::Ffmpeg && normalize_version(&remote.tag) == "latest" {
        return ffmpeg_daily_build_display_version(remote);
    }

    remote.tag.clone()
}

fn ffmpeg_daily_build_display_version(remote: &RemoteRelease) -> String {
    remote
        .asset
        .as_ref()
        .and_then(|asset| asset.updated_at.as_deref())
        .and_then(format_iso8601_date_prefix_as_display_version)
        .unwrap_or_else(|| "-".to_owned())
}

fn ffmpeg_build_date_display_version(local_version: Option<&str>) -> Option<String> {
    let value = local_version?.trim();
    let date = value
        .rsplit('-')
        .next()
        .filter(|part| part.len() == 8 && part.chars().all(|ch| ch.is_ascii_digit()))?;
    Some(format!("{}.{}.{}", &date[0..4], &date[4..6], &date[6..8]))
}

fn local_component_display_version(
    id: ManagedComponentId,
    local_version: Option<&str>,
) -> Option<String> {
    match id {
        ManagedComponentId::Ffmpeg => ffmpeg_build_date_display_version(local_version),
        _ => local_version.map(str::to_owned),
    }
}

fn format_iso8601_date_prefix_as_display_version(value: &str) -> Option<String> {
    let date = value.get(..10)?;
    let mut chars = date.chars();
    let year: String = chars.by_ref().take(4).collect();
    if year.len() != 4 || !year.chars().all(|ch| ch.is_ascii_digit()) {
        return None;
    }
    if !matches!(chars.next(), Some('-')) {
        return None;
    }
    let month: String = chars.by_ref().take(2).collect();
    if month.len() != 2 || !month.chars().all(|ch| ch.is_ascii_digit()) {
        return None;
    }
    if !matches!(chars.next(), Some('-')) {
        return None;
    }
    let day: String = chars.take(2).collect();
    if day.len() != 2 || !day.chars().all(|ch| ch.is_ascii_digit()) {
        return None;
    }

    Some(format!("{year}.{month}.{day}"))
}

fn github_latest_release(
    id: ManagedComponentId,
    owner: &str,
    repo: &str,
    proxy_url: Option<&str>,
    select_asset: impl Fn(&GithubReleaseAsset) -> bool,
) -> Result<RemoteRelease, String> {
    let url = format!("https://api.github.com/repos/{owner}/{repo}/releases/latest");
    latest_release_from_api(id, &url, proxy_url, select_asset)
}

fn codeberg_latest_release(
    id: ManagedComponentId,
    owner: &str,
    repo: &str,
    proxy_url: Option<&str>,
    select_asset: impl Fn(&GithubReleaseAsset) -> bool,
) -> Result<RemoteRelease, String> {
    let url = format!("https://codeberg.org/api/v1/repos/{owner}/{repo}/releases/latest");
    latest_release_from_api(id, &url, proxy_url, select_asset)
}

fn latest_release_from_api(
    id: ManagedComponentId,
    url: &str,
    proxy_url: Option<&str>,
    select_asset: impl Fn(&GithubReleaseAsset) -> bool,
) -> Result<RemoteRelease, String> {
    let release: GithubRelease = request_json(&url, proxy_url)?;
    if release.tag_name.trim().is_empty() { return Err("Remote release has no version tag".into()); }
    let asset = release
        .assets
        .iter()
        .find(|asset| select_asset(asset))
        .map(|asset| release_asset_from_api(id, &release.assets, asset, proxy_url));
    if id != ManagedComponentId::App && asset.is_none() {
        // Only the already supported fixed direct-asset fallback may handle
        // missing release metadata; never install a different OS/architecture.
        return Err(format!("No compatible release asset found for {}", id.label()));
    }
    if id == ManagedComponentId::GalleryDl {
        // This is an observation for passive-update development and support,
        // NOT proof that a candidate or the installed EXE is authenticated.
        // Never expose raw release asset URLs, digests, cookies or proxy data.
        if let Some(asset) = &asset {
            let expected_url = format!("https://codeberg.org/mikf/gallery-dl/releases/download/{}/{}",
                release.tag_name, GALLERY_DL_ASSET_NAME);
            let exact_count = release.assets.iter().filter(|item| item.name == GALLERY_DL_ASSET_NAME).count();
            let numeric_tag = gallery_stable_version(&release.tag_name).is_some();
            super::operation_diagnostics::record("dependency.gallery.release_metadata", serde_json::json!({
                "stableNumericTag": numeric_tag,
                "explicitStableRelease": release.draft == Some(false) && release.prerelease == Some(false),
                "exactAsset": exact_count == 1 && asset.name == GALLERY_DL_ASSET_NAME && asset.url == expected_url,
                "hasAssetId": asset.id.is_some_and(|id| id != 0),
                "hasAssetSize": asset.size.is_some_and(|size| size != 0),
                "hasAssetUpdateTime": asset.updated_at.as_ref().is_some_and(|time| !time.is_empty()),
                "hasResolvedSha256": asset.checksum_sha256.as_deref().is_some_and(is_sha256_hex),
                "hasApiSha256": release.assets.iter().any(|item| item.name == GALLERY_DL_ASSET_NAME && item.digest.as_deref().and_then(|digest| digest.strip_prefix("sha256:")).is_some_and(is_sha256_hex)),
            }));
        }
    }
    Ok(RemoteRelease {
        tag: release.tag_name,
        unversioned_fallback: false,
        name: release.name,
        url: release.html_url,
        notes_markdown: release.body,
        asset,
    })
}

fn github_latest_release_required_asset(
    id: ManagedComponentId,
    owner: &str,
    repo: &str,
    proxy_url: Option<&str>,
    select_asset: impl Fn(&GithubReleaseAsset) -> bool,
) -> Result<RemoteRelease, String> {
    let url = format!("https://api.github.com/repos/{owner}/{repo}/releases/latest");
    let release: GithubRelease = request_json(&url, proxy_url)?;
    if release.tag_name.trim().is_empty() { return Err("Remote release has no version tag".into()); }
    let asset = release
        .assets
        .iter()
        .find(|asset| select_asset(asset))
        .map(|asset| release_asset_from_api(id, &release.assets, asset, proxy_url))
        .ok_or_else(|| format!("release asset not found for {owner}/{repo}"))?;

    Ok(RemoteRelease {
        tag: release.tag_name,
        unversioned_fallback: false,
        name: release.name,
        url: release.html_url,
        notes_markdown: release.body,
        asset: Some(asset),
    })
}

fn release_asset_from_api(
    id: ManagedComponentId,
    release_assets: &[GithubReleaseAsset],
    asset: &GithubReleaseAsset,
    proxy_url: Option<&str>,
) -> ReleaseAsset {
    ReleaseAsset {
        id: asset.id,
        name: asset.name.clone(),
        url: asset.browser_download_url.clone(),
        size: asset.size,
        updated_at: asset.updated_at.clone(),
        checksum_sha256: component_release_asset_checksum_sha256(
            id,
            release_assets,
            asset,
            proxy_url,
        ),
    }
}

fn component_release_asset_checksum_sha256(
    id: ManagedComponentId,
    release_assets: &[GithubReleaseAsset],
    asset: &GithubReleaseAsset,
    proxy_url: Option<&str>,
) -> Option<String> {
    // A published SHA-256 applies to the exact selected asset, including App
    // and Aria2. Preserve malformed advertised SHA-256 so the transfer rejects
    // it, rather than silently treating it as an unchecked legacy download.
    if let Some(digest) = asset.digest.as_deref().and_then(|value| value.strip_prefix("sha256:")) {
        return Some(digest.to_ascii_lowercase());
    }
    let provider = component_update_provider(id);
    match provider.kind {
        ComponentUpdateProviderKind::YtDlpNativeLikeRelease
        | ComponentUpdateProviderKind::GalleryDlCodebergRelease
        | ComponentUpdateProviderKind::FfmpegAutoBuildRelease
        | ComponentUpdateProviderKind::DenoGithubRelease => {}
        _ => return None,
    }

    for checksum_asset in checksum_assets_for_main_asset(release_assets, &asset.name) {
        let Ok(text) = request_text(&checksum_asset.browser_download_url, proxy_url) else {
            continue;
        };
        let exact_sidecar = is_exact_checksum_sidecar(&checksum_asset.name, &asset.name);
        if let Some(hash) = parse_sha256_checksum_for_asset(&text, &asset.name, exact_sidecar) {
            return Some(hash);
        }
    }

    for url in checksum_sidecar_urls(&asset.browser_download_url) {
        let Ok(text) = request_text(&url, proxy_url) else {
            continue;
        };
        if let Some(hash) = parse_sha256_checksum_for_asset(&text, &asset.name, true) {
            return Some(hash);
        }
    }

    None
}

fn checksum_assets_for_main_asset<'a>(
    release_assets: &'a [GithubReleaseAsset],
    main_asset_name: &str,
) -> Vec<&'a GithubReleaseAsset> {
    let mut candidates = Vec::new();
    let main = main_asset_name.to_ascii_lowercase();
    for asset in release_assets {
        let name = asset.name.to_ascii_lowercase();
        if name == "sha2-256sums" || name == "checksums.sha256" || name.contains("checksum") {
            candidates.push(asset);
            continue;
        }
        if name.starts_with(&main) && name.contains("sha256") {
            candidates.push(asset);
        }
    }
    candidates
}

fn checksum_sidecar_urls(asset_url: &str) -> Vec<String> {
    [".sha256sum", ".sha256", ".sha256sums"]
        .into_iter()
        .map(|suffix| format!("{asset_url}{suffix}"))
        .collect()
}

fn is_exact_checksum_sidecar(name: &str, asset_name: &str) -> bool {
    let name = name.to_ascii_lowercase();
    let asset = asset_name.to_ascii_lowercase();
    [".sha256sum", ".sha256", ".sha256sums"].iter().any(|suffix| name == format!("{asset}{suffix}"))
}

fn parse_sha256_checksum_for_asset(text: &str, asset_name: &str, allow_bare_hash: bool) -> Option<String> {
    let wanted_name = asset_name.to_ascii_lowercase();
    let mut named = None;
    let mut bare = None;
    let mut lines = 0usize;
    for line in text.lines().map(str::trim).filter(|line| !line.is_empty() && !line.starts_with('#')) {
        lines += 1;
        if is_sha256_hex(line) {
            bare = Some(line.to_ascii_lowercase());
            continue;
        }
        let mut tokens = line.split_whitespace();
        let first = tokens.next()?;
        let (hash, filename) = if is_sha256_hex(first) {
            (first, line[first.len()..].trim().trim_start_matches('*'))
        } else if let Some(rest) = line.strip_prefix("SHA256 (") {
            let (name, hash) = rest.rsplit_once(") = ")?;
            (hash.trim(), name)
        } else { continue; };
        let normalized = filename.replace('\\', "/").to_ascii_lowercase();
        if normalized == wanted_name || normalized.ends_with(&format!("/{wanted_name}")) {
            if !is_sha256_hex(hash) || named.is_some() { return None; }
            named = Some(hash.to_ascii_lowercase());
        }
    }
    named.or_else(|| if allow_bare_hash && lines == 1 { bare } else { None })
}

fn is_sha256_hex(value: &str) -> bool {
    value.len() == 64 && value.bytes().all(|byte| byte.is_ascii_hexdigit())
}

fn select_app_asset(asset: &GithubReleaseAsset) -> bool {
    asset.name.eq_ignore_ascii_case(AppUpdateTarget::CURRENT.asset())
}

fn github_repo_for(id: ManagedComponentId) -> Option<(&'static str, &'static str)> {
    let provider = component_update_provider(id);
    Some((provider.owner, provider.repo))
}

fn release_notes_range_markdown(
    id: ManagedComponentId,
    local: Option<&str>,
    proxy_url: Option<&str>,
) -> Result<String, String> {
    let Some((owner, repo)) = github_repo_for(id) else {
        return Err("component has no release notes source".to_owned());
    };
    let url = format!("https://api.github.com/repos/{owner}/{repo}/releases?per_page=30");
    let releases: Vec<GithubRelease> = request_json(&url, proxy_url)?;
    let local_norm = local
        .map(normalize_version)
        .filter(|value| !value.is_empty());
    let mut selected = Vec::new();
    for release in releases {
        if release.draft.unwrap_or(false) || release.prerelease.unwrap_or(false) {
            continue;
        }
        if local_norm
            .as_ref()
            .is_some_and(|local| normalize_version(&release.tag_name) == *local)
        {
            break;
        }
        selected.push(release);
        if local_norm.is_none() || selected.len() >= 12 {
            break;
        }
    }
    if selected.is_empty() {
        return Err("no release notes in range".to_owned());
    }
    let mut markdown = String::new();
    for release in selected {
        if !markdown.trim().is_empty() {
            markdown.push_str("\n\n---\n\n");
        }
        let title = release
            .name
            .as_deref()
            .filter(|name| !name.trim().is_empty())
            .unwrap_or(release.tag_name.as_str());
        markdown.push_str("## ");
        markdown.push_str(title);
        markdown.push_str("\n\n");
        markdown.push_str(
            release
                .body
                .as_deref()
                .filter(|body| !body.trim().is_empty())
                .unwrap_or("No release notes."),
        );
    }
    Ok(markdown)
}

fn build_release_notes_markdown(
    _id: ManagedComponentId,
    _local: Option<&str>,
    remote: &RemoteRelease,
) -> String {
    let title = remote
        .name
        .as_deref()
        .filter(|name| !name.trim().is_empty())
        .unwrap_or(remote.tag.as_str());
    let body = remote
        .notes_markdown
        .as_deref()
        .filter(|body| !body.trim().is_empty())
        .unwrap_or("No release notes.");
    format!("## {title}\n\n{body}")
}

fn component_update_comparison_version(
    id: ManagedComponentId,
    local_version: Option<&str>,
    release_identity: &InstalledReleaseIdentity,
) -> Option<String> {
    if id == ManagedComponentId::App {
        return local_version.map(str::to_owned);
    }
    match release_identity {
        InstalledReleaseIdentity::Verified { tag, .. } => Some(tag.clone()),
        InstalledReleaseIdentity::NotRecorded | InstalledReleaseIdentity::FingerprintChanged => {
            component_release_tag_can_be_inferred_from_local_version(id)
                .then(|| local_version.map(str::to_owned))
                .flatten()
        }
    }
}

/// App self-update is only offered when the published, date-tagged release is
/// strictly newer than the build date embedded in the currently running EXE.
/// `None` means the versions cannot be compared safely: do not download.
fn compare_app_release_versions(local: Option<&str>, remote: &str) -> Option<Ordering> {
    fn date_parts(raw: &str) -> Option<(u32, u32, u32)> {
        let normalized = normalize_version(raw);
        let mut parts = normalized.split('.');
        let year = parts.next()?;
        let month = parts.next()?;
        let day = parts.next()?;
        if parts.next().is_some()
            || year.len() != 4
            || month.len() != 2
            || day.len() != 2
            || !year.bytes().all(|value| value.is_ascii_digit())
            || !month.bytes().all(|value| value.is_ascii_digit())
            || !day.bytes().all(|value| value.is_ascii_digit())
        {
            return None;
        }
        let date = (
            year.parse::<u32>().ok()?,
            month.parse::<u32>().ok()?,
            day.parse::<u32>().ok()?,
        );
        (date.0 >= 2000 && (1..=12).contains(&date.1) && (1..=31).contains(&date.2)).then_some(date)
    }
    Some(date_parts(local?)?.cmp(&date_parts(remote)?))
}

fn app_update_release_is_newer(local: Option<&str>, remote: &str) -> bool {
    compare_app_release_versions(local, remote) == Some(Ordering::Less)
}

fn remote_release_matches_comparison(
    comparison_version: Option<&str>,
    release_identity: &InstalledReleaseIdentity,
    remote: &RemoteRelease,
) -> bool {
    if !versions_equal(comparison_version, Some(remote.tag.as_str())) {
        return false;
    }

    let InstalledReleaseIdentity::Verified {
        asset_id,
        asset_name,
        asset_size,
        asset_updated_at,
        ..
    } = release_identity
    else {
        return true;
    };

    let Some(remote_asset) = remote.asset.as_ref() else {
        return true;
    };

    remote_asset.name == *asset_name
        && optional_identity_value_matches(*asset_id, remote_asset.id)
        && optional_identity_value_matches(*asset_size, remote_asset.size)
        && optional_identity_value_matches(
            asset_updated_at.as_deref(),
            remote_asset.updated_at.as_deref(),
        )
}

fn try_reanchor_external_component(
    id: ManagedComponentId,
    ownership: ComponentOwnership,
    local_version: Option<&str>,
    release_identity: &InstalledReleaseIdentity,
    remote: &RemoteRelease,
    cache_root: &Path,
) -> Result<bool, String> {
    if id == ManagedComponentId::App
        || ownership != ComponentOwnership::ManagedPortable
        || !release_identity_needs_reanchor(release_identity)
        || !remote_release_matches_local_probe(id, local_version, remote)
    {
        return Ok(false);
    }

    let Some(asset) = remote.asset.as_ref() else {
        return Ok(false);
    };
    if !release_asset_has_complete_resume_identity(asset) {
        return Ok(false);
    }
    write_installed_component_record(id, remote, asset, cache_root, None)?;
    Ok(true)
}

fn release_identity_needs_reanchor(identity: &InstalledReleaseIdentity) -> bool {
    matches!(
        identity,
        InstalledReleaseIdentity::NotRecorded | InstalledReleaseIdentity::FingerprintChanged
    )
}

fn remote_release_matches_local_probe(
    id: ManagedComponentId,
    local_version: Option<&str>,
    remote: &RemoteRelease,
) -> bool {
    if versions_equal(local_version, Some(remote.tag.as_str())) {
        return true;
    }

    let remote_display = remote_release_display_version(id, remote);
    if remote_display != "-" && versions_equal(local_version, Some(remote_display.as_str())) {
        return true;
    }

    let Some(local_display) = local_component_display_version(id, local_version) else {
        return false;
    };
    remote_display != "-" && versions_equal(Some(&local_display), Some(remote_display.as_str()))
}

fn optional_identity_value_matches<T: PartialEq>(installed: Option<T>, remote: Option<T>) -> bool {
    match (installed, remote) {
        (Some(installed), Some(remote)) => installed == remote,
        (None, Some(_)) => false,
        _ => true,
    }
}

fn component_release_tag_can_be_inferred_from_local_version(id: ManagedComponentId) -> bool {
    matches!(
        id,
        ManagedComponentId::App
            | ManagedComponentId::YtDlp
            | ManagedComponentId::GalleryDl
            | ManagedComponentId::Deno
            | ManagedComponentId::Aria2c
    )
}

fn portable_unknown_release_identity_message(identity: &InstalledReleaseIdentity) -> String {
    match identity {
        InstalledReleaseIdentity::FingerprintChanged => {
            "local file differs from the v2 installed release; update to re-anchor".to_owned()
        }
        InstalledReleaseIdentity::NotRecorded => {
            "release identity is not recorded; update to anchor this portable tool".to_owned()
        }
        InstalledReleaseIdentity::Verified { .. } => "update available".to_owned(),
    }
}

fn installed_release_identity(id: ManagedComponentId) -> InstalledReleaseIdentity {
    if component_ownership(id) != ComponentOwnership::ManagedPortable {
        return InstalledReleaseIdentity::NotRecorded;
    }
    let Some(record) = installed_component_record(id) else {
        return InstalledReleaseIdentity::NotRecorded;
    };
    let Some(path) = managed_component_executable_path(id) else {
        return InstalledReleaseIdentity::NotRecorded;
    };
    if installed_record_matches_current_file(&record, &path) {
        InstalledReleaseIdentity::Verified {
            tag: record.release_tag,
            asset_id: record.asset_id,
            asset_name: record.asset_name,
            asset_size: record.asset_size,
            asset_updated_at: record.asset_updated_at,
        }
    } else {
        InstalledReleaseIdentity::FingerprintChanged
    }
}

fn installed_component_record(id: ManagedComponentId) -> Option<InstalledComponentRecord> {
    read_installed_component_manifest().ok()?
        .entries
        .into_iter()
        .find(|entry| entry.id == id)
}

fn read_installed_component_manifest() -> Result<InstalledComponentManifest, String> {
    if let Some(manifest) = read_update_yaml(&installed_component_manifest_path())? {
        return Ok(manifest);
    }
    Ok(read_update_yaml(&manifest_cache_dir().join("installed.yaml"))?.unwrap_or_default())
}

fn save_installed_component_manifest(manifest: &InstalledComponentManifest) -> Result<(), String> {
    write_update_yaml(&installed_component_manifest_path(), manifest)
}

fn write_installed_component_record(
    id: ManagedComponentId,
    remote: &RemoteRelease,
    asset: &ReleaseAsset,
    cache_root: &Path,
    verified_version: Option<&str>,
) -> Result<(), String> {
    let _manifest_guard = installed_component_manifest_lock()
        .lock()
        .map_err(|_| "installed component manifest lock was poisoned".to_owned())?;
    let Some((owner, repo)) = github_repo_for(id) else {
        return Err(format!("{} has no GitHub release source", id.label()));
    };
    let path = managed_component_executable_path(id)
        .ok_or_else(|| format!("{} is not a managed portable tool", id.label()))?;
    let fingerprint = file_fingerprint(&path)?;
    let record = InstalledComponentRecord {
        id,
        repo_owner: owner.to_owned(),
        repo_name: repo.to_owned(),
        release_tag: match verified_version {
            Some(version) if id == ManagedComponentId::YtDlp && asset.url == YT_DLP_DIRECT_ASSET_URL => version.to_owned(),
            Some(_) => remote.tag.clone(),
            None => installed_component_record_release_tag(id, remote, cache_root),
        },
        release_url: remote.url.clone(),
        asset_id: asset.id,
        asset_name: asset.name.clone(),
        asset_url: asset.url.clone(),
        asset_size: asset.size,
        asset_updated_at: asset.updated_at.clone(),
        executable_path: path,
        executable_size: fingerprint.size,
        executable_modified_unix: fingerprint.modified_unix,
        executable_hash_fnv1a64: fingerprint.hash_fnv1a64,
        reported_version: verified_version.map(str::to_owned)
            .or_else(|| local_component_version(id, cache_root)),
        installed_at_unix: now_unix(),
    };

    let mut manifest = read_installed_component_manifest()?;
    manifest.entries.retain(|entry| entry.id != id);
    manifest.entries.push(record);
    save_installed_component_manifest(&manifest)
}

fn installed_component_manifest_lock() -> &'static Mutex<()> {
    static LOCK: OnceLock<Mutex<()>> = OnceLock::new();
    LOCK.get_or_init(|| Mutex::new(()))
}

fn installed_component_record_release_tag(
    id: ManagedComponentId,
    remote: &RemoteRelease,
    cache_root: &Path,
) -> String {
    if remote.tag == "latest" && component_release_tag_can_be_inferred_from_local_version(id) {
        if let Some(version) =
            local_component_version(id, cache_root).filter(|version| !version.trim().is_empty())
        {
            return version;
        }
    }

    remote.tag.clone()
}

fn installed_record_matches_current_file(record: &InstalledComponentRecord, path: &Path) -> bool {
    file_fingerprint(path).is_ok_and(|fingerprint| {
        fingerprint.size == record.executable_size
            && fingerprint.hash_fnv1a64 == record.executable_hash_fnv1a64
    })
}

#[derive(Debug, Clone, PartialEq, Eq)]
struct FileFingerprint {
    size: u64,
    modified_unix: Option<u64>,
    hash_fnv1a64: String,
}

fn file_fingerprint(path: &Path) -> Result<FileFingerprint, String> {
    let metadata = fs::metadata(path)
        .map_err(|error| format!("Could not read metadata for {}: {error}", path.display()))?;
    if !metadata.is_file() {
        return Err(format!("{} is not a file", path.display()));
    }

    let mut file =
        File::open(path).map_err(|error| format!("Could not open {}: {error}", path.display()))?;
    let mut hash = 0xcbf2_9ce4_8422_2325u64;
    let mut buffer = [0u8; 64 * 1024];
    loop {
        let read = file
            .read(&mut buffer)
            .map_err(|error| format!("Could not read {}: {error}", path.display()))?;
        if read == 0 {
            break;
        }
        for byte in &buffer[..read] {
            hash ^= u64::from(*byte);
            hash = hash.wrapping_mul(0x0000_0100_0000_01b3);
        }
    }

    Ok(FileFingerprint {
        size: metadata.len(),
        modified_unix: metadata
            .modified()
            .ok()
            .and_then(|modified| modified.duration_since(UNIX_EPOCH).ok())
            .map(|duration| duration.as_secs()),
        hash_fnv1a64: format!("{hash:016x}"),
    })
}

fn managed_component_executable_path(id: ManagedComponentId) -> Option<PathBuf> {
    id.as_dependency_tool().map(tool_path)
}

fn versions_equal(local: Option<&str>, remote: Option<&str>) -> bool {
    let Some(local) = local.map(normalize_version) else {
        return false;
    };
    let Some(remote) = remote.map(normalize_version) else {
        return false;
    };
    !local.is_empty() && local == remote
}

/// gallery-dl stable tags are numeric major.minor.patch, optionally prefixed
/// by v. Development builds and arbitrary labels are not stable evidence.
fn gallery_stable_version(tag: &str) -> Option<(u32, u32, u32)> {
    let tag = tag.strip_prefix('v').unwrap_or(tag);
    let mut parts = tag.split('.');
    let mut number = || -> Option<u32> {
        let part = parts.next()?;
        if part.is_empty() || !part.bytes().all(|byte| byte.is_ascii_digit())
            || (part.len() > 1 && part.starts_with('0')) { return None; }
        part.parse().ok()
    };
    let version = (number()?, number()?, number()?);
    parts.next().is_none().then_some(version)
}

fn normalize_version(value: &str) -> String {
    value
        .trim()
        .trim_start_matches('v')
        .trim_start_matches("release-")
        .to_ascii_lowercase()
}

fn component_ownership(id: ManagedComponentId) -> ComponentOwnership {
    if id == ManagedComponentId::App {
        return ComponentOwnership::ManagedPortable;
    }
    let Some(tool) = id.as_dependency_tool() else {
        return ComponentOwnership::Unknown;
    };
    let path = tool_path(tool);
    let Some(parent) = path.parent() else { return ComponentOwnership::Unknown; };
    if validate_update_directory(parent, true).is_err() || plain_file_exists(&path).is_err() {
        return ComponentOwnership::Unknown;
    }
    if tool == DependencyTool::Ffmpeg && plain_file_exists(&parent.join("ffprobe.exe")).is_err() {
        return ComponentOwnership::Unknown;
    }
    if !tool_install::dependency_tool_is_available(tool, &path.display().to_string()) {
        return ComponentOwnership::Missing;
    }
    ComponentOwnership::ManagedPortable
}

fn local_component_version(id: ManagedComponentId, cache_root: &Path) -> Option<String> {
    if let Some(tool) = id.as_dependency_tool() {
        if component_ownership(id) != ComponentOwnership::ManagedPortable { return None; }
        let version = probe_dependency_tool_version(tool, tool.default_portable_path(), cache_root)?;
        if tool == DependencyTool::Ffmpeg {
            let companion = tool_path(tool).parent()?.join("ffprobe.exe");
            if !plain_file_exists(&companion).ok()? { return None; }
            let probe_version = command_first_line(companion, &["-version"], cache_root)
                .and_then(|line| line.split_whitespace().nth(2).map(str::to_owned))?;
            if probe_version != version { return None; }
        }
        return Some(version);
    }
    current_app_build_version()
}

/// Shared version probe for the managed release worker and an explicitly
/// selected executable. Call from a worker thread, never during UI rendering.
pub fn probe_dependency_tool_version(
    tool: DependencyTool,
    configured_path: &str,
    cache_root: &Path,
) -> Option<String> {
    let path = super::runtime_paths::resolve_application_path(Path::new(configured_path.trim())).ok()?;
    match tool {
        DependencyTool::YtDlp => command_first_line(path, &["--ignore-config", "--version"], cache_root),
        DependencyTool::GalleryDl => command_first_line(path, &["--config-ignore", "--version"], cache_root),
        DependencyTool::Ffmpeg => command_first_line(path, &["-version"], cache_root)
            .and_then(|line| line.split_whitespace().nth(2).map(str::to_owned)),
        DependencyTool::Deno => command_first_line(path, &["--version"], cache_root)
            .and_then(|line| line.split_whitespace().nth(1).map(str::to_owned)),
        DependencyTool::Aria2c => command_first_line(path, &["--version"], cache_root)
            .and_then(|line| line.split_whitespace().nth(2).map(str::to_owned)),
    }
}

fn current_app_build_version() -> Option<String> {
    option_env!("YT_DLP_GUI_BUILD_DATE")
        .map(str::trim)
        .filter(|version| !version.is_empty())
        .map(str::to_owned)
        .or_else(installed_app_version)
}

fn command_first_line(path: PathBuf, args: &[&str], cache_root: &Path) -> Option<String> {
    command_first_line_with_admission(path, args, cache_root, || Ok(()))
}

pub(super) fn probe_passive_yt_dlp_version(path: &Path, cache_root: &Path, permitted: &dyn Fn() -> bool,
    claim: impl FnOnce() -> bool) -> Option<String> {
    command_first_line_with_admission(path.to_path_buf(), &["--ignore-config", "--version"], cache_root, || {
        let gate = super::passive_use_events::try_maintenance_probe_admission(permitted)?;
        if !claim() || !permitted() { return Err(std::io::Error::other("Passive version probe deferred")); }
        Ok(gate)
    })
}

fn command_first_line_with_admission<T>(path: PathBuf, args: &[&str], cache_root: &Path,
    before_spawn: impl FnOnce() -> std::io::Result<T>) -> Option<String> {
    if !path.is_file() {
        return None;
    }
    let _cache_access = super::app_instance_registry::try_child_cache_access().ok()?;
    let mut command = Command::new(path);
    configure_hidden_command(&mut command);
    super::runtime_paths::configure_external_tool_temp(&mut command, cache_root).ok()?;
    command.args(args);
    let output = super::process_guard::run_tracked_command_output_with_admission(&mut command, "tool version probe", before_spawn).ok()?;
    if !output.status.success() {
        return None;
    }
    let text = if output.stdout.is_empty() {
        String::from_utf8_lossy(&output.stderr).to_string()
    } else {
        String::from_utf8_lossy(&output.stdout).to_string()
    };
    text.lines()
        .map(str::trim)
        .find(|line| !line.is_empty())
        .map(str::to_owned)
}

fn spawn_hidden(mut command: Command) -> Result<std::process::Child, std::io::Error> {
    configure_hidden_command(&mut command);
    // An updater outlives the Native Messaging request that scheduled it.
    command.stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::null());
    command.spawn()
}

fn configure_hidden_command(command: &mut Command) {
    #[cfg(windows)]
    {
        // CREATE_NO_WINDOW. Required for console tools launched from a
        // windows-subsystem GUI; otherwise version checks flash a console.
        command.creation_flags(0x0800_0000);
    }

    #[cfg(not(windows))]
    {
        let _ = command;
    }
}

fn download_asset_resumable(
    dir: &Path,
    asset: &ReleaseAsset,
    proxy_url: Option<&str>,
    progress: impl FnMut(DownloadAssetProgress),
) -> Result<DownloadedAsset, String> {
    download_asset_resumable_with_admission(dir, asset, proxy_url, progress, &|| true)
}

fn download_asset_resumable_with_admission(
    dir: &Path,
    asset: &ReleaseAsset,
    proxy_url: Option<&str>,
    mut progress: impl FnMut(DownloadAssetProgress),
    still_allowed: &impl Fn() -> bool,
) -> Result<DownloadedAsset, String> {
    // An earlier verified transfer can be retained when publication is busy.
    // Only a matching cryptographic identity permits reuse across actions.
    if !still_allowed() { return Err("Component download cancelled".into()); }
    let cached = dir.join("asset");
    if let Some(expected) = asset.checksum_sha256.as_deref().filter(|hash| is_sha256_hex(hash.trim())) {
        if plain_file_exists(&cached)? {
            let size = fs::metadata(&cached).map_err(|error| error.to_string())?.len();
            if size > 0 && asset.size.is_none_or(|expected_size| size == expected_size)
                && sha256_hex_file(&cached)?.eq_ignore_ascii_case(expected.trim()) {
                if !still_allowed() { return Err("Component download cancelled".into()); }
                progress(DownloadAssetProgress { percent: Some(100), total_size_bytes: Some(size) });
                return Ok(DownloadedAsset { path: cached, file_name: asset.name.clone(), size_bytes: Some(size) });
            }
        }
    }
    let mut last_error = None;
    for attempt_index in 0..DOWNLOAD_RETRY_ATTEMPTS {
        if !still_allowed() { return Err("Component download cancelled".into()); }
        match download_asset_resumable_once(dir, asset, proxy_url, &mut progress, still_allowed) {
            Ok(downloaded) => return Ok(downloaded),
            Err(error) => {
                last_error = Some(error);
                if !still_allowed() { return Err("Component download cancelled".into()); }
                if attempt_index + 1 < DOWNLOAD_RETRY_ATTEMPTS {
                    thread::sleep(Duration::from_millis(
                        DOWNLOAD_RETRY_BACKOFF_BASE_MS * (attempt_index as u64 + 1),
                    ));
                }
            }
        }
    }

    Err(format!(
        "Could not download {} after {} attempts: {}",
        asset.name,
        DOWNLOAD_RETRY_ATTEMPTS,
        last_error.unwrap_or_else(|| "unknown download error".to_owned())
    ))
}

fn download_asset_resumable_once(
    dir: &Path,
    asset: &ReleaseAsset,
    proxy_url: Option<&str>,
    progress: &mut impl FnMut(DownloadAssetProgress),
    still_allowed: &impl Fn() -> bool,
) -> Result<DownloadedAsset, String> {
    async_http::block_on(download_asset_resumable_once_async(
        dir, asset, proxy_url, progress, still_allowed,
    ))
}

async fn download_asset_resumable_once_async(
    dir: &Path,
    asset: &ReleaseAsset,
    proxy_url: Option<&str>,
    progress: &mut impl FnMut(DownloadAssetProgress),
    still_allowed: &impl Fn() -> bool,
) -> Result<DownloadedAsset, String> {
    let final_path = dir.join("asset");
    let part_path = dir.join("asset.part");
    let part_metadata_path = dir.join("asset.part.yaml");
    if !still_allowed() { return Err("Component download cancelled".into()); }
    if asset.size == Some(0) || asset.checksum_sha256.as_deref().is_some_and(|hash| !is_sha256_hex(hash.trim())) {
        return Err(format!("Invalid release asset size or SHA256 for {}", asset.name));
    }
    for path in [&final_path, &part_path, &part_metadata_path] { plain_file_exists(path)?; }
    reset_stale_download_part(asset, &part_path, &part_metadata_path)?;
    let mut existing = match fs::metadata(&part_path) {
        Ok(metadata) => metadata.len(),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => 0,
        Err(error) => return Err(format!("Could not inspect {}: {error}", part_path.display())),
    };
    // reset_stale_download_part has already verified the asset identity. A
    // crash after the last chunk but before rename must not send Range: size-.
    if let Some(expected) = asset.size {
        if existing > 0 && existing == expected {
            let file = OpenOptions::new().write(true).open(&part_path)
                .map_err(|error| format!("Could not reopen {}: {error}", part_path.display()))?;
            file.sync_all().map_err(|error| format!("Could not sync {}: {error}", part_path.display()))?;
            drop(file);
            if !still_allowed() { return Err("Component download cancelled".into()); }
            let downloaded = finalize_component_download(asset, &part_path, &final_path, &part_metadata_path)?;
            progress(DownloadAssetProgress { percent: Some(100), total_size_bytes: Some(expected) });
            return Ok(downloaded);
        }
        if existing > expected {
            fs::remove_file(&part_path).map_err(|error| format!("Could not reset oversized partial: {error}"))?;
            existing = 0;
        }
    }

    let mut options = ClientOptions::new(USER_AGENT);
    options.proxy_url = proxy_url;
    options.connect_timeout = Duration::from_secs(10);
    options.read_timeout = Duration::from_secs(20);
    let client = async_http::build_client(options)?;
    let mut headers = vec![("Accept-Encoding".to_owned(), "identity".to_owned())];
    if existing > 0 { headers.push(("Range".to_owned(), format!("bytes={existing}-"))); }
    let mut response = async_http::send_get(&client, &asset.url, headers)
        .await
        .map_err(|error| format!("Could not download {}: {error}", asset.url))?;
    let status = response.status().as_u16();
    if status == 416 && existing > 0 {
        // A server can reject the saved offset even for a matching release.
        // Reset only our partial file so the bounded retry requests a full body.
        fs::remove_file(&part_path).map_err(|error| format!("Could not reset rejected partial: {error}"))?;
        return Err(format!("Could not resume {}: HTTP 416; retrying from start", asset.url));
    }
    if status != 200 && status != 206 {
        return Err(format!("Could not download {}: HTTP {status}", asset.url));
    }

    if response.headers().get_all("content-encoding").iter().any(|value| {
        !value.to_str().is_ok_and(|value| value.trim().eq_ignore_ascii_case("identity"))
    }) { return Err("Unexpected encoding in component download".into()); }
    let response_length = response.content_length();
    let append = status == 206;
    if !append && (response_length == Some(0) || matches!((asset.size, response_length), (Some(expected), Some(actual)) if expected != actual)) {
        return Err(format!("Unexpected response length for {}", asset.name));
    }
    let already = if append { existing } else { 0 };
    let total = if append {
        let range = response.headers().get("content-range").and_then(|value| value.to_str().ok());
        let expected = range.and_then(|value| validated_component_resume_total(value, existing, asset.size, response_length));
        if existing == 0 || expected.is_none() {
            // Never append a body whose start/length does not match our file.
            // A bounded retry can start a fresh full request instead of
            // repeating the same incompatible resume offset.
            if existing > 0 {
                fs::remove_file(&part_path).map_err(|error| format!("Could not reset incompatible partial: {error}"))?;
            }
            return Err(format!("Invalid Content-Range for {}", asset.name));
        }
        expected
    } else {
        asset.size.or(response_length)
    };
    if let Some(total) = total { require_disk_space(dir, total.saturating_sub(already))?; }
    progress(DownloadAssetProgress {
        percent: total.map(|_| 0),
        total_size_bytes: total,
    });

    let mut file = if append {
        OpenOptions::new()
            .append(true)
            .open(&part_path)
            .map_err(|error| format!("Could not resume {}: {error}", part_path.display()))?
    } else {
        write_download_part_metadata(asset, &part_metadata_path)?;
        File::create(&part_path)
            .map_err(|error| format!("Could not create {}: {error}", part_path.display()))?
    };

    let mut downloaded = already;
    let mut last_percent = None;
    let mut last_admission_bytes = already;
    while let Some(chunk) = response
        .chunk()
        .await
        .map_err(|error| format!("Could not download {}: {error}", asset.url))?
    {
        let next = downloaded.checked_add(chunk.len() as u64)
            .ok_or("Component download length overflow")?;
        if total.is_some_and(|expected| next > expected) {
            drop(file);
            let _ = fs::remove_file(&part_path);
            let _ = fs::remove_file(&part_metadata_path);
            return Err(format!("Downloaded body exceeds the expected size for {}", asset.name));
        }
        file.write_all(&chunk)
            .map_err(|error| format!("Could not write {}: {error}", part_path.display()))?;
        downloaded = next;
        // Bounded admission cost: don't read YAML for every HTTP chunk.
        // Keep the owned, resumable partial on cancellation; never publish it.
        if downloaded.saturating_sub(last_admission_bytes) >= 1024 * 1024 {
            last_admission_bytes = downloaded;
            if !still_allowed() {
                file.sync_all().map_err(|e| format!("Could not sync cancelled component partial: {e}"))?;
                return Err("Component download cancelled".into());
            }
        }
        let percent = total
            .filter(|total| *total > 0)
            .map(|total| ((downloaded.saturating_mul(100)) / total).min(100) as u8);
        if percent != last_percent {
            progress(DownloadAssetProgress {
                percent,
                total_size_bytes: total,
            });
            last_percent = percent;
        }
    }
    file.sync_all()
        .map_err(|error| format!("Could not sync {}: {error}", part_path.display()))?;
    drop(file);
    if let Some(expected) = total {
        if downloaded != expected {
            if downloaded > expected {
                let _ = fs::remove_file(&part_path);
                let _ = fs::remove_file(&part_metadata_path);
            }
            return Err(format!(
                "Downloaded size mismatch for {}: expected {} bytes, got {} bytes",
                asset.name, expected, downloaded
            ));
        }
    }
    if !still_allowed() { return Err("Component download cancelled".into()); }
    finalize_component_download(asset, &part_path, &final_path, &part_metadata_path)
}

// The request asks for the entire remaining tail. Require an exact start,
// known total, and final byte; do not accept a different or truncated range.
fn validated_component_resume_total(
    header: &str, existing: u64, asset_size: Option<u64>, response_length: Option<u64>,
) -> Option<u64> {
    let (range, total) = header.strip_prefix("bytes ")?.split_once('/')?;
    let (start, end) = range.split_once('-')?;
    let start: u64 = start.parse().ok()?;
    let end: u64 = end.parse().ok()?;
    let total: u64 = total.parse().ok()?;
    let length = total.checked_sub(start)?;
    (start == existing && length > 0 && end.checked_add(1) == Some(total)
        && asset_size.is_none_or(|size| size == total)
        && response_length.is_none_or(|size| size == length)).then_some(total)
}

fn finalize_component_download(
    asset: &ReleaseAsset, part_path: &Path, final_path: &Path, metadata_path: &Path,
) -> Result<DownloadedAsset, String> {
    if !plain_file_exists(part_path)? { return Err("Component partial is missing".into()); }
    let length = fs::metadata(part_path).map_err(|e| e.to_string())?.len();
    if length == 0 || asset.size.is_some_and(|size| size != length) {
        return Err(format!("Invalid completed component size for {}", asset.name));
    }
    if let Err(error) = verify_downloaded_asset_checksum(asset, part_path) {
        let _ = fs::remove_file(part_path);
        let _ = fs::remove_file(metadata_path);
        return Err(error);
    }
    // Both paths are in the same private component workspace. Never remove
    // the previous final file just because replacement failed.
    fs::rename(part_path, final_path)
        .map_err(|error| format!("Could not finalize {}: {error}", final_path.display()))?;
    let _ = fs::remove_file(metadata_path);
    let size_bytes = fs::metadata(final_path).ok().map(|metadata| metadata.len());
    Ok(DownloadedAsset {
        path: final_path.to_path_buf(),
        file_name: asset.name.clone(),
        size_bytes,
    })
}

fn verify_downloaded_asset_checksum(asset: &ReleaseAsset, path: &Path) -> Result<(), String> {
    let Some(expected) = asset.checksum_sha256.as_deref().map(str::trim) else { return Ok(()); };
    if !is_sha256_hex(expected) { return Err(format!("Invalid SHA256 for {}", asset.name)); }
    let actual = sha256_hex_file(path)?;
    if actual.eq_ignore_ascii_case(expected) {
        return Ok(());
    }

    Err(format!(
        "SHA256 mismatch for {}: expected {}, got {}",
        asset.name, expected, actual
    ))
}

fn reset_stale_download_part(
    asset: &ReleaseAsset,
    part_path: &Path,
    metadata_path: &Path,
) -> Result<(), String> {
    if !part_path.is_file() {
        let _ = fs::remove_file(metadata_path);
        return Ok(());
    }

    // Release metadata alone cannot prove a resumed body has the same bytes.
    // Preserve resumability for authenticated assets; legacy unchecked manual
    // downloads must restart rather than mix two responses.
    if !release_asset_has_complete_resume_identity(asset)
        || !asset.checksum_sha256.as_deref().is_some_and(|hash| is_sha256_hex(hash.trim())) {
        fs::remove_file(part_path).map_err(|error| {
            format!(
                "Could not remove non-resumable {}: {error}",
                part_path.display()
            )
        })?;
        let _ = fs::remove_file(metadata_path);
        return Ok(());
    }

    if download_part_metadata_matches(asset, metadata_path) {
        return Ok(());
    }

    fs::remove_file(part_path)
        .map_err(|error| format!("Could not remove stale {}: {error}", part_path.display()))?;
    let _ = fs::remove_file(metadata_path);
    Ok(())
}

fn release_asset_has_complete_resume_identity(asset: &ReleaseAsset) -> bool {
    asset.id.is_some() && asset.size.is_some() && asset.updated_at.is_some()
}

fn write_download_part_metadata(asset: &ReleaseAsset, path: &Path) -> Result<(), String> {
    let metadata = DownloadPartMetadata {
        asset_id: asset.id,
        asset_name: asset.name.clone(),
        asset_url: asset.url.clone(),
        asset_size: asset.size,
        asset_updated_at: asset.updated_at.clone(),
        asset_checksum_sha256: asset.checksum_sha256.clone(),
    };
    write_yaml_file(path, &metadata)
}

fn download_part_metadata_matches(asset: &ReleaseAsset, path: &Path) -> bool {
    let Some(metadata) = read_yaml_file::<DownloadPartMetadata>(path) else {
        return false;
    };
    metadata.asset_id == asset.id
        && metadata.asset_name == asset.name
        && metadata.asset_url == asset.url
        && metadata.asset_size == asset.size
        && metadata.asset_updated_at == asset.updated_at
        && metadata.asset_checksum_sha256 == asset.checksum_sha256
}

fn tool_apply_stage_message(downloaded: &DownloadedAsset) -> &'static str {
    if downloaded.file_name.to_ascii_lowercase().ends_with(".zip") {
        "tool_install.stage.extracting"
    } else {
        "tool_install.stage.installing"
    }
}

fn stage_app_update(
    downloaded: &DownloadedAsset,
    remote: &RemoteRelease,
    workspace: &ComponentUpdateWorkspace,
) -> Result<PathBuf, String> {
    let staged_dir = workspace.new_stage()?;
    let result = (|| -> Result<PathBuf, String> {
        let staged_exe = staged_dir.join(current_exe_file_name());
        if !downloaded.file_name.eq_ignore_ascii_case(AppUpdateTarget::CURRENT.asset()) {
            return Err("Unexpected application release asset".into());
        }
        copy_file_to_path(&downloaded.path, &staged_exe)?;
        if !plain_file_exists(&staged_exe)? || fs::metadata(&staged_exe).map_err(|e| e.to_string())?.len() == 0 {
            return Err("staged app executable was not created".to_owned());
        }
        // Do not commit a pending manifest until the staged executable has been
        // fully written and flushed. A failed stage leaves the old manifest intact.
        OpenOptions::new().write(true).open(&staged_exe)
            .and_then(|file| file.sync_all())
            .map_err(|e| format!("Could not sync staged app executable: {e}"))?;
        let _ = remote;
        Ok(staged_exe)
    })();
    if result.is_err() {
        let _ = fs::remove_dir_all(&staged_dir);
    }
    result
}

fn write_pending_app_manifest(remote: &RemoteRelease, staged_exe: PathBuf) -> Result<(), String> {
    // Do not overwrite malformed existing recovery evidence merely because
    // the About snapshot could not interpret it.
    let manifest_path = pending_app_update_manifest_path()?;
    let _: Option<PendingAppUpdateManifest> = read_update_yaml(&manifest_path)?;
    let target_exe = std::env::current_exe()
        .map_err(|error| format!("Could not resolve current exe: {error}"))?;
    let backup_exe = staged_exe.parent().ok_or("Missing App stage")?.join("backup").join(format!(
        "{}.old.exe",
        target_exe
            .file_stem()
            .and_then(|value| value.to_str())
            .unwrap_or("yt-dlp-gui")
    ));
    let manifest = PendingAppUpdateManifest {
        target_kind: AppUpdateTarget::CURRENT,
        state: PendingAppUpdateState::DownloadedStaged,
        version: remote.tag.clone(),
        staged_sha256: Some(sha256_hex_file(&staged_exe)?),
        staged_exe,
        target_exe,
        backup_exe,
        release_url: remote.url.clone(),
        downloaded_at_unix: now_unix(),
        attempt_count: 0,
        runner_name: None,
        last_error: None,
    };
    write_manifest_to(&manifest_path, &manifest)
}

fn apply_tool_update(
    id: ManagedComponentId,
    downloaded: &DownloadedAsset,
    workspace: &ComponentUpdateWorkspace,
    cache_root: &Path,
    mut progress: impl FnMut(Option<u8>),
) -> Result<(), String> {
    // Never allow the generic multi-file copy/rollback path to overwrite
    // yt-dlp, even if a future caller bypasses the dispatch above.
    if id == ManagedComponentId::YtDlp {
        return Err("yt-dlp requires coordinated single-file publication".to_owned());
    }
    let tool = id
        .as_dependency_tool()
        .ok_or_else(|| "component is not a dependency tool".to_owned())?;
    let install_dir = portable_root_dir()
        .join("tools")
        .join(tool.install_dir_name());
    ensure_update_directory(&install_dir)?;

    let stage = workspace.new_stage()?;
    let apply_dir = stage.join("apply");
    fs::create_dir(&apply_dir).map_err(|error| format!("Could not create {}: {error}", apply_dir.display()))?;
    let required_files = required_tool_file_names(id, tool);

    let staged_hashes = if downloaded.file_name.to_ascii_lowercase().ends_with(".zip") {
        let extracted = extract_selected_zip(&downloaded.path, &apply_dir, &required_files, |percent| progress(percent))?;
        required_files.iter().map(|name| extracted.iter().find(|(found, _)| found.as_str() == *name)
            .map(|(_, hash)| hash.clone()).ok_or_else(|| format!("{name} not found in update archive")))
            .collect::<Result<Vec<_>, String>>()?
    } else {
        if required_files.len() != 1 { return Err("Multi-file dependency requires its release archive".into()); }
        progress(Some(0));
        let destination = apply_dir.join(tool.executable_name());
        vec![copy_file_to_path(&downloaded.path, &destination)?]
    };
    verify_staged_tool_installation(tool, &apply_dir, cache_root)?;
    // Only publication/rollback is exclusive. No network, extraction or
    // tracked version probe while holding the dependency writer.
    let _writer = super::tool_use_access::try_publication(tool)?;
    let new_bytes = required_files.iter().try_fold(0u64, |sum, name| {
        let size = fs::metadata(apply_dir.join(name)).map_err(|e| e.to_string())?.len();
        sum.checked_add(size).ok_or_else(|| "Update size overflow".to_owned())
    })?;
    let old_bytes = required_files.iter().try_fold(0u64, |sum, name| {
        let path = install_dir.join(name);
        let size = if plain_file_exists(&path)? { fs::metadata(&path).map_err(|e| e.to_string())?.len() } else { 0 };
        sum.checked_add(size).ok_or_else(|| "Backup size overflow".to_owned())
    })?;
    if tool == DependencyTool::Ffmpeg {
        // Rollback data belongs to the same selected update workspace.
        require_disk_space(&stage, old_bytes)?;
        let hashes: [String; 2] = staged_hashes.try_into().map_err(|_| "Expected FFmpeg/FFprobe pair")?;
        let tx = super::tool_update_recovery::Transaction::begin(&stage, &apply_dir, hashes)?;
        // Recheck the target disk AFTER reserving backups, including when
        // both paths share one volume. Reserve space for rollback as well.
        if let Err(error) = require_disk_space(&install_dir, new_bytes.checked_add(old_bytes).ok_or("Update size overflow")?) {
            super::tool_update_recovery::recover_pending_ffmpeg()?;
            return Err(error);
        }
        tx.publish(&apply_dir)?;
    } else {
        // Single-file updates need no rollback copy: the staged version has
        // already passed its probe and a failed atomic replace preserves old.
        require_disk_space(&install_dir, new_bytes)?;
        let name = required_files.first().ok_or("Missing required tool file")?;
        copy_verified(&apply_dir.join(name), &install_dir.join(name), &staged_hashes[0])?;
    }
    drop(_writer);
    // On failure retain the stage, including rollback copies. On success
    // this unique directory is no longer needed.
    let _ = fs::remove_dir_all(&stage);
    progress(Some(100));
    Ok(())
}

fn required_tool_file_names(id: ManagedComponentId, tool: DependencyTool) -> Vec<&'static str> {
    match id {
        ManagedComponentId::Ffmpeg => vec!["ffmpeg.exe", "ffprobe.exe"],
        ManagedComponentId::Deno => vec!["deno.exe"],
        ManagedComponentId::Aria2c => vec!["aria2c.exe"],
        ManagedComponentId::YtDlp => vec!["yt-dlp.exe"],
        ManagedComponentId::GalleryDl => vec!["gallery-dl.exe"],
        ManagedComponentId::App => vec![tool.executable_name()],
    }
}

// The extracted files and backups live in a newly reserved private stage.
// Never overwrite a stage entry, even if a remote archive contains aliases.
fn copy_file_to_path(source: &Path, destination: &Path) -> Result<String, String> {
    if !plain_file_exists(source)? { return Err("Update staging source is missing".into()); }
    let size = fs::metadata(source).map_err(|e| e.to_string())?.len();
    require_disk_space(destination.parent().ok_or("Missing staging parent")?, size)?;
    let expected = sha256_hex_file(source)?;
    let mut output = OpenOptions::new().write(true).create_new(true).open(destination)
        .map_err(|e| format!("Could not create {}: {e}", destination.display()))?;
    let result = (|| -> Result<(), String> {
        let mut input = File::open(source).map_err(|e| e.to_string())?;
        std::io::copy(&mut input, &mut output).map_err(|e| e.to_string())?;
        output.sync_all().map_err(|e| e.to_string())?;
        if sha256_hex_file(destination)? != expected { return Err("Staged copy checksum mismatch".into()); }
        Ok(())
    })();
    drop(output);
    if result.is_err() { let _ = fs::remove_file(destination); }
    result.map(|()| expected)
}

fn verify_staged_tool_installation(tool: DependencyTool, staged: &Path, cache_root: &Path) -> Result<(), String> {
    let primary = staged.join(tool.executable_name());
    let path = primary.to_str().ok_or("Non-Unicode staged tool path")?;
    let version = probe_dependency_tool_version(tool, path, cache_root)
        .filter(|version| !version.trim().is_empty())
        .ok_or_else(|| format!("{} candidate did not report a usable version", tool.label()))?;
    if tool == DependencyTool::Ffmpeg {
        let companion = command_first_line(staged.join("ffprobe.exe"), &["-version"], cache_root)
            .and_then(|line| line.split_whitespace().nth(2).map(str::to_owned));
        if companion.as_deref() != Some(version.as_str()) { return Err("Staged FFmpeg/FFprobe versions differ".into()); }
    }
    Ok(())
}

fn prepare_update_runner(stage: &Path) -> Result<PathBuf, String> {
    let source = std::env::current_exe()
        .map_err(|error| format!("Could not resolve updater runner executable: {error}"))?;
    if !source.is_file() {
        return Err(format!(
            "Updater runner source executable was not found: {}",
            source.display()
        ));
    }

    let runner_dir = stage.join("runner");
    ensure_update_directory(&runner_dir)?;
    let runner_exe = runner_dir.join(format!("runner-{}.exe", random_update_id()?));
    copy_file_to_path(&source, &runner_exe)?;
    Ok(runner_exe)
}

pub fn launch_pending_app_update(restart: bool) -> Result<(), String> {
    if app_self_update_disabled() {
        return Err(app_update_blocked_entry().message);
    }
    let _update_access = try_component_update_access()?;
    let mut manifest = pending_app_update_manifest()
        .ok_or_else(|| "No pending app update was found.".to_owned())?;
    let app_root = portable_root_dir();
    let deadline = std::time::Instant::now() + std::time::Duration::from_millis(400);
    let _registration_gate = loop {
        match try_app_update_access(&app_root, &manifest.target_exe) {
            Ok(gate) => break gate,
            // Closing a browser port delivers EOF to its watcher asynchronously.
            Err(error) if !restart && error.kind() == std::io::ErrorKind::WouldBlock
                && std::time::Instant::now() < deadline => thread::sleep(std::time::Duration::from_millis(25)),
            Err(error) => return Err(format!("Cannot apply app update: {error}. Close other windows using this application and retry.")),
        }
    };
    if !app_update_release_is_newer(current_app_build_version().as_deref(), &manifest.version) {
        return Err("Staged App update is not newer than the running build; refusing to replace the EXE.".to_owned());
    }
    launch_update_runner(&mut manifest, restart)
}

fn launch_update_runner(manifest: &mut PendingAppUpdateManifest, restart: bool) -> Result<(), String> {
    let app_root = portable_root_dir();
    let manifest_path = pending_app_update_manifest_path()?;
    let current_exe = std::env::current_exe().map_err(|e| format!("Could not resolve current exe: {e}"))?;
    if manifest.target_exe != current_exe {
        return Err("Pending app update target executable is invalid".to_owned());
    }
    let stage = manifest.staged_exe.parent().ok_or("Staged executable has no parent")?;
    if !is_known_app_stage(stage, &portable_root_dir()) {
        return Err("Unexpected staged executable directory".into());
    }
    validate_update_directory(stage, false)?;
    if matches!(manifest.state, PendingAppUpdateState::ApplyRequested | PendingAppUpdateState::Applying)
        && update_runner_may_be_active(manifest, stage) {
        return Err("An application update is already in progress.".into());
    }
    if !plain_file_exists(&manifest.staged_exe)? { return Err("Staged executable is missing".into()); }
    let backup_parent = manifest.backup_exe.parent().ok_or("Backup executable has no parent")?;
    if !is_known_app_backup(backup_parent, stage, &app_root) {
        return Err("Unexpected backup executable directory".into());
    }
    validate_update_directory(backup_parent, true)?;
    plain_file_exists(&manifest.backup_exe)?;
    let staged_hash = sha256_hex_file(&manifest.staged_exe)?;
    if manifest.staged_sha256.as_ref().is_some_and(|hash| hash != &staged_hash) {
        let error = "Staged app update checksum has changed; check for updates again to download it.".to_owned();
        manifest.state = PendingAppUpdateState::Failed;
        manifest.last_error = Some(error.clone());
        write_manifest_to(&manifest_path, manifest)?;
        return Err(error);
    }
    manifest.staged_sha256 = Some(staged_hash);
    let runner_exe = prepare_update_runner(stage)?;
    manifest.runner_name = runner_exe.file_name().and_then(|name| name.to_str()).map(str::to_owned);
    manifest.state = PendingAppUpdateState::ApplyRequested;
    manifest.attempt_count = manifest.attempt_count.saturating_add(1);
    manifest.last_error = None;
    if let Err(error) = write_manifest_to(&manifest_path, manifest) {
        let _ = fs::remove_file(&runner_exe);
        return Err(error);
    }
    let mut command = Command::new(&runner_exe);
    command.current_dir(&app_root).arg("--apply-update")
        .arg("--app-root").arg(&app_root)
        .arg("--parent-pid").arg(std::process::id().to_string())
        .arg("--attempt").arg(manifest.attempt_count.to_string())
        .arg("--target-exe").arg(&manifest.target_exe)
        .arg("--staged-exe").arg(&manifest.staged_exe)
        .arg("--backup-exe").arg(&manifest.backup_exe)
        .arg("--manifest").arg(&manifest_path)
        .arg("--after-apply").arg(if restart { "restart" } else { "exit" });
    if let Err(error) = spawn_hidden(command) {
        manifest.state = PendingAppUpdateState::Failed;
        manifest.last_error = Some(error.to_string());
        let _ = write_manifest_to(&manifest_path, manifest);
        let _ = fs::remove_file(&runner_exe);
        return Err(format!("Could not launch staged updater: {error}"));
    }
    Ok(())
}

fn update_runner_may_be_active(manifest: &PendingAppUpdateManifest, stage: &Path) -> bool {
    let name = manifest.runner_name.as_deref();
    if name.is_some_and(|name| !super::app_update_runner_lifetime::runner_name(name)) { return true; }
    super::app_update_runner_lifetime::may_be_running(stage, name)
}

#[derive(Clone, Debug)]
pub struct ApplyUpdateArgs {
    pub app_root: PathBuf,
    pub parent_pid: u32,
    pub attempt: u32,
    pub target_exe: PathBuf,
    pub staged_exe: PathBuf,
    pub backup_exe: PathBuf,
    pub manifest: PathBuf,
    pub restart: bool,
}

pub fn apply_update_args_requested() -> bool {
    std::env::args_os()
        .skip(1)
        .any(|arg| arg.to_string_lossy() == "--apply-update")
}

pub fn parse_apply_update_args() -> Option<ApplyUpdateArgs> {
    let mut args = std::env::args_os().skip(1);
    let mut saw_apply = false;
    let mut app_root = None;
    let mut parent_pid = None;
    let mut attempt: Option<u32> = None;
    let mut target_exe = None;
    let mut staged_exe = None;
    let mut backup_exe = None;
    let mut manifest = None;
    let mut restart = true;

    while let Some(arg) = args.next() {
        match arg.to_string_lossy().as_ref() {
            "--apply-update" => saw_apply = true,
            "--app-root" => app_root = args.next().map(PathBuf::from),
            "--parent-pid" => {
                parent_pid = args
                    .next()
                    .and_then(|value| value.to_string_lossy().parse::<u32>().ok())
            }
            "--attempt" => attempt = args.next().and_then(|value| value.to_string_lossy().parse::<u32>().ok()),
            "--target-exe" => target_exe = args.next().map(PathBuf::from),
            "--staged-exe" => staged_exe = args.next().map(PathBuf::from),
            "--backup-exe" => backup_exe = args.next().map(PathBuf::from),
            "--manifest" => manifest = args.next().map(PathBuf::from),
            "--after-apply" => {
                restart = args
                    .next()
                    .map(|value| value.to_string_lossy().eq_ignore_ascii_case("restart"))
                    .unwrap_or(true);
            }
            _ => {}
        }
    }

    saw_apply.then_some(ApplyUpdateArgs {
        app_root: app_root?,
        parent_pid: parent_pid?,
        attempt: attempt?,
        target_exe: target_exe?,
        staged_exe: staged_exe?,
        backup_exe: backup_exe?,
        manifest: manifest?,
        restart,
    })
}

pub fn resume_pending_app_update_on_launch() -> Result<bool, String> {
    recover_pending_app_update(true)
}

pub(super) fn reconcile_pending_app_update() -> Result<(), String> {
    recover_pending_app_update(false).map(|_| ())
}

fn recover_pending_app_update(resume: bool) -> Result<bool, String> {
    if app_self_update_disabled() {
        return Ok(false);
    }
    let Ok(_update_access) = try_component_update_access() else { return Ok(false); };
    let Some(mut manifest) = pending_app_update_manifest() else { return Ok(false); };
    let app_root = portable_root_dir();
    let stage = manifest.staged_exe.parent().ok_or("Staged executable has no parent")?;
    let missing_stage = super::component_update_workspace::stage_is_missing(stage, AppUpdateTarget::CURRENT.workspace(), &app_root);
    if !missing_stage && !is_known_app_stage(stage, &app_root) {
        return Err("Unexpected staged executable directory".into());
    }
    validate_update_directory(stage, true)?;
    let current_exe = std::env::current_exe().map_err(|e| format!("Could not resolve current exe: {e}"))?;
    if current_exe != manifest.target_exe { return Ok(false); }
    if manifest.state == PendingAppUpdateState::Applied { return Ok(false); }
    let interrupted = matches!(manifest.state, PendingAppUpdateState::ApplyRequested | PendingAppUpdateState::Applying);
    if interrupted && update_runner_may_be_active(&manifest, stage) { return Ok(false); }
    let staged_exists = plain_file_exists(&manifest.staged_exe)?;
    // A crash after promotion but before the manifest commit can leave
    // Applying on disk. The running binary is already the exact staged
    // update, so finish the state commit here without another restart.
    let staged_hash = manifest.staged_sha256.clone().or_else(|| {
        staged_exists.then(|| sha256_hex_file(&manifest.staged_exe).ok()).flatten()
    });
    if (interrupted || manifest.state == PendingAppUpdateState::Failed || missing_stage)
        && staged_hash.as_ref().is_some_and(|hash| is_sha256_hex(hash)
            && sha256_hex_file(&current_exe).ok().as_ref() == Some(hash)) {
        manifest.staged_sha256 = staged_hash;
        if !manifest.version.trim().is_empty() {
            write_installed_app_version_at(&update_state_dir(), &manifest.version)?;
        }
        manifest.state = PendingAppUpdateState::Applied;
        manifest.last_error = None;
        write_pending_manifest(&manifest)?;
        return Ok(false);
    }
    let invalid_stage = !staged_exists || (manifest.state != PendingAppUpdateState::Failed && staged_hash.as_ref().is_none_or(|hash|
        !is_sha256_hex(hash) || sha256_hex_file(&manifest.staged_exe).ok().as_ref() != Some(hash)));
    if invalid_stage {
        let error = "Staged application update is missing or its checksum has changed; check for updates to download it again.";
        if manifest.last_error.as_deref() != Some(error) {
            manifest.state = PendingAppUpdateState::Failed;
            manifest.last_error = Some(error.to_owned());
            write_pending_manifest(&manifest)?;
        }
        return Ok(false);
    }
    if !interrupted { return Ok(false); }
    if resume && manifest.attempt_count < MAX_AUTOMATIC_APPLY_ATTEMPTS
        && app_update_release_is_newer(current_app_build_version().as_deref(), &manifest.version)
        && let Ok(_registration_gate) = try_app_update_access(&app_root, &manifest.target_exe) {
        launch_update_runner(&mut manifest, AppUpdateTarget::CURRENT == AppUpdateTarget::Gui)?;
        return Ok(true);
    }
    manifest.state = PendingAppUpdateState::Failed;
    manifest.last_error = Some(if manifest.attempt_count >= MAX_AUTOMATIC_APPLY_ATTEMPTS {
        "Automatic update retry limit reached; use About to retry."
    } else {
        "Application update was interrupted before completion; use About to retry."
    }.to_owned());
    write_pending_manifest(&manifest)?;
    Ok(false)
}

pub fn run_apply_update(args: ApplyUpdateArgs) -> Result<(), String> {
    let result = apply_update(&args);
    if let Err(error) = &result {
        let _ = record_update_runner_failure(&args, error);
    }
    result
}

fn apply_update(args: &ApplyUpdateArgs) -> Result<(), String> {
    // Wait for actual process termination, then acquire the *original*
    // installation's registration gate and component update lock. A GUI or
    // Native Host that wins the startup race makes this apply fail safely.
    wait_for_parent_exit(args.parent_pid)?;
    let _registration_gate = try_app_update_access(&args.app_root, &args.target_exe)
        .map_err(|e| format!("Cannot acquire app update access: {e}"))?;
    let _update_access = try_component_update_access_at(&args.app_root)?;
    let state_root = args.app_root.join("data").join("manifest");
    let mut manifest = update_runner_manifest(args)?;
    if manifest.state != PendingAppUpdateState::ApplyRequested {
        return Err("Pending app update changed before apply".into());
    }
    let expected_hash = manifest.staged_sha256.clone()
        .ok_or_else(|| "Pending app update checksum is missing".to_owned())?;
    // Never accept paths that point outside the known updater directories.
    let stage_parent = args.staged_exe.parent().ok_or("Staged executable has no parent")?;
    if !is_known_app_stage(stage_parent, &args.app_root) {
        return Err("Unexpected staged executable directory".to_owned());
    }
    if !args.backup_exe.parent().is_some_and(|parent| is_known_app_backup(parent, stage_parent, &args.app_root)) {
        return Err("Unexpected backup executable directory".to_owned());
    }
    #[cfg(not(debug_assertions))]
    if args.target_exe.parent() != Some(args.app_root.as_path()) {
        return Err("Unexpected target executable directory".to_owned());
    }
    validate_update_directory(stage_parent, true)?;
    let runner = std::env::current_exe().map_err(|error| error.to_string())?;
    let runner_hash = sha256_hex_file(&runner)?;
    let installed = if plain_file_exists(&args.target_exe)? { &args.target_exe } else { &args.backup_exe };
    if !plain_file_exists(installed)? || sha256_hex_file(installed)? != runner_hash {
        return Err("Application update target does not match the executable that launched the updater".into());
    }
    if !plain_file_exists(&args.staged_exe)? || sha256_hex_file(&args.staged_exe)? != expected_hash {
        return Err("Staged executable is missing or its checksum has changed; check for updates to download it again.".into());
    }
    manifest.state = PendingAppUpdateState::Applying;
    write_manifest_to(&args.manifest, &manifest)?;

    let replace_started = std::time::Instant::now();
    loop {
        match replace_target_executable(&args.target_exe, &args.staged_exe, &args.backup_exe, &expected_hash) {
            Ok(()) => break,
            Err(error) => {
                if replace_started.elapsed() >= APPLY_WAIT_TIMEOUT {
                    return Err(error);
                }
                thread::sleep(APPLY_POLL_INTERVAL);
            }
        }
    }
    // Commit to the real installation, never runner-relative application_root.
    // If the version write fails, retain Applying so the next launch can
    // recognize the already-promoted binary without overwriting its backup.
    if !manifest.version.trim().is_empty() {
        write_installed_app_version_at(&state_root, &manifest.version)?;
    }
    manifest.state = PendingAppUpdateState::Applied;
    manifest.last_error = None;
    write_manifest_to(&args.manifest, &manifest)?;
    drop(_update_access);
    drop(_registration_gate);
    if args.restart && AppUpdateTarget::CURRENT == AppUpdateTarget::Gui {
        let mut command = Command::new(&args.target_exe);
        if let Some(parent) = args.target_exe.parent() { command.current_dir(parent); }
        spawn_hidden(command).map_err(|e| format!("Could not restart updated app: {e}"))?;
    }
    Ok(())
}

fn update_runner_manifest(args: &ApplyUpdateArgs) -> Result<PendingAppUpdateManifest, String> {
    if args.manifest != pending_app_update_manifest_path_at(&args.app_root, AppUpdateTarget::CURRENT)? {
        return Err("Unexpected pending app update manifest path".into());
    }
    let manifest = read_manifest_from(&args.manifest).ok_or("Pending app update manifest is missing or invalid")?;
    if manifest.target_kind != AppUpdateTarget::CURRENT || manifest.attempt_count != args.attempt
        || manifest.target_exe != args.target_exe || manifest.staged_exe != args.staged_exe
        || manifest.backup_exe != args.backup_exe {
        return Err("Pending app update changed before apply".into());
    }
    let stage = args.staged_exe.parent().ok_or("Staged executable has no parent")?;
    let runner = std::env::current_exe().map_err(|error| error.to_string())?;
    let name = runner.file_name().and_then(|name| name.to_str()).ok_or("Missing updater runner filename")?;
    if !is_known_app_stage(stage, &args.app_root) || runner.parent() != Some(stage.join("runner").as_path())
        || !super::app_update_runner_lifetime::runner_name(name)
        || manifest.runner_name.as_deref().is_some_and(|expected| expected != name)
        || args.target_exe.file_name() != args.staged_exe.file_name() {
        return Err("Unexpected application update runner or target identity".into());
    }
    Ok(manifest)
}

fn record_update_runner_failure(args: &ApplyUpdateArgs, error: &str) -> Result<(), String> {
    // This lock protects the manifest. Target admission is needed for
    // replacement, so a busy same-target process can still get a diagnosis.
    let _update_access = try_component_update_access_at(&args.app_root)?;
    let mut manifest = update_runner_manifest(args)?;
    if matches!(manifest.state, PendingAppUpdateState::Applying | PendingAppUpdateState::ApplyRequested) {
        manifest.state = PendingAppUpdateState::Failed;
        manifest.last_error = Some(error.to_owned());
        write_manifest_to(&args.manifest, &manifest)?;
    }
    Ok(())
}

#[cfg(windows)]
fn wait_for_parent_exit(pid: u32) -> Result<(), String> {
    use windows_sys::Win32::Foundation::{CloseHandle, ERROR_INVALID_PARAMETER, WAIT_OBJECT_0, WAIT_TIMEOUT};
    use windows_sys::Win32::System::Threading::{OpenProcess, WaitForSingleObject, PROCESS_SYNCHRONIZE};
    if pid == 0 || pid == std::process::id() { return Err("Invalid updater parent PID".to_owned()); }
    let handle = unsafe { OpenProcess(PROCESS_SYNCHRONIZE, 0, pid) };
    if handle.is_null() {
        let e = std::io::Error::last_os_error();
        return if e.raw_os_error() == Some(ERROR_INVALID_PARAMETER as i32) { Ok(()) }
            else { Err(format!("Could not open updater parent process: {e}")) };
    }
    let result = unsafe { WaitForSingleObject(handle, APPLY_WAIT_TIMEOUT.as_millis() as u32) };
    let error = std::io::Error::last_os_error();
    unsafe { CloseHandle(handle); }
    match result {
        WAIT_OBJECT_0 => Ok(()),
        WAIT_TIMEOUT => Err("Timed out waiting for updater parent to exit".to_owned()),
        _ => Err(format!("Could not wait for updater parent: {error}")),
    }
}

#[cfg(not(windows))]
fn wait_for_parent_exit(_pid: u32) -> Result<(), String> {
    Err("Self-update process waiting is supported only on Windows".to_owned())
}

pub fn cleanup_applied_update() {
    let Ok(_update_access) = try_component_update_access() else { return; };
    let Some(manifest) = pending_app_update_manifest() else { return; };
    let Ok(_registration_gate) = try_app_update_access(&portable_root_dir(), &manifest.target_exe) else { return; };
    if manifest.state != PendingAppUpdateState::Applied { return; }
    // Only remove the stage named by the committed manifest, not any other
    // staged version. Legacy directories are recognized for existing installs.
    let Some(stage) = manifest.staged_exe.parent() else { return; };
    if is_known_app_stage(stage, &portable_root_dir())
        || super::component_update_workspace::stage_is_missing(stage, AppUpdateTarget::CURRENT.workspace(), &portable_root_dir()) {
        // Do not discard the only staged recovery file if the installed EXE
        // does not match the committed update (for example a manual rollback).
        let Some(hash) = manifest.staged_sha256.as_ref().filter(|hash| is_sha256_hex(hash)) else { return; };
        if std::env::current_exe().ok().as_ref() != Some(&manifest.target_exe)
            || !matches!(plain_file_exists(&manifest.target_exe), Ok(true))
            || sha256_hex_file(&manifest.target_exe).ok().as_ref() != Some(hash) { return; }
        match fs::symlink_metadata(stage) {
            Ok(_) => {
                if validate_update_directory(stage, false).is_err() || super::runtime_paths::reclaim_owned_tree(stage).is_err() { return; }
            }
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => {},
            Err(_) => return,
        }
        if let Some(parent) = manifest.backup_exe.parent() {
            if is_known_app_backup(parent, stage, &portable_root_dir()) && !parent.starts_with(stage)
                && validate_update_directory(parent, true).is_ok()
                && matches!(plain_file_exists(&manifest.backup_exe), Ok(true)) {
                if fs::remove_file(&manifest.backup_exe).is_err() { return; }
                let _ = fs::remove_dir(parent);
            }
        }
        clear_pending_app_update_manifest();
    }
}

fn installed_app_version() -> Option<String> {
    let path = installed_app_version_manifest_path();
    let manifest: InstalledAppVersionManifest = match read_update_yaml(&path).ok()? {
        Some(manifest) => manifest,
        None if AppUpdateTarget::CURRENT == AppUpdateTarget::Gui => {
            read_update_yaml(&manifest_cache_dir().join(AppUpdateTarget::Gui.installed())).ok()??
        }
        None => return None,
    };
    let version = manifest.version.trim();
    (!version.is_empty()).then(|| version.to_owned())
}

fn write_installed_app_version_at(state_root: &Path, version: &str) -> Result<(), String> {
    let manifest = InstalledAppVersionManifest {
        version: version.to_owned(),
        installed_at_unix: now_unix(),
    };
    write_update_yaml(&state_root.join(AppUpdateTarget::CURRENT.installed()), &manifest)
}

fn write_pending_manifest(manifest: &PendingAppUpdateManifest) -> Result<(), String> {
    write_manifest_to(&pending_app_update_manifest_path()?, manifest)
}

fn read_manifest_from(path: &Path) -> Option<PendingAppUpdateManifest> {
    read_update_yaml(path).ok().flatten()
}

fn write_manifest_to(path: &Path, manifest: &PendingAppUpdateManifest) -> Result<(), String> {
    write_update_yaml(path, manifest)
}

fn request_json<T: for<'de> Deserialize<'de>>(
    url: &str,
    proxy_url: Option<&str>,
) -> Result<T, String> {
    let mut options = ClientOptions::new(USER_AGENT);
    options.proxy_url = proxy_url;
    options.connect_timeout = Duration::from_secs(10);
    options.read_timeout = Duration::from_secs(20);
    let client = async_http::build_client(options)?;
    async_http::block_on(async_http::get_json(&client, url, []))
}

fn request_text(url: &str, proxy_url: Option<&str>) -> Result<String, String> {
    let mut options = ClientOptions::new(USER_AGENT);
    options.proxy_url = proxy_url;
    options.connect_timeout = Duration::from_secs(10);
    options.read_timeout = Duration::from_secs(20);
    let client = async_http::build_client(options)?;
    async_http::block_on(async_http::get_text(&client, url, []))
        .map_err(|error| format!("Could not read response from {url}: {error}"))
}

/// A space check is advisory (other processes can allocate concurrently).
/// Do not create directories or delete existing data to satisfy it.
pub(super) fn require_disk_space(path: &Path, bytes: u64) -> Result<(), String> {
    #[cfg(windows)]
    {
        use std::os::windows::ffi::OsStrExt;
        use windows_sys::Win32::Storage::FileSystem::GetDiskFreeSpaceExW;
        let dir = path.ancestors().find(|p| p.is_dir()).ok_or("No existing update disk directory")?;
        let mut wide: Vec<u16> = dir.as_os_str().encode_wide().collect();
        if !wide.last().is_some_and(|c| *c == b'\\' as u16 || *c == b'/' as u16) { wide.push(b'\\' as u16); }
        wide.push(0);
        let mut available = 0u64;
        if unsafe { GetDiskFreeSpaceExW(wide.as_ptr(), &mut available, std::ptr::null_mut(), std::ptr::null_mut()) } == 0 {
            return Err(format!("Could not determine update disk space at {}: {}", dir.display(), std::io::Error::last_os_error()));
        }
        if available < bytes { return Err(format!("Insufficient update disk space at {}: need {bytes} bytes, available {available}", dir.display())); }
    }
    #[cfg(not(windows))]
    let _ = (path, bytes);
    Ok(())
}

/// Only materialize needed standalone executable files. Validate every
/// archive name, but never decompress unused files or recreate arbitrary
/// remote directory layouts. Bound actual writes by the declared size.
fn extract_selected_zip(
    zip_path: &Path,
    destination: &Path,
    wanted: &[&str],
    mut progress: impl FnMut(Option<u8>),
) -> Result<Vec<(String, String)>, String> {
    let reader = BufReader::new(File::open(zip_path).map_err(|e| format!("Could not open {}: {e}", zip_path.display()))?);
    let mut archive = zip::ZipArchive::new(reader).map_err(|e| format!("Could not read zip: {e}"))?;
    // The official component archives contain at most a modest number of
    // entries. This bounds metadata processing, not executable size.
    if archive.len() > 100_000 { return Err("Too many update archive entries".into()); }
    let mut selected: Vec<(usize, String, u64)> = Vec::new();
    let mut total = 0u64;
    for index in 0..archive.len() {
        let entry = archive.by_index(index).map_err(|e| format!("Could not read zip entry: {e}"))?;
        let name = entry.enclosed_name().ok_or("Unsafe update archive path")?;
        for part in name.components() {
            match part {
                std::path::Component::CurDir => {},
                std::path::Component::Normal(part) => super::download_workspace::validate_destination_name(part.to_str().ok_or("Non-Unicode update archive path")?)?,
                _ => return Err("Unsafe update archive component".into()),
            }
        }
        if entry.unix_mode().is_some_and(|mode| mode & 0o170000 == 0o120000) { return Err("Symbolic links are not supported in update archives".into()); }
        if entry.is_dir() { continue; }
        let leaf = name.file_name().and_then(|n| n.to_str()).ok_or("Empty update archive file path")?;
        let Some(target) = wanted.iter().copied().find(|n| n.eq_ignore_ascii_case(leaf)) else { continue; };
        if selected.iter().any(|(_, name, _)| name.eq_ignore_ascii_case(target)) { return Err(format!("Duplicate update executable: {target}")); }
        let size = entry.size();
        if size == 0 { return Err(format!("Empty update executable: {target}")); }
        total = total.checked_add(size).ok_or("Update extraction size overflow")?;
        selected.push((index, target.to_owned(), size));
    }
    if selected.is_empty() { return Err("No required executable in update archive".into()); }
    require_disk_space(destination, total)?;
    progress(Some(0));
    let mut written_total = 0u64;
    let mut last_percent = 0u8;
    let mut hashes = Vec::new();
    let mut buffer = vec![0u8; DOWNLOAD_BUFFER];
    for (index, name, size) in selected {
        let mut entry = archive.by_index(index).map_err(|e| e.to_string())?;
        let target = destination.join(&name);
        let mut hash = super::sha256::Sha256State::new();
        let mut output = OpenOptions::new().write(true).create_new(true).open(&target).map_err(|e| format!("Could not create {}: {e}", target.display()))?;
        let mut written = 0u64;
        loop {
            let n = entry.read(&mut buffer).map_err(|e| format!("Could not decompress update: {e}"))?;
            if n == 0 { break; }
            written = written.checked_add(n as u64).ok_or("Update extraction overflow")?;
            if written > size { return Err("Update archive exceeded its declared size".into()); }
            output.write_all(&buffer[..n]).map_err(|e| format!("Could not extract {}: {e}", target.display()))?;
            hash.update(&buffer[..n]);
            written_total = written_total.checked_add(n as u64).ok_or("Update extraction overflow")?;
            let percent = ((written_total as u128 * 100) / total as u128) as u8;
            if percent != last_percent { progress(Some(percent)); last_percent = percent; }
        }
        if written != size { return Err("Update archive executable size mismatch".into()); }
        output.sync_all().map_err(|e| format!("Could not sync {}: {e}", target.display()))?;
        hashes.push((name, hash.finalize_hex()));
    }
    Ok(hashes)
}


fn tool_path(tool: DependencyTool) -> PathBuf {
    tool_install::resolve_support_path(tool.default_portable_path())
}

fn portable_root_dir() -> PathBuf {
    tool_install::portable_root_dir()
}

fn current_exe_file_name() -> String {
    std::env::current_exe()
        .ok()
        .and_then(|path| {
            path.file_name()
                .map(|name| name.to_string_lossy().to_string())
        })
        .filter(|name| !name.is_empty())
        .unwrap_or_else(|| AppUpdateTarget::CURRENT.asset().to_owned())
}

fn now_unix() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|value| value.as_secs())
        .unwrap_or_default()
}

fn manifest_cache_dir() -> PathBuf {
    portable_root_dir().join("cache").join("manifest")
}

// Installed records and small recovery locators only; payloads belong in cache.
pub(crate) fn update_state_dir() -> PathBuf {
    portable_root_dir().join("data").join("manifest")
}

fn is_known_app_stage(stage: &Path, app_root: &Path) -> bool {
    super::component_update_workspace::owned_stage(stage, AppUpdateTarget::CURRENT.workspace(), app_root)
        || (AppUpdateTarget::CURRENT == AppUpdateTarget::Gui
            && stage == app_root.join("cache").join("temp").join("manifest").join("staged").join("app"))
}

fn is_known_app_backup(parent: &Path, stage: &Path, app_root: &Path) -> bool {
    (super::component_update_workspace::owned_stage(stage, AppUpdateTarget::CURRENT.workspace(), app_root) && parent == stage.join("backup"))
        || (AppUpdateTarget::CURRENT == AppUpdateTarget::Gui && parent == app_root.join("cache").join("manifest").join("backup"))
}

fn pending_app_update_manifest_path_at(app_root: &Path, target: AppUpdateTarget) -> Result<PathBuf, String> {
    let current = app_root.join("data").join("manifest").join(target.pending());
    if target == AppUpdateTarget::Host {
        validate_update_directory(current.parent().ok_or("Missing Host update recovery directory")?, true)?;
        return Ok(current);
    }
    let mut pending = None;
    for path in [current.clone(), app_root.join("cache").join("manifest").join("pending_app_update.yaml")] {
        validate_update_directory(path.parent().ok_or("Missing app update recovery directory")?, true)?;
        if plain_file_exists(&path)? {
            if pending.is_some() { return Err("Multiple pending app update manifests; preserving all".into()); }
            pending = Some(path);
        }
    }
    Ok(pending.unwrap_or(current))
}

fn pending_app_update_manifest_path() -> Result<PathBuf, String> {
    pending_app_update_manifest_path_at(&portable_root_dir(), AppUpdateTarget::CURRENT)
}

fn installed_app_version_manifest_path() -> PathBuf {
    update_state_dir().join(AppUpdateTarget::CURRENT.installed())
}

fn installed_component_manifest_path() -> PathBuf {
    update_state_dir().join("installed.yaml")
}
