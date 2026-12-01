use std::cmp::Ordering;
use std::fs::{self, File, OpenOptions};
use std::io::{BufReader, Read, Write};
use std::path::{Path, PathBuf};
use std::process::Command;
use std::sync::{Mutex, OnceLock, mpsc};

#[cfg(windows)]
use std::os::windows::process::CommandExt;
use std::thread;
use std::time::{Duration, SystemTime, UNIX_EPOCH};

use serde::{Deserialize, Serialize};

use super::app_instance_registry::{try_app_update_access, try_cache_cleanup_access};
use super::app_update_files::{ensure_update_directory, plain_file_exists, random_update_id, replace_target_executable, write_update_yaml};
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
            Self::App => "yt-dlp-gui",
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
            Self::App => "app",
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
    pub last_error: Option<String>,
}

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
    refresh_pending_app_entry(&mut snapshot);
    snapshot
}

fn reset_cached_remote_check_state_for_session(snapshot: &mut ComponentUpdateSnapshot) {
    snapshot.running = false;
    snapshot.message.clear();
    for entry in &mut snapshot.entries {
        reset_cached_entry_remote_check_state_for_session(entry);
    }
}

fn reset_cached_entry_remote_check_state_for_session(entry: &mut ComponentUpdateEntry) {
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
    if !app_self_update_disabled_for_custom_edition() {
        apply_pending_app_entry(snapshot.ensure_entry_mut(ManagedComponentId::App));
    }
}

fn apply_pending_app_entry(entry: &mut ComponentUpdateEntry) {
    let Some(manifest) = pending_app_update_manifest() else { return; };
    if std::env::current_exe().ok().as_ref() != Some(&manifest.target_exe) {
        return;
    }
    if manifest.state == PendingAppUpdateState::Failed
        && manifest.staged_sha256.as_ref().is_some_and(|hash| {
            sha256_hex_file(&manifest.staged_exe).ok().as_ref() != Some(hash)
        }) {
        // Invalid staged bytes must not prevent an ordinary new download.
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
        entry.message = manifest.last_error.unwrap_or_else(|| "downloaded; restart required".to_owned());
    }
}

pub fn save_component_update_cache(snapshot: &ComponentUpdateSnapshot) {
    // Persist only the history needed by About. Active transfers, remote
    // download URLs and release notes are transient and can be large.
    let mut history = snapshot.clone();
    history.running = false;
    history.message.clear();
    for entry in &mut history.entries {
        entry.latest_url = None;
        entry.release_notes_markdown = None;
        entry.progress = None;
        entry.total_size_bytes = None;
        entry.message.clear();
    }
    if let Ok(cache) = serde_yaml::to_value(&history) {
        if super::config::write_runtime_component_update_cache(&cache).is_ok() {
            // Only remove the legacy file after successful persistence into
            // the exe-named YAML; do not lose history on a failed save.
            let _ = fs::remove_file(legacy_component_update_state_path());
        }
    }
}

fn legacy_component_update_state_path() -> PathBuf {
    manifest_cache_dir().join("state.yaml")
}

fn read_component_update_history() -> ComponentUpdateSnapshot {
    if let Some(snapshot) = super::config::read_runtime_component_update_cache()
        .and_then(|value| serde_yaml::from_value::<ComponentUpdateSnapshot>(value).ok())
    {
        // The unified config already contains a usable snapshot; a leftover
        // standalone file is redundant and must not be imported later.
        let _ = fs::remove_file(legacy_component_update_state_path());
        return snapshot;
    }
    // One-time import of the old separate state.yaml from existing installs.
    // If writing the new YAML fails, keep the old file intact for the next run.
    let legacy_path = legacy_component_update_state_path();
    let Some(snapshot) = read_yaml_file::<ComponentUpdateSnapshot>(&legacy_path) else {
        return ComponentUpdateSnapshot::default();
    };
    save_component_update_cache(&snapshot);
    snapshot
}

pub fn pending_app_update_manifest() -> Option<PendingAppUpdateManifest> {
    read_yaml_file(&pending_app_update_manifest_path())
}

pub fn clear_pending_app_update_manifest() {
    let _ = fs::remove_file(pending_app_update_manifest_path());
}

pub fn app_self_update_disabled_for_custom_edition() -> bool {
    super::edition::current_exe_has_edition_manifest()
}

fn custom_edition_app_update_blocked_entry() -> ComponentUpdateEntry {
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
            !(app_self_update_disabled_for_custom_edition() && *id == ManagedComponentId::App)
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
    let mut snapshot = component_update_cache_snapshot(cache_root);
    snapshot.running = true;
    snapshot.message = match &action {
        ComponentUpdateAction::CheckAll => "checking updates".to_owned(),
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

    let result = match action {
        ComponentUpdateAction::CheckAll => {
            check_all_components(&mut snapshot, proxy_url.as_deref(), cache_root, &mut emit)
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
    save_component_update_cache(&snapshot);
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
        ComponentUpdateAction::CheckAll => "checking",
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
        ComponentUpdateAction::UpdateMany(ids) => deduplicate_component_ids(ids.clone()),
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
    if app_self_update_disabled_for_custom_edition() {
        snapshot
            .ensure_entry_mut(ManagedComponentId::App)
            .clone_from(&custom_edition_app_update_blocked_entry());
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
    if app_self_update_disabled_for_custom_edition() {
        snapshot
            .ensure_entry_mut(ManagedComponentId::App)
            .clone_from(&custom_edition_app_update_blocked_entry());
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
    let mut handles = Vec::new();
    for id in ids.iter().copied() {
        let proxy = proxy_url.map(str::to_owned);
        let cache_root = cache_root.to_path_buf();
        handles.push(thread::spawn(move || check_component(id, proxy.as_deref(), &cache_root)));
    }

    for handle in handles {
        let entry = handle
            .join()
            .map_err(|_| "update check worker panicked".to_owned())?;
        snapshot.ensure_entry_mut(entry.id).clone_from(&entry);
        emit(ComponentUpdateEvent::Snapshot(snapshot.clone()));
    }
    snapshot.message = "update check complete".to_owned();
    Ok(())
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
            !(app_self_update_disabled_for_custom_edition() && *id == ManagedComponentId::App)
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
        handles.push(thread::spawn(move || {
            let progress_event_tx = thread_tx.clone();
            let entry = update_component_to_entry_with_progress(id, proxy.as_deref(), &cache_root, |entry| {
                let _ = progress_event_tx.send(ParallelComponentUpdateEvent::Progress(entry));
            });
            let _ = thread_tx.send(ParallelComponentUpdateEvent::Finished(entry));
        }));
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

    for handle in handles {
        handle
            .join()
            .map_err(|_| "component update worker panicked".to_owned())?;
    }
    Ok(())
}

fn update_component_to_entry_with_progress(
    id: ManagedComponentId,
    proxy_url: Option<&str>,
    cache_root: &Path,
    mut progress: impl FnMut(ComponentUpdateEntry),
) -> ComponentUpdateEntry {
    let mut entry = check_component(id, proxy_url, cache_root);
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
        let remote = resolve_remote_release(id, proxy_url, cache_root)?;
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
        entry.latest_version = Some(remote_release_display_version(id, &remote));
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
                let staged_exe = stage_app_update(&downloaded, &remote)?;
                if let Err(error) = write_pending_app_manifest(&remote, staged_exe.clone()) {
                    if let Some(stage) = staged_exe.parent() {
                        if is_owned_app_stage(stage, &update_staged_dir()) {
                            let _ = fs::remove_dir_all(stage);
                        }
                    }
                    return Err(error);
                }
                entry.status = ComponentUpdateStatus::PendingRestart;
                entry.message = "downloaded; restart required".to_owned();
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
                    // Direct-latest fallback can carry an inferred *local*
                    // tag. Only a concrete release asset has an expected tag.
                    let expected_tag = (asset.url != YT_DLP_DIRECT_ASSET_URL)
                        .then_some(remote.tag.as_str());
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
                    if asset.url == YT_DLP_DIRECT_ASSET_URL {
                        entry.latest_version = Some(version.to_owned());
                    }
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
    if id == ManagedComponentId::App && app_self_update_disabled_for_custom_edition() {
        let entry = custom_edition_app_update_blocked_entry();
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
    save_component_update_cache(snapshot);
    emit(ComponentUpdateEvent::Snapshot(snapshot.clone()));
    Ok(())
}

fn check_component(id: ManagedComponentId, proxy_url: Option<&str>, cache_root: &Path) -> ComponentUpdateEntry {
    if id == ManagedComponentId::App && app_self_update_disabled_for_custom_edition() {
        return custom_edition_app_update_blocked_entry();
    }

    let mut entry = ComponentUpdateEntry::new(id);
    entry.status = ComponentUpdateStatus::Checking;
    entry.ownership = component_ownership(id);
    entry.local_version = local_component_version(id, cache_root);

    if entry.ownership == ComponentOwnership::Missing {
        entry.status = ComponentUpdateStatus::Missing;
    }

    match resolve_remote_release(id, proxy_url, cache_root) {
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
            entry.latest_version = Some(remote_release_display_version(id, &remote));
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
        }
        Err(error) => {
            entry.status = ComponentUpdateStatus::Failed;
            entry.message = error;
        }
    }

    if id == ManagedComponentId::App {
        apply_pending_app_entry(&mut entry);
    }

    entry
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
        tag: remote.tag.clone(), name: None,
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

#[cfg(test)]
mod passive_release_tests {
    use super::*;

    #[test]
    fn checksums_require_the_exact_named_asset() {
        let a = "a".repeat(64);
        let b = "b".repeat(64);
        assert_eq!(strict_yt_dlp_checksum(&format!("{a}  yt-dlp.exe\n{b}  yt-dlp_x86.exe")), Some(a.clone()));
        assert_eq!(strict_yt_dlp_checksum(&format!("{a} *yt-dlp.exe")), Some(a.clone()));
        assert!(strict_yt_dlp_checksum(&a).is_none());
        assert!(strict_yt_dlp_checksum(&format!("{a}  yt-dlp_x86.exe")).is_none());
        assert!(strict_yt_dlp_checksum(&format!("{a} yt-dlp.exe\n{b} yt-dlp.exe")).is_none());
    }

    #[test]
    fn passive_release_requires_complete_stable_identity() {
        let mut old = PassiveYtDlpRelease { tag: "2026.11.23".into(), asset_id: 1,
            asset_size: 12, asset_updated_at: "2026-11-23".into(), sha256: "a".repeat(64) };
        let mut new = old.clone();
        new.tag = "2026.11.24".into();
        assert!(new.strictly_newer_than(&old));
        assert!(!old.strictly_newer_than(&old));
        assert!(!old.strictly_newer_than(&new));
        assert!(old.matches_bytes(&"A".repeat(64), 12));
        assert!(!old.matches_bytes(&"a".repeat(64), 13));
        old.tag = "../nightly".into();
        assert!(old.asset().is_none());
        assert!(!new.strictly_newer_than(&old));
        new.sha256.clear();
        assert!(new.version().is_none());
    }
}

fn resolve_remote_release(
    id: ManagedComponentId,
    proxy_url: Option<&str>,
    cache_root: &Path,
) -> Result<RemoteRelease, String> {
    match id {
        ManagedComponentId::App => {
            github_latest_release(id, APP_OWNER, APP_REPO, proxy_url, select_app_asset)
        }
        ManagedComponentId::YtDlp => resolve_release_with_direct_asset_fallback(id, cache_root, || {
            github_latest_release(id, "yt-dlp", "yt-dlp", proxy_url, |asset| {
                asset.name.eq_ignore_ascii_case(YT_DLP_ASSET_NAME)
            })
        }),
        ManagedComponentId::GalleryDl => resolve_release_with_direct_asset_fallback(id, cache_root, || {
            codeberg_latest_release(id, "mikf", "gallery-dl", proxy_url, |asset| {
                asset.name.eq_ignore_ascii_case(GALLERY_DL_ASSET_NAME)
            })
        }),
        ManagedComponentId::Ffmpeg => resolve_release_with_direct_asset_fallback(id, cache_root, || {
            github_latest_release_required_asset(id, "BtbN", "FFmpeg-Builds", proxy_url, |asset| {
                asset.name.eq_ignore_ascii_case(FFMPEG_ASSET_NAME)
            })
        }),
        ManagedComponentId::Deno => resolve_release_with_direct_asset_fallback(id, cache_root, || {
            github_latest_release(id, "denoland", "deno", proxy_url, |asset| {
                asset.name.eq_ignore_ascii_case(DENO_ASSET_NAME)
            })
        }),
        ManagedComponentId::Aria2c => {
            github_latest_release(id, "aria2", "aria2", proxy_url, |asset| {
                let name = asset.name.to_ascii_lowercase();
                name.contains("win-64bit") && name.ends_with(".zip")
            })
        }
    }
}

fn resolve_release_with_direct_asset_fallback(
    id: ManagedComponentId,
    cache_root: &Path,
    resolve: impl FnOnce() -> Result<RemoteRelease, String>,
) -> Result<RemoteRelease, String> {
    resolve().or_else(|error| direct_latest_asset_release(id, cache_root).ok_or(error))
}

fn direct_latest_asset_release(id: ManagedComponentId, cache_root: &Path) -> Option<RemoteRelease> {
    let provider = component_update_provider(id);
    let release_url = provider.direct_release_url?;
    let asset_name = provider.asset_name?;
    let asset_url = provider.direct_asset_url?;
    Some(RemoteRelease {
        tag: direct_latest_release_tag(id, cache_root),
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

fn direct_latest_release_tag(id: ManagedComponentId, cache_root: &Path) -> String {
    if component_release_tag_can_be_inferred_from_local_version(id) {
        if let Some(version) =
            local_component_version(id, cache_root).filter(|version| !version.trim().is_empty())
        {
            return version;
        }
    }

    "latest".to_owned()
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
    let asset = release
        .assets
        .iter()
        .find(|asset| select_asset(asset))
        .or_else(|| {
            // Never substitute an arbitrary ZIP/EXE for the application: a
            // mismatched asset will download successfully but fail to stage.
            (id != ManagedComponentId::App)
                .then(|| {
                    release
                        .assets
                        .iter()
                        .find(|asset| asset.name.ends_with(".zip") || asset.name.ends_with(".exe"))
                })
                .flatten()
        })
        .map(|asset| release_asset_from_api(id, &release.assets, asset, proxy_url));
    Ok(RemoteRelease {
        tag: release.tag_name,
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
    let asset = release
        .assets
        .iter()
        .find(|asset| select_asset(asset))
        .map(|asset| release_asset_from_api(id, &release.assets, asset, proxy_url))
        .ok_or_else(|| format!("release asset not found for {owner}/{repo}"))?;

    Ok(RemoteRelease {
        tag: release.tag_name,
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
        if let Some(hash) = parse_sha256_checksum_for_asset(&text, &asset.name) {
            return Some(hash);
        }
    }

    for url in checksum_sidecar_urls(&asset.browser_download_url) {
        let Ok(text) = request_text(&url, proxy_url) else {
            continue;
        };
        if let Some(hash) = parse_sha256_checksum_for_asset(&text, &asset.name) {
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

fn parse_sha256_checksum_for_asset(text: &str, asset_name: &str) -> Option<String> {
    let wanted_name = asset_name.to_ascii_lowercase();
    let mut first_hash = None;
    let mut hash_count = 0usize;
    for line in text.lines() {
        let line = line.trim();
        if line.is_empty() || line.starts_with('#') {
            continue;
        }
        let mut line_hash = None;
        let mut mentions_asset = false;
        for token in line.split_whitespace() {
            let cleaned = token
                .trim_start_matches('*')
                .trim_matches(|ch: char| ch == '(' || ch == ')' || ch == ':');
            if is_sha256_hex(cleaned) {
                hash_count = hash_count.saturating_add(1);
                line_hash = Some(cleaned.to_ascii_lowercase());
                if first_hash.is_none() {
                    first_hash = line_hash.clone();
                }
                continue;
            }
            let normalized = cleaned.replace('\\', "/").to_ascii_lowercase();
            if normalized == wanted_name || normalized.ends_with(&format!("/{wanted_name}")) {
                mentions_asset = true;
            }
        }
        if mentions_asset {
            if let Some(hash) = line_hash {
                return Some(hash);
            }
        }
    }

    (hash_count == 1).then_some(first_hash).flatten()
}

fn is_sha256_hex(value: &str) -> bool {
    value.len() == 64 && value.bytes().all(|byte| byte.is_ascii_hexdigit())
}

fn select_app_asset(asset: &GithubReleaseAsset) -> bool {
    let name = asset.name.to_ascii_lowercase();
    // The official release publishes `yt-dlp-gui.exe` without an architecture
    // suffix. Do not fall back to the accompanying `extension.zip`, which is
    // not an application update and cannot be staged as the executable.
    if name == "yt-dlp-gui.exe" {
        return true;
    }
    (name.contains("yt-dlp-gui") || name.contains("yt_dlp_gui"))
        && (name.contains("windows") || name.contains("win"))
        && (name.contains("x64") || name.contains("x86_64") || name.contains("amd64"))
        && (name.ends_with(".zip") || name.ends_with(".exe"))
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
    read_installed_component_manifest()
        .entries
        .into_iter()
        .find(|entry| entry.id == id)
}

fn read_installed_component_manifest() -> InstalledComponentManifest {
    let path = installed_component_manifest_path();
    if path.exists() {
        read_yaml_file(&path).unwrap_or_default()
    } else {
        read_yaml_file(&manifest_cache_dir().join("installed.yaml")).unwrap_or_default()
    }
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

    let mut manifest = read_installed_component_manifest();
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
    if !tool_install::dependency_tool_is_available(tool, &path.display().to_string()) {
        return ComponentOwnership::Missing;
    }
    let root = canonical_or_original(portable_root_dir());
    let resolved = canonical_or_original(path);
    if resolved.starts_with(root.join("tools")) {
        ComponentOwnership::ManagedPortable
    } else {
        ComponentOwnership::External
    }
}

fn local_component_version(id: ManagedComponentId, cache_root: &Path) -> Option<String> {
    if let Some(tool) = id.as_dependency_tool() {
        return probe_dependency_tool_version(tool, tool.default_portable_path(), cache_root);
    }
    current_app_build_version()
}

/// Shared version probe for the managed release worker and an explicitly
/// selected executable. Call from a worker thread, never inside egui paint.
pub fn probe_dependency_tool_version(
    tool: DependencyTool,
    configured_path: &str,
    cache_root: &Path,
) -> Option<String> {
    let path = tool_install::resolve_support_path(configured_path);
    match tool {
        DependencyTool::YtDlp | DependencyTool::GalleryDl => {
            command_first_line(path, &["--version"], cache_root)
        }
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

pub(super) fn probe_passive_yt_dlp_version(path: &Path, cache_root: &Path, permitted: &dyn Fn() -> bool) -> Option<String> {
    command_first_line_with_admission(path.to_path_buf(), &["--ignore-config", "--version"], cache_root,
        || super::passive_use_events::try_maintenance_probe_admission(permitted))
}

fn command_first_line_with_admission<T>(path: PathBuf, args: &[&str], cache_root: &Path,
    before_spawn: impl FnOnce() -> std::io::Result<T>) -> Option<String> {
    if !path.is_file() {
        return None;
    }
    let _cache_access = super::app_instance_registry::lock_background_cache_access().ok()?;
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
    let headers = (existing > 0)
        .then(|| vec![("Range".to_owned(), format!("bytes={existing}-"))])
        .unwrap_or_default();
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

    let response_length = response.content_length();
    let append = status == 206;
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
        file.write_all(&chunk)
            .map_err(|error| format!("Could not write {}: {error}", part_path.display()))?;
        downloaded = downloaded.saturating_add(chunk.len() as u64);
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
    let Some(expected) = asset
        .checksum_sha256
        .as_deref()
        .map(str::trim)
        .filter(|value| is_sha256_hex(value))
    else {
        return Ok(());
    };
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

    if !release_asset_has_complete_resume_identity(asset) {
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
) -> Result<PathBuf, String> {
    let root = update_staged_dir();
    ensure_update_directory(&root)?;
    let staged_dir = root.join(format!("app-{}", random_update_id()?));
    fs::create_dir(&staged_dir).map_err(|e| format!("Could not create app staging directory: {e}"))?;
    let result = (|| -> Result<PathBuf, String> {
        let staged_exe = staged_dir.join(current_exe_file_name());
        if downloaded.file_name.to_ascii_lowercase().ends_with(".zip") {
            extract_zip(&downloaded.path, &staged_dir)?;
            let found = find_file_recursive(&staged_dir, &current_exe_file_name())
                .or_else(|| find_file_recursive(&staged_dir, "yt-dlp-gui.exe"))
                .ok_or_else(|| "new app executable not found in release archive".to_owned())?;
            if found != staged_exe {
                fs::copy(&found, &staged_exe)
                    .map_err(|error| format!("Could not stage app executable: {error}"))?;
            }
        } else {
            fs::copy(&downloaded.path, &staged_exe)
                .map_err(|error| format!("Could not stage app executable: {error}"))?;
        }
        if !staged_exe.is_file() {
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
    let target_exe = std::env::current_exe()
        .map_err(|error| format!("Could not resolve current exe: {error}"))?;
    let backup_exe = update_backup_dir().join(format!(
        "{}.old.exe",
        target_exe
            .file_stem()
            .and_then(|value| value.to_str())
            .unwrap_or("yt-dlp-gui")
    ));
    let manifest = PendingAppUpdateManifest {
        state: PendingAppUpdateState::DownloadedStaged,
        version: remote.tag.clone(),
        staged_sha256: Some(sha256_hex_file(&staged_exe)?),
        staged_exe,
        target_exe,
        backup_exe,
        release_url: remote.url.clone(),
        downloaded_at_unix: now_unix(),
        attempt_count: 0,
        last_error: None,
    };
    write_pending_manifest(&manifest)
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
    fs::create_dir_all(&install_dir)
        .map_err(|error| format!("Could not create {}: {error}", install_dir.display()))?;

    let stage = workspace.new_stage()?;
    let apply_dir = stage.join("apply");
    fs::create_dir(&apply_dir).map_err(|error| format!("Could not create {}: {error}", apply_dir.display()))?;
    let required_files = required_tool_file_names(id, tool);

    if downloaded.file_name.to_ascii_lowercase().ends_with(".zip") {
        let extract_dir = stage.join("extract");
        fs::create_dir(&extract_dir).map_err(|error| format!("Could not create {}: {error}", extract_dir.display()))?;
        extract_zip_with_progress(&downloaded.path, &extract_dir, |percent| {
            progress(percent);
        })?;
        for file_name in required_files.iter().copied() {
            stage_required_file(&extract_dir, file_name, &apply_dir.join(file_name))?;
        }
    } else {
        progress(Some(0));
        let destination = apply_dir.join(tool.executable_name());
        copy_file_to_path(&downloaded.path, &destination)?;
    }

    promote_staged_tool_files(id, &apply_dir, &install_dir, &required_files, cache_root)?;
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

fn stage_required_file(root: &Path, file_name: &str, destination: &Path) -> Result<(), String> {
    let source = find_file_recursive(root, file_name)
        .ok_or_else(|| format!("{file_name} not found in staged archive"))?;
    copy_file_to_path(&source, destination)
}

fn copy_file_to_path(source: &Path, destination: &Path) -> Result<(), String> {
    if let Some(parent) = destination.parent() {
        fs::create_dir_all(parent)
            .map_err(|error| format!("Could not create {}: {error}", parent.display()))?;
    }
    fs::copy(&source, destination).map_err(|error| {
        format!(
            "Could not install {} to {}: {error}",
            source.display(),
            destination.display()
        )
    })?;
    Ok(())
}

fn promote_staged_tool_files(
    id: ManagedComponentId,
    staged_dir: &Path,
    install_dir: &Path,
    file_names: &[&str],
    cache_root: &Path,
) -> Result<(), String> {
    for file_name in file_names {
        let source = staged_dir.join(file_name);
        if !source.is_file() {
            return Err(format!(
                "staged tool file was not created: {}",
                source.display()
            ));
        }
    }

    let backup_dir = staged_dir.join("backup-existing");
    reset_dir(&backup_dir)?;
    let mut backed_up = Vec::new();
    for file_name in file_names {
        let destination = install_dir.join(file_name);
        if destination.is_file() {
            let backup = backup_dir.join(file_name);
            copy_file_to_path(&destination, &backup)?;
            backed_up.push((destination, Some(backup)));
        } else {
            backed_up.push((destination, None));
        }
    }

    for file_name in file_names {
        let source = staged_dir.join(file_name);
        let destination = install_dir.join(file_name);
        if let Err(error) = copy_file_to_path(&source, &destination) {
            rollback_promoted_tool_files(&backed_up);
            return Err(error);
        }
    }

    if let Err(error) = verify_managed_tool_installation(id, cache_root) {
        rollback_promoted_tool_files(&backed_up);
        return Err(error);
    }

    Ok(())
}

fn verify_managed_tool_installation(id: ManagedComponentId, cache_root: &Path) -> Result<(), String> {
    let Some(tool) = id.as_dependency_tool() else {
        return Err("component is not a dependency tool".to_owned());
    };
    let path = tool_path(tool);
    if !tool_install::dependency_tool_is_available(tool, &path.display().to_string()) {
        return Err(format!(
            "{} executable did not pass availability check",
            id.label()
        ));
    }
    let Some(version) = local_component_version(id, cache_root).filter(|version| !version.trim().is_empty())
    else {
        return Err(format!(
            "{} executable did not report a usable version",
            id.label()
        ));
    };

    if id == ManagedComponentId::Ffmpeg {
        let ffprobe_path = tool_path(DependencyTool::Ffmpeg)
            .parent()
            .map(|parent| parent.join("ffprobe.exe"))
            .unwrap_or_else(|| {
                portable_root_dir()
                    .join("tools")
                    .join("ffmpeg")
                    .join("ffprobe.exe")
            });
        if !ffprobe_path.is_file() {
            return Err("FFmpeg install is incomplete: ffprobe.exe was not found".to_owned());
        }
        let Some(ffprobe_version) = command_first_line(ffprobe_path, &["-version"], cache_root)
            .and_then(|line| line.split_whitespace().nth(2).map(str::to_owned))
            .filter(|version| !version.trim().is_empty())
        else {
            return Err(
                "FFmpeg install is incomplete: ffprobe.exe did not report a version".to_owned(),
            );
        };
        // Both executables come from the same archive. An unrecognized date
        // is not proof of a match; compare the actual reported build token.
        if version != ffprobe_version {
            return Err("FFmpeg install is inconsistent: ffmpeg.exe and ffprobe.exe report different versions".to_owned());
        }
    }

    Ok(())
}

fn rollback_promoted_tool_files(backed_up: &[(PathBuf, Option<PathBuf>)]) {
    for (destination, backup) in backed_up {
        if let Some(backup) = backup {
            if backup.is_file() {
                let _ = copy_file_to_path(backup, destination);
            }
        } else {
            let _ = fs::remove_file(destination);
        }
    }
}

fn prepare_update_runner() -> Result<PathBuf, String> {
    let source = std::env::current_exe()
        .map_err(|error| format!("Could not resolve updater runner executable: {error}"))?;
    if !source.is_file() {
        return Err(format!(
            "Updater runner source executable was not found: {}",
            source.display()
        ));
    }

    let runner_dir = update_runner_dir();
    ensure_update_directory(&runner_dir)?;
    let runner_exe = runner_dir.join(format!("runner-{}.exe", random_update_id()?));
    fs::copy(&source, &runner_exe).map_err(|error| {
        format!(
            "Could not prepare updater runner {} from {}: {error}",
            runner_exe.display(),
            source.display()
        )
    })?;
    Ok(runner_exe)
}

pub fn launch_pending_app_update(restart: bool) -> Result<(), String> {
    if app_self_update_disabled_for_custom_edition() {
        return Err("App self-update is disabled for Custom Edition.".to_owned());
    }
    let _update_access = try_component_update_access()?;
    let _registration_gate = try_cache_cleanup_access().map_err(|e| format!("Cannot apply app update: {e}"))?;
    let mut manifest = pending_app_update_manifest()
        .ok_or_else(|| "No pending app update was found.".to_owned())?;
    if !app_update_release_is_newer(current_app_build_version().as_deref(), &manifest.version) {
        return Err("Staged App update is not newer than the running build; refusing to replace the EXE.".to_owned());
    }
    launch_update_runner(&mut manifest, restart)
}

fn launch_update_runner(manifest: &mut PendingAppUpdateManifest, restart: bool) -> Result<(), String> {
    let app_root = portable_root_dir();
    let manifest_path = pending_app_update_manifest_path();
    let current_exe = std::env::current_exe().map_err(|e| format!("Could not resolve current exe: {e}"))?;
    if manifest.target_exe != current_exe || !plain_file_exists(&manifest.staged_exe)? {
        return Err("Pending app update target or staged executable is invalid".to_owned());
    }
    let staged_hash = sha256_hex_file(&manifest.staged_exe)?;
    if manifest.staged_sha256.as_ref().is_some_and(|hash| hash != &staged_hash) {
        let error = "Staged app update checksum has changed; check for updates again to download it.".to_owned();
        manifest.state = PendingAppUpdateState::Failed;
        manifest.last_error = Some(error.clone());
        write_manifest_to(&manifest_path, manifest)?;
        return Err(error);
    }
    manifest.staged_sha256 = Some(staged_hash);
    let runner_exe = prepare_update_runner()?;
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
    if app_self_update_disabled_for_custom_edition() {
        return Ok(false);
    }
    let Ok(_update_access) = try_component_update_access() else { return Ok(false); };
    let Ok(_registration_gate) = try_cache_cleanup_access() else { return Ok(false); };
    let Some(mut manifest) = pending_app_update_manifest() else { return Ok(false); };
    if !matches!(manifest.state, PendingAppUpdateState::ApplyRequested | PendingAppUpdateState::Applying) {
        return Ok(false);
    }
    if !manifest.staged_exe.is_file() {
        return Ok(false);
    }
    let current_exe = std::env::current_exe().map_err(|e| format!("Could not resolve current exe: {e}"))?;
    if current_exe != manifest.target_exe { return Ok(false); }
    // A crash after promotion but before the manifest commit can leave
    // Applying on disk. The running binary is already the exact staged
    // update, so finish the state commit here without another restart.
    let staged_hash = match manifest.staged_sha256.clone() {
        Some(hash) => Some(hash),
        None => sha256_hex_file(&manifest.staged_exe).ok(),
    };
    if let Some(hash) = staged_hash.filter(|hash| {
        sha256_hex_file(&current_exe).ok().as_ref() == Some(hash)
    }) {
        manifest.staged_sha256 = Some(hash);
        if !manifest.version.trim().is_empty() {
            write_installed_app_version_at(&update_state_dir(), &manifest.version)?;
        }
        manifest.state = PendingAppUpdateState::Applied;
        manifest.last_error = None;
        write_pending_manifest(&manifest)?;
        return Ok(false);
    }
    if !app_update_release_is_newer(current_app_build_version().as_deref(), &manifest.version) {
        return Ok(false);
    }
    if manifest.attempt_count >= MAX_AUTOMATIC_APPLY_ATTEMPTS {
        manifest.state = PendingAppUpdateState::Failed;
        manifest.last_error = Some("Automatic update retry limit reached; use About to retry.".to_owned());
        write_pending_manifest(&manifest)?;
        return Ok(false);
    }
    launch_update_runner(&mut manifest, true)?;
    Ok(true)
}

pub fn run_apply_update(args: ApplyUpdateArgs) -> Result<(), String> {
    // Wait for actual process termination, then acquire the *original*
    // installation's registration gate and component update lock. A GUI or
    // Native Host that wins the startup race makes this apply fail safely.
    wait_for_parent_exit(args.parent_pid)?;
    let _registration_gate = try_app_update_access(&args.app_root)
        .map_err(|e| format!("Cannot acquire app update access: {e}"))?;
    let _update_access = try_component_update_access_at(&args.app_root)?;
    let state_root = args.app_root.join("data").join("manifest");
    let legacy_root = args.app_root.join("cache").join("manifest");
    if args.manifest != state_root.join("pending_app_update.yaml")
        && args.manifest != legacy_root.join("pending_app_update.yaml") {
        return Err("Unexpected pending app update manifest path".to_owned());
    }
    let mut manifest = read_manifest_from(&args.manifest)
        .ok_or_else(|| "Pending app update manifest is missing or invalid".to_owned())?;
    if manifest.state != PendingAppUpdateState::ApplyRequested
        || manifest.attempt_count != args.attempt
        || manifest.target_exe != args.target_exe
        || manifest.staged_exe != args.staged_exe
        || manifest.backup_exe != args.backup_exe {
        return Err("Pending app update changed before apply".to_owned());
    }
    let expected_hash = manifest.staged_sha256.clone()
        .ok_or_else(|| "Pending app update checksum is missing".to_owned())?;
    // Never accept paths that point outside the known updater directories.
    let legacy_stage = args.app_root.join("cache").join("temp").join("manifest").join("staged");
    let stage_parent = args.staged_exe.parent().ok_or("Staged executable has no parent")?;
    if !is_owned_app_stage(stage_parent, &state_root.join("staged"))
        && stage_parent != legacy_stage.join("app").as_path() {
        return Err("Unexpected staged executable directory".to_owned());
    }
    if args.backup_exe.parent() != Some(state_root.join("backup").as_path())
        && args.backup_exe.parent() != Some(legacy_root.join("backup").as_path()) {
        return Err("Unexpected backup executable directory".to_owned());
    }
    #[cfg(not(debug_assertions))]
    if args.target_exe.parent() != Some(args.app_root.as_path()) {
        return Err("Unexpected target executable directory".to_owned());
    }
    ensure_update_directory(stage_parent)?;
    if !plain_file_exists(&args.staged_exe)? || sha256_hex_file(&args.staged_exe)? != expected_hash {
        let error = "Staged executable is missing or its checksum has changed".to_owned();
        manifest.state = PendingAppUpdateState::Failed;
        manifest.last_error = Some(error.clone());
        write_manifest_to(&args.manifest, &manifest)?;
        return Err(error);
    }
    manifest.state = PendingAppUpdateState::Applying;
    write_manifest_to(&args.manifest, &manifest)?;

    let replace_started = std::time::Instant::now();
    loop {
        match replace_target_executable(&args.target_exe, &args.staged_exe, &args.backup_exe, &expected_hash) {
            Ok(()) => break,
            Err(error) => {
                if replace_started.elapsed() >= APPLY_WAIT_TIMEOUT {
                    manifest.state = PendingAppUpdateState::Failed;
                    manifest.last_error = Some(error.clone());
                    let _ = write_manifest_to(&args.manifest, &manifest);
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
    if args.restart {
        let mut command = Command::new(&args.target_exe);
        if let Some(parent) = args.target_exe.parent() { command.current_dir(parent); }
        spawn_hidden(command).map_err(|e| format!("Could not restart updated app: {e}"))?;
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
    let Ok(_registration_gate) = try_cache_cleanup_access() else { return; };
    let Some(manifest) = pending_app_update_manifest() else { return; };
    if manifest.state != PendingAppUpdateState::Applied { return; }
    // Only remove the stage named by the committed manifest, not any other
    // staged version. Legacy directories are recognized for existing installs.
    let Some(stage) = manifest.staged_exe.parent() else { return; };
    let legacy_stage = legacy_manifest_temp_dir().join("staged").join("app");
    if is_owned_app_stage(stage, &update_staged_dir()) || stage == legacy_stage.as_path() {
        // Do not discard the only staged recovery file if the installed EXE
        // does not match the committed update (for example a manual rollback).
        if let Some(hash) = manifest.staged_sha256.as_ref() {
            if sha256_hex_file(&manifest.target_exe).ok().as_ref() != Some(hash) { return; }
        }
        if stage.exists() && (ensure_update_directory(stage).is_err() || fs::remove_dir_all(stage).is_err()) {
            return;
        }
        let runner = update_runner_dir();
        if runner.exists() && cleanup_app_update_runners(&runner).is_err() {
            // Windows may still hold the just-exited runner image. Retry on
            // a later startup rather than forgetting the cleanup obligation.
            return;
        }
        clear_pending_app_update_manifest();
    }
}

fn cleanup_app_update_runners(root: &Path) -> Result<(), String> {
    ensure_update_directory(root)?;
    for entry in fs::read_dir(root).map_err(|e| e.to_string())? {
        let path = entry.map_err(|e| e.to_string())?.path();
        let recognized = path.file_name().and_then(|name| name.to_str())
            .and_then(|name| name.strip_prefix("runner-"))
            .and_then(|name| name.strip_suffix(".exe"))
            .is_some_and(|id| id.len() == 32 && id.bytes().all(|b| b.is_ascii_hexdigit()));
        if recognized && plain_file_exists(&path)? {
            fs::remove_file(&path).map_err(|e| e.to_string())?;
        }
    }
    // An unrelated entry is not ours to delete. Removing an empty folder is optional.
    let _ = fs::remove_dir(root);
    Ok(())
}

fn is_owned_app_stage(path: &Path, root: &Path) -> bool {
    path.parent() == Some(root) && path.file_name().and_then(|name| name.to_str())
        .and_then(|name| name.strip_prefix("app-"))
        .is_some_and(|id| id.len() == 32 && id.bytes().all(|b| b.is_ascii_hexdigit()))
}

fn installed_app_version() -> Option<String> {
    let path = installed_app_version_manifest_path();
    let manifest = if path.exists() {
        read_yaml_file::<InstalledAppVersionManifest>(&path)?
    } else {
        read_yaml_file::<InstalledAppVersionManifest>(&manifest_cache_dir().join("installed_app_version.yaml"))?
    };
    let version = manifest.version.trim();
    (!version.is_empty()).then(|| version.to_owned())
}

fn write_installed_app_version_at(state_root: &Path, version: &str) -> Result<(), String> {
    let manifest = InstalledAppVersionManifest {
        version: version.to_owned(),
        installed_at_unix: now_unix(),
    };
    write_update_yaml(&state_root.join("installed_app_version.yaml"), &manifest)
}

fn write_pending_manifest(manifest: &PendingAppUpdateManifest) -> Result<(), String> {
    write_manifest_to(&pending_app_update_manifest_path(), manifest)
}

fn read_manifest_from(path: &Path) -> Option<PendingAppUpdateManifest> {
    read_yaml_file(path)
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

fn extract_zip(zip_path: &Path, destination: &Path) -> Result<(), String> {
    extract_zip_with_progress(zip_path, destination, |_| {})
}

fn extract_zip_with_progress(
    zip_path: &Path,
    destination: &Path,
    mut progress: impl FnMut(Option<u8>),
) -> Result<(), String> {
    fs::create_dir_all(destination)
        .map_err(|error| format!("Could not create {}: {error}", destination.display()))?;
    let file = File::open(zip_path)
        .map_err(|error| format!("Could not open {}: {error}", zip_path.display()))?;
    let reader = BufReader::new(file);
    let mut archive =
        zip::ZipArchive::new(reader).map_err(|error| format!("Could not read zip: {error}"))?;
    let total = archive.len().max(1);
    progress(Some(0));
    for index in 0..archive.len() {
        let mut entry = archive
            .by_index(index)
            .map_err(|error| format!("Could not read zip entry: {error}"))?;
        let Some(enclosed_name) = entry.enclosed_name() else {
            continue;
        };
        let target = destination.join(enclosed_name);
        if entry.is_dir() {
            fs::create_dir_all(&target)
                .map_err(|error| format!("Could not create {}: {error}", target.display()))?;
        } else {
            if let Some(parent) = target.parent() {
                fs::create_dir_all(parent)
                    .map_err(|error| format!("Could not create {}: {error}", parent.display()))?;
            }
            let mut output = File::create(&target)
                .map_err(|error| format!("Could not create {}: {error}", target.display()))?;
            let mut buffer = [0u8; DOWNLOAD_BUFFER];
            loop {
                let read = entry
                    .read(&mut buffer)
                    .map_err(|error| format!("Could not read zip entry: {error}"))?;
                if read == 0 {
                    break;
                }
                output
                    .write_all(&buffer[..read])
                    .map_err(|error| format!("Could not extract {}: {error}", target.display()))?;
            }
        }
        progress(Some((((index + 1) * 100) / total).min(100) as u8));
    }
    Ok(())
}

fn find_file_recursive(root: &Path, file_name: &str) -> Option<PathBuf> {
    let entries = fs::read_dir(root).ok()?;
    for entry in entries.flatten() {
        let path = entry.path();
        if path.is_file()
            && path
                .file_name()
                .and_then(|name| name.to_str())
                .is_some_and(|name| name.eq_ignore_ascii_case(file_name))
        {
            return Some(path);
        }
        if path.is_dir() {
            if let Some(found) = find_file_recursive(&path, file_name) {
                return Some(found);
            }
        }
    }
    None
}

fn reset_dir(path: &Path) -> Result<(), String> {
    let _ = fs::remove_dir_all(path);
    fs::create_dir_all(path)
        .map_err(|error| format!("Could not create {}: {error}", path.display()))
}

fn tool_path(tool: DependencyTool) -> PathBuf {
    tool_install::resolve_support_path(tool.default_portable_path())
}

fn portable_root_dir() -> PathBuf {
    tool_install::portable_root_dir()
}

fn canonical_or_original(path: PathBuf) -> PathBuf {
    path.canonicalize().unwrap_or(path)
}

fn current_exe_file_name() -> String {
    std::env::current_exe()
        .ok()
        .and_then(|path| {
            path.file_name()
                .map(|name| name.to_string_lossy().to_string())
        })
        .filter(|name| !name.is_empty())
        .unwrap_or_else(|| "yt-dlp-gui.exe".to_owned())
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

fn legacy_manifest_temp_dir() -> PathBuf {
    tool_install::portable_temp_cache_dir().join("manifest")
}

// Pending app installation is durable state, not disposable temporary data.
pub(crate) fn update_state_dir() -> PathBuf {
    portable_root_dir().join("data").join("manifest")
}

fn update_staged_dir() -> PathBuf {
    update_state_dir().join("staged")
}

fn update_runner_dir() -> PathBuf {
    update_state_dir().join("runner")
}

fn update_backup_dir() -> PathBuf {
    update_state_dir().join("backup")
}

fn pending_app_update_manifest_path() -> PathBuf {
    let current = update_state_dir().join("pending_app_update.yaml");
    let legacy = manifest_cache_dir().join("pending_app_update.yaml");
    if !current.exists() && legacy.exists() { legacy } else { current }
}

fn installed_app_version_manifest_path() -> PathBuf {
    update_state_dir().join("installed_app_version.yaml")
}

fn installed_component_manifest_path() -> PathBuf {
    update_state_dir().join("installed.yaml")
}

