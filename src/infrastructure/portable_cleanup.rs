use std::fs;
use std::path::{Path, PathBuf};
use std::time::{Duration, SystemTime};

use super::component_update::{
    PendingAppUpdateManifest, PendingAppUpdateState,
    pending_app_update_manifest,
};
use super::runtime_paths::{
    cache_metadata_is_link, legacy_cache_cleanup_root, managed_cache_cleanup_root, plain_cache_directory,
};
use super::{AppConfig, ToolPaths, resolve_output_dir, resolve_tool_path};
use super::queue_store::{queue_snapshot_path, read_queue_snapshot};
use crate::domain::queue_snapshot::QueueSnapshot;

const TRANSIENT_STALE_AGE: Duration = Duration::from_secs(24 * 60 * 60);
const APP_UPDATE_BACKUP_STALE_AGE: Duration = Duration::from_secs(7 * 24 * 60 * 60);
const YT_DLP_SIGFUNCS_STALE_AGE: Duration = Duration::from_secs(30 * 24 * 60 * 60);

const CURRENT_CACHE_POLICIES: &[CacheCleanupPolicy] = &[
    CacheCleanupPolicy {
        relative_path: &["temp", "tool-install"],
        action: CacheCleanupAction::StaleChildren,
        stale_age: TRANSIENT_STALE_AGE,
    },
    CacheCleanupPolicy {
        relative_path: &["temp", "cookie-rescue"],
        action: CacheCleanupAction::StaleChildren,
        stale_age: TRANSIENT_STALE_AGE,
    },
    CacheCleanupPolicy {
        relative_path: &["temp", "manifest"],
        action: CacheCleanupAction::ManifestTransients,
        stale_age: TRANSIENT_STALE_AGE,
    },
    // Released versions used a shared yt-dlp download scratch directory.
    // New tasks no longer create it.
    CacheCleanupPolicy {
        relative_path: &["yt-dlp-temp"],
        action: CacheCleanupAction::StaleChildren,
        stale_age: TRANSIENT_STALE_AGE,
    },
    CacheCleanupPolicy {
        relative_path: &["transcode-temp"],
        action: CacheCleanupAction::StaleChildren,
        stale_age: TRANSIENT_STALE_AGE,
    },
    CacheCleanupPolicy {
        relative_path: &["yt-dlp", "youtube-sigfuncs"],
        action: CacheCleanupAction::StaleChildren,
        stale_age: YT_DLP_SIGFUNCS_STALE_AGE,
    },
    CacheCleanupPolicy {
        relative_path: &["manifest", "backup"],
        action: CacheCleanupAction::AppUpdateBackups,
        stale_age: APP_UPDATE_BACKUP_STALE_AGE,
    },
    CacheCleanupPolicy {
        relative_path: &["audio"],
        action: CacheCleanupAction::AudioStreamCache,
        // Audio retention is owned by audio_cache_policy, not this generic age.
        stale_age: Duration::ZERO,
    },
];

const LEGACY_CACHE_POLICIES: &[CacheCleanupPolicy] = &[
    CacheCleanupPolicy {
        relative_path: &["tool-install"],
        action: CacheCleanupAction::StaleChildren,
        stale_age: TRANSIENT_STALE_AGE,
    },
    CacheCleanupPolicy {
        relative_path: &["cookie-rescue"],
        action: CacheCleanupAction::StaleChildren,
        stale_age: TRANSIENT_STALE_AGE,
    },
    CacheCleanupPolicy {
        relative_path: &["temp", "component-update"],
        action: CacheCleanupAction::ManifestTransients,
        stale_age: TRANSIENT_STALE_AGE,
    },
    CacheCleanupPolicy {
        relative_path: &["component-update"],
        action: CacheCleanupAction::ManifestTransients,
        stale_age: TRANSIENT_STALE_AGE,
    },
];

const OBSOLETE_V2_CACHE_JSON_FILES: &[&[&str]] = &[
    &["manifest", "state.json"],
    &["manifest", "installed.json"],
    &["manifest", "pending_app_update.json"],
    &["manifest", "installed_app_version.json"],
    &["audio-playlist.json"],
    &["music-playlist.json"],
    &["component-update", "component_state.json"],
    &["component-update", "state.json"],
    &["component-update", "installed_components.json"],
    &["component-update", "installed.json"],
    &["component-update", "pending_app_update.json"],
    &["component-update", "installed_app_version.json"],
];

#[derive(Clone, Copy, Debug)]
struct CacheCleanupPolicy {
    relative_path: &'static [&'static str],
    action: CacheCleanupAction,
    stale_age: Duration,
}

#[derive(Clone, Copy, Debug)]
enum CacheCleanupAction {
    StaleChildren,
    ManifestTransients,
    AppUpdateBackups,
    AudioStreamCache,
}

#[derive(Clone, Debug, Default)]
pub struct PortableCleanupSummary {
    pub removed_entries: u64,
    pub removed_bytes: u64,
    pub errors: Vec<String>,
}

impl PortableCleanupSummary {
    pub fn has_work(&self) -> bool {
        self.removed_entries > 0 || !self.errors.is_empty()
    }
}

fn cleanup_yaml_stages(directory: &Path, summary: &mut PortableCleanupSummary) {
    let (entries, bytes) = super::yaml_store::reap_abandoned_stages(directory);
    summary.removed_entries = summary.removed_entries.saturating_add(entries);
    summary.removed_bytes = summary.removed_bytes.saturating_add(bytes);
}

fn cleanup_startup_transient_files(config: &AppConfig, tools: &ToolPaths) -> PortableCleanupSummary {
    let mut summary = PortableCleanupSummary::default();
    // These installation-local files have independent document mutexes; do
    // not require all download tasks to stop merely to retire a failed stage.
    let app = super::runtime_paths::application_root();
    #[cfg(windows)]
    super::yaml_resource_usage::reap(&app);
    for directory in [app.clone(), app.join("data"), app.join("data/cookies"), super::component_update::update_state_dir()] {
        if super::app_update_files::validate_update_directory(&directory, false).is_ok() {
            cleanup_yaml_stages(&directory, &mut summary);
        }
    }
    let active_root = tools.effective_cache_root();
    let Ok(_access) = super::app_instance_registry::try_cache_cleanup_access() else {
        // Other active instances need not block independent flat attempts.
        // Keep a shared installation gate throughout this limited pass; do
        // not touch gallery, update, root scratch or cross-volume recovery.
        if let Ok(_shared) = super::app_instance_registry::try_child_cache_access() {
            match managed_cache_cleanup_root(&active_root) {
                Ok(Some(root)) => match verify_startup_cleanup_paths(config, tools, &root) {
                    Ok(()) => match super::download_workspace_recovery::cleanup::WorkspaceScan::scan_idle_flat(&root) {
                        Ok((mut scan, _leases)) => reclaim_scanned_workspaces(&mut scan, &mut summary),
                        Err(error) => summary.errors.push(format!("Could not inspect idle download tasks: {error}")),
                    },
                    Err(error) => summary.errors.push(error),
                },
                Ok(None) => {},
                Err(error) => summary.errors.push(error.to_string()),
            }
        }
        return summary;
    };
    let mut roots = super::download_workspace_recovery::locations::inspect_locations(&mut summary.errors, true);
    super::download_workspace_recovery::maintain_replacement_locations(&mut summary.errors, |root| verify_startup_cleanup_paths(config, tools, root));
    match managed_cache_cleanup_root(&active_root) {
        Ok(Some(root)) => roots.push(root),
        Ok(None) => {},
        Err(error) => summary.errors.push(error.to_string()),
    }
    roots.sort();
    roots.dedup();
    // No wait while the registry gate is held: an updater may hold the
    // action lock and be attempting to acquire cache access.
    let update_access = super::component_update_workspace::try_component_update_access().ok();
    for cache_root in roots {
        if let Err(error) = super::download_workspace_recovery::verify_replacement_recovery_outside_cleanup(std::slice::from_ref(&cache_root)) {
            summary.errors.push(error);
            continue;
        }
        if let Err(error) = verify_startup_cleanup_paths(config, tools, &cache_root) {
            summary.errors.push(error);
            continue;
        }
        cleanup_yaml_stages(&cache_root, &mut summary);
        cleanup_private_workspaces(&cache_root, &mut summary);
        cleanup_root_scratch(&cache_root, &mut summary);
        cleanup_interrupted_thumbnail_writes(&cache_root, &mut summary);
        if update_access.is_some() { cleanup_component_workspaces(&cache_root, &mut summary); }
        // Legacy updater paths belong only to the historical portable root.
        if matches!(legacy_cache_cleanup_root(&cache_root), Ok(Some(_))) {
            let pending_app_update = pending_app_update_manifest();
            cleanup_current_transient_locations(&cache_root, pending_app_update.as_ref(), &mut summary);
            cleanup_legacy_transient_locations(&cache_root, pending_app_update.as_ref(), &mut summary);
            cleanup_obsolete_v2_json_files(&cache_root, &mut summary);
        } else {
            if let Some(audio) = existing_plain_policy_directory(&cache_root, &["audio"]) {
                cleanup_audio_stream_cache(&audio, &mut summary);
            }
            if let Some(sigfuncs) = existing_plain_policy_directory(&cache_root, &["yt-dlp", "youtube-sigfuncs"]) {
                cleanup_stale_children_older_than(&sigfuncs, YT_DLP_SIGFUNCS_STALE_AGE, &mut summary);
            }
        }
    }
    if update_access.is_some() { cleanup_legacy_installation_payloads(&mut summary); }
    summary
}

fn cleanup_legacy_installation_payloads(summary: &mut PortableCleanupSummary) {
    use super::app_update_files::validate_update_directory;
    let app = super::runtime_paths::application_root();
    let state = super::component_update::update_state_dir();
    let valid_id = |id: &str| id.len() == 32 && id.bytes().all(|b| b.is_ascii_hexdigit());
    // Old diagnostic files were disposable. The current writer uses cache/logs.
    let old_logs = app.join("data").join("diagnostics");
    if validate_update_directory(&old_logs, false).is_ok() {
        for name in ["operations.jsonl", "operations.previous.jsonl", "operations.lock"] {
            let path = old_logs.join(name);
            if fs::symlink_metadata(&path).is_ok_and(|m| m.is_file() && !cache_metadata_is_link(&m)) { remove_counted_path(&path, summary); }
        }
        remove_empty_dir(&old_logs, summary);
    }
    // Destination-volume update staging is the one required exception to
    // the cache root. No active updater can own one while both gates are held.
    let yt = app.join("tools").join("yt-dlp");
    if validate_update_directory(&yt, false).is_ok() { super::yt_dlp_publication::clean_owned_orphan_stages(&yt); }
    for dir in std::iter::once(app.clone()).chain(std::iter::once(state)).chain(["yt-dlp", "gallery-dl", "ffmpeg", "deno", "aria2c"].map(|name| app.join("tools").join(name))) {
        if validate_update_directory(&dir, false).is_err() { continue; }
        if let Ok(entries) = fs::read_dir(&dir) {
            for entry in entries.flatten() {
                let path = entry.path();
                if entry.file_name().to_str().and_then(|n| n.strip_prefix("app-update-")).and_then(|n| n.strip_suffix(".tmp")).is_some_and(valid_id)
                    && fs::symlink_metadata(&path).is_ok_and(|m| m.is_file() && !cache_metadata_is_link(&m)) {
                    remove_counted_path(&path, summary);
                }
            }
        }
    }
}

fn cleanup_private_workspaces(root: &Path, summary: &mut PortableCleanupSummary) {
    use super::download_workspace_recovery::cleanup;
    match cleanup::WorkspaceScan::scan(root) {
        Ok(mut scan) => reclaim_scanned_workspaces(&mut scan, summary),
        Err(error) => summary.errors.push(format!("Could not inspect terminal download workspaces: {error}")),
    }
}

fn reclaim_scanned_workspaces(scan: &mut super::download_workspace_recovery::cleanup::WorkspaceScan, summary: &mut PortableCleanupSummary) {
    use super::download_workspace_recovery::verify_replacement_recovery_outside_cleanup;
    for path in scan.disposable_paths() {
        if let Err(error) = verify_replacement_recovery_outside_cleanup(std::slice::from_ref(&path)) {
            summary.errors.push(error);
            continue;
        }
        match scan.reclaim(&path) {
            Ok(Some(bytes)) => {
                summary.removed_entries = summary.removed_entries.saturating_add(1);
                summary.removed_bytes = summary.removed_bytes.saturating_add(bytes);
            }
            Ok(None) => {},
            Err(error) => summary.errors.push(format!("Could not reclaim {}: {error}", path.display())),
        }
    }
}

fn cleanup_root_scratch(root: &Path, summary: &mut PortableCleanupSummary) {
    let Ok(entries) = fs::read_dir(root) else { return; };
    for entry in entries.flatten() {
        let name = entry.file_name();
        let Some(name) = name.to_str() else { continue; };
        let valid_id = |id: &str| id.len() == 32 && id.bytes().all(|b| b.is_ascii_hexdigit());
        let transcode = name.strip_prefix("v2-transcode-").and_then(|rest| rest.split_once(".tmp."))
            .is_some_and(|(id, ext)| valid_id(id) && !ext.is_empty() && ext.bytes().all(|b| b.is_ascii_alphanumeric()));
        let rescue = name.strip_prefix("v2-cookie-rescue-").is_some_and(valid_id);
        if transcode && fs::symlink_metadata(entry.path()).is_ok_and(|m| m.is_file() && !cache_metadata_is_link(&m)) {
            // No active instance or tracked writer. Old transcode scratch can
            // include useful work until its owner has definitely disappeared.
            remove_stale_child_older_than(&entry.path(), TRANSIENT_STALE_AGE, summary);
        } else if rescue && plain_cache_directory(&entry.path()) {
            // Legacy browser processes may predate Job ownership. Keep the
            // existing short transient-age guard for rescue profiles.
            remove_stale_child_older_than(&entry.path(), TRANSIENT_STALE_AGE, summary);
        }
    }
}

fn cleanup_interrupted_thumbnail_writes(root: &Path, summary: &mut PortableCleanupSummary) {
    let Some(directory) = existing_plain_policy_directory(root, &[super::queue_thumbnail_cache::DIRECTORY]) else { return; };
    let Ok(entries) = fs::read_dir(directory) else { return; };
    for entry in entries.flatten() {
        if entry.file_name().to_str().is_some_and(super::queue_thumbnail_cache::is_interrupted_thumbnail_write)
            && fs::symlink_metadata(entry.path()).is_ok_and(|m| m.is_file() && !cache_metadata_is_link(&m)) {
            remove_counted_path(&entry.path(), summary);
        }
    }
}

fn cleanup_component_workspaces(root: &Path, summary: &mut PortableCleanupSummary) {
    use super::component_update_workspace::{owned_workspace, owned_stage};
    let app = super::runtime_paths::application_root();
    let key = super::runtime_paths::application_storage_identity();
    use super::app_update_target::AppUpdateTarget;
    let app_stage = super::component_update::protected_app_stage(AppUpdateTarget::Gui);
    let host_stage = super::component_update::protected_app_stage(AppUpdateTarget::Host);
    let ffmpeg_stage = super::tool_update_recovery::protected_stage();
    for component in ["app", "host-app", "yt-dlp", "gallery-dl", "ffmpeg", "deno", "aria2c"] {
        let path = root.join(format!("v2-update-{}-{component}", &key[..24]));
        if !owned_workspace(&path, component, &app) { continue; }
        cleanup_yaml_stages(&path, summary);
        let protection = match component {
            "app" => app_stage.as_ref(),
            "host-app" => host_stage.as_ref(),
            "ffmpeg" => ffmpeg_stage.as_ref(),
            _ => { /* no durable stage for single-file components */
                let Ok(entries) = fs::read_dir(&path) else { continue; };
                for entry in entries.flatten() {
                    if owned_stage(&entry.path(), component, &app) { remove_counted_path(&entry.path(), summary); }
                }
                cleanup_update_assets(&path, summary);
                continue;
            }
        };
        if let Ok(protected) = protection {
            if let Ok(entries) = fs::read_dir(&path) {
                for entry in entries.flatten() {
                    let stage = entry.path();
                    if !owned_stage(&stage, component, &app) { continue; }
                    if protected.as_ref().is_some_and(|p| p == &stage || p.canonicalize().ok().zip(stage.canonicalize().ok()).is_some_and(|(a,b)| a == b)) { continue; }
                    remove_counted_path(&stage, summary);
                }
            }
        }
        cleanup_update_assets(&path, summary);
    }
}

fn cleanup_update_assets(path: &Path, summary: &mut PortableCleanupSummary) {
    // Invalid or incomplete identity can never be used by the resume path.
    // Keep a useful partial/full asset for the existing short-lived retry
    // window; an official checksum is still rechecked before publication.
    let part = path.join("asset.part");
    let metadata = path.join("asset.part.yaml");
    if let Ok(reusable) = super::component_update::reusable_update_partial(path) {
        if !reusable || path_is_stale(&part, APP_UPDATE_BACKUP_STALE_AGE) {
            for file in [&part, &metadata] {
                if fs::symlink_metadata(file).is_ok_and(|m| m.is_file() && !cache_metadata_is_link(&m)) {
                    remove_counted_path(file, summary);
                }
            }
        }
    }
    let asset = path.join("asset");
    if fs::symlink_metadata(&asset).is_ok_and(|m| m.is_file() && !cache_metadata_is_link(&m)) {
        remove_stale_child_older_than(&asset, APP_UPDATE_BACKUP_STALE_AGE, summary);
    }
}

/// Startup cannot rely on AppState's runtime queue guards. Check the durable
/// queue and configured output/tool paths before doing any recursive cleanup.
/// Unknown/unreadable saved intent is a reason to skip maintenance, not to
/// block launching v2 or to assume no protected output exists.
pub(crate) const REGENERABLE_CACHE_DIRS: &[&str] = &[
    "audio", super::queue_thumbnail_cache::DIRECTORY, "queue-thumbnails-v1", "yt-dlp", "deno",
];

pub(crate) fn gallery_cache_targets(root: &Path) -> impl Iterator<Item = PathBuf> + '_ {
    // SQLite can leave these exact sidecars after interruption.
    ["-journal", "-wal", "-shm", ""].into_iter().map(move |suffix| {
        root.join(format!("{}{}", super::runtime_paths::GALLERY_CACHE_FILE, suffix))
    })
}

pub(super) fn clear_regenerable_cache(config: &AppConfig, tools: &ToolPaths) -> Result<usize, String> {
    let _access = super::app_instance_registry::try_cache_cleanup_access().map_err(|e| e.to_string())?;
    let Some(root) = managed_cache_cleanup_root(&tools.effective_cache_root()).map_err(|e| e.to_string())? else {
        return Ok(0);
    };
    verify_startup_cleanup_paths(config, tools, &root)?;
    let targets: Vec<_> = REGENERABLE_CACHE_DIRS.iter().map(|name| root.join(name)).collect();
    let approved: Vec<_> = targets.iter().cloned().chain(gallery_cache_targets(&root)).collect();
    super::download_workspace_recovery::verify_replacement_recovery_outside_cleanup(&approved)?;
    let mut entries = 0;
    for path in targets {
        match fs::symlink_metadata(&path) {
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => continue,
            Err(error) => return Err(error.to_string()),
            Ok(_) => super::runtime_paths::reclaim_owned_tree(&path).map_err(|error| error.to_string())?,
        };
        entries += 1;
    }
    for path in gallery_cache_targets(&root) {
        match fs::symlink_metadata(&path) {
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => continue,
            Err(error) => return Err(error.to_string()),
            Ok(metadata) if metadata.is_file() && !cache_metadata_is_link(&metadata) => {
                fs::remove_file(&path).map_err(|error| error.to_string())?;
            }
            Ok(_) => return Err("Refusing to clear a linked or non-file gallery cache".into()),
        }
        entries += 1;
    }
    Ok(entries)
}

fn verify_startup_cleanup_paths(config: &AppConfig, tools: &ToolPaths, root: &Path) -> Result<(), String> {
    let saved = read_queue_snapshot::<QueueSnapshot>(&queue_snapshot_path())?;
    let output_dirs = std::iter::once(config.download_dir.as_str())
        .chain(saved.iter().flat_map(|snapshot| snapshot.download_output_dirs()));
    for dir in output_dirs.filter(|dir| !dir.trim().is_empty()) {
        let path = resolve_output_dir(dir)?;
        verify_path_outside_cache(&path, root)?;
    }
    if let Some(path) = tools.reviewed_config_output_destination()? {
        verify_path_outside_cache(&path, root)?;
    }
    for tool in [&tools.yt_dlp, &tools.gallery_dl, &tools.ffmpeg, &tools.aria2c, &tools.deno, &tools.yt_dlp_config, &tools.browser_cookie_file] {
        if !tool.trim().is_empty() {
            verify_path_outside_cache(&resolve_tool_path(tool), root)?;
        }
    }
    Ok(())
}

fn verify_path_outside_cache(path: &Path, root: &Path) -> Result<(), String> {
    match path.canonicalize() {
        Ok(path) if path.starts_with(root) => Err(format!(
            "Startup cache cleanup skipped: configured output or tool is in {}", root.display())),
        Ok(_) => Ok(()),
        // An absent path has no existing payload to protect.
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(()),
        Err(error) => Err(format!("Startup cache cleanup could not verify {}: {error}", path.display())),
    }
}

/// Run before GUI workers can start using cache files. Never race the
/// delayed startup cleanup against downloads or thumbnail/audio workers.
pub fn run_startup_transient_cleanup(config: &AppConfig, tools: &ToolPaths) {
    let summary = cleanup_startup_transient_files(config, tools);
    if summary.has_work() {
        eprintln!(
            "[portable-cleanup] removed {} stale transient entries ({} bytes)",
            summary.removed_entries, summary.removed_bytes
        );
        for error in summary.errors {
            eprintln!("[portable-cleanup] {error}");
        }
    }
}

fn cleanup_current_transient_locations(
    cache_root: &Path,
    pending_app_update: Option<&PendingAppUpdateManifest>,
    summary: &mut PortableCleanupSummary,
) {
    cleanup_cache_policies(
        cache_root,
        CURRENT_CACHE_POLICIES,
        pending_app_update,
        summary,
    );
}

fn cleanup_legacy_transient_locations(
    cache_root: &Path,
    pending_app_update: Option<&PendingAppUpdateManifest>,
    summary: &mut PortableCleanupSummary,
) {
    cleanup_cache_policies(
        cache_root,
        LEGACY_CACHE_POLICIES,
        pending_app_update,
        summary,
    );
}

fn cleanup_cache_policies(
    cache_root: &Path,
    policies: &[CacheCleanupPolicy],
    pending_app_update: Option<&PendingAppUpdateManifest>,
    summary: &mut PortableCleanupSummary,
) {
    for policy in policies {
        let Some(root) = existing_plain_policy_directory(cache_root, policy.relative_path) else {
            continue;
        };
        match policy.action {
            CacheCleanupAction::StaleChildren => {
                cleanup_stale_children_older_than(&root, policy.stale_age, summary);
            }
            CacheCleanupAction::ManifestTransients => {
                cleanup_manifest_transients(&root, pending_app_update, policy.stale_age, summary);
            }
            CacheCleanupAction::AppUpdateBackups => {
                cleanup_app_update_backups(&root, pending_app_update, policy.stale_age, summary);
            }
            CacheCleanupAction::AudioStreamCache => {
                cleanup_audio_stream_cache(&root, summary);
            }
        }
    }
}

// Check each path component, not only the leaf: a linked parent would
// otherwise allow read_dir/remove_dir_all to operate outside the cache.
fn existing_plain_policy_directory(root: &Path, relative_path: &[&str]) -> Option<PathBuf> {
    let mut path = root.to_path_buf();
    for segment in relative_path {
        path.push(segment);
        if !plain_cache_directory(&path) {
            return None;
        }
    }
    Some(path)
}

fn cleanup_manifest_transients(
    root: &Path,
    pending_app_update: Option<&PendingAppUpdateManifest>,
    stale_age: Duration,
    summary: &mut PortableCleanupSummary,
) {
    cleanup_stale_children_older_than(&root.join("downloads"), stale_age, summary);
    cleanup_stale_component_staging(&root.join("staged"), pending_app_update, stale_age, summary);
    cleanup_stale_children_older_than(&root.join("runner"), stale_age, summary);
    remove_empty_dir(root, summary);
}

fn cleanup_stale_component_staging(
    staged_root: &Path,
    pending_app_update: Option<&PendingAppUpdateManifest>,
    stale_age: Duration,
    summary: &mut PortableCleanupSummary,
) {
    if !plain_cache_directory(staged_root) {
        return;
    }
    let Ok(entries) = fs::read_dir(staged_root) else {
        return;
    };

    let protected_app_stage = pending_app_update.and_then(active_pending_app_stage_dir);
    for entry in entries.flatten() {
        let path = entry.path();
        if protected_app_stage
            .as_ref()
            .is_some_and(|protected| paths_equivalent_or_child(&path, protected))
        {
            continue;
        }
        remove_stale_child_older_than(&path, stale_age, summary);
    }
    remove_empty_dir(staged_root, summary);
}

fn active_pending_app_stage_dir(manifest: &PendingAppUpdateManifest) -> Option<PathBuf> {
    if !matches!(
        manifest.state,
        PendingAppUpdateState::DownloadedStaged
            | PendingAppUpdateState::ApplyRequested
            | PendingAppUpdateState::Applying
            | PendingAppUpdateState::Failed
    ) {
        return None;
    }
    manifest.staged_exe.parent().map(Path::to_path_buf)
}

fn cleanup_app_update_backups(
    backup_root: &Path,
    pending_app_update: Option<&PendingAppUpdateManifest>,
    stale_age: Duration,
    summary: &mut PortableCleanupSummary,
) {
    if !plain_cache_directory(backup_root) {
        return;
    }
    let Ok(entries) = fs::read_dir(backup_root) else {
        return;
    };

    let protected_backup = pending_app_update.and_then(active_pending_app_backup_path);
    for entry in entries.flatten() {
        let path = entry.path();
        if protected_backup
            .as_ref()
            .is_some_and(|protected| paths_equivalent_or_child(&path, protected))
        {
            continue;
        }
        remove_stale_child_older_than(&path, stale_age, summary);
    }
    remove_empty_dir(backup_root, summary);
}

fn active_pending_app_backup_path(manifest: &PendingAppUpdateManifest) -> Option<PathBuf> {
    if !matches!(
        manifest.state,
        PendingAppUpdateState::ApplyRequested
            | PendingAppUpdateState::Applying
            | PendingAppUpdateState::Failed
    ) {
        return None;
    }
    Some(manifest.backup_exe.clone())
}

fn cleanup_audio_stream_cache(
    audio_root: &Path,
    summary: &mut PortableCleanupSummary,
) {
    if !plain_cache_directory(audio_root) {
        return;
    }
    let Ok(entries) = fs::read_dir(audio_root) else {
        return;
    };

    for entry in entries.flatten() {
        let path = entry.path();
        if super::audio_cache_policy::audio_cache_directory_is_expired(&path) {
            remove_counted_path(&path, summary);
        } else if entry.file_name().to_str().and_then(|n| n.strip_prefix("music_"))
            .is_some_and(|id| id.len() == 16 && id.bytes().all(|b| b.is_ascii_hexdigit()))
            && plain_cache_directory(&path) {
            cleanup_yaml_stages(&path, summary);
        }
    }
    for (store, names) in [("covers", &["cover.jpg", "cover.jpeg", "cover.png", "cover.webp", "cover.img"][..]),
        ("lyrics", &["lyrics.lrc"][..])] {
        let store = audio_root.join(store);
        if !plain_cache_directory(&store) { continue; }
        let Ok(entries) = fs::read_dir(&store) else { continue; };
        for entry in entries.flatten() {
            let path = entry.path();
            let recognized = entry.file_name().to_str().and_then(|n| n.strip_prefix("music_"))
                .is_some_and(|id| id.len() == 16 && id.bytes().all(|b| b.is_ascii_hexdigit()));
            if !recognized || !plain_cache_directory(&path) { continue; }
            let mut usable = false;
            let mut uncertain = false;
            for name in names {
                match fs::symlink_metadata(path.join(name)) {
                    Ok(m) if m.is_file() && !cache_metadata_is_link(&m) => usable |= m.len() > 0,
                    Err(e) if e.kind() == std::io::ErrorKind::NotFound => {},
                    _ => uncertain = true,
                }
            }
            if !uncertain && !usable { remove_counted_path(&path, summary); }
            else { cleanup_yaml_stages(&path, summary); }
        }
        remove_empty_dir(&store, summary);
    }
    remove_empty_dir(audio_root, summary);
}

fn cleanup_stale_children_older_than(
    root: &Path,
    stale_age: Duration,
    summary: &mut PortableCleanupSummary,
) {
    if !plain_cache_directory(root) {
        return;
    }
    let Ok(entries) = fs::read_dir(root) else {
        return;
    };

    for entry in entries.flatten() {
        remove_stale_child_older_than(&entry.path(), stale_age, summary);
    }
    remove_empty_dir(root, summary);
}

fn remove_stale_child_older_than(
    path: &Path,
    stale_age: Duration,
    summary: &mut PortableCleanupSummary,
) {
    if fs::symlink_metadata(path).map_or(true, |metadata| cache_metadata_is_link(&metadata))
        || !path_is_stale(path, stale_age)
    {
        return;
    }

    let bytes = path_size_bytes(path);
    remove_path_with_known_size(path, bytes, summary);
}

fn path_is_stale(path: &Path, stale_age: Duration) -> bool {
    fs::metadata(path)
        .and_then(|metadata| metadata.modified())
        .ok()
        .and_then(|modified| SystemTime::now().duration_since(modified).ok())
        .is_some_and(|age| age >= stale_age)
}

fn path_size_bytes(path: &Path) -> u64 {
    let Ok(metadata) = fs::symlink_metadata(path) else {
        return 0;
    };
    if cache_metadata_is_link(&metadata) {
        return 0;
    }
    if metadata.is_file() {
        return metadata.len();
    }
    if !metadata.is_dir() {
        return 0;
    }

    fs::read_dir(path)
        .ok()
        .into_iter()
        .flatten()
        .filter_map(Result::ok)
        .map(|entry| path_size_bytes(&entry.path()))
        .sum()
}

fn remove_path(path: &Path) -> std::io::Result<()> {
    let metadata = fs::symlink_metadata(path)?;
    if cache_metadata_is_link(&metadata) {
        return Err(std::io::Error::new(std::io::ErrorKind::InvalidInput, "Refusing to remove linked cache entry."));
    }
    if metadata.is_dir() {
        super::runtime_paths::reclaim_owned_tree(path).map(|_| ())
    } else {
        fs::remove_file(path)
    }
}

fn remove_counted_path(path: &Path, summary: &mut PortableCleanupSummary) {
    let bytes = path_size_bytes(path);
    remove_path_with_known_size(path, bytes, summary);
}

fn remove_path_with_known_size(path: &Path, bytes: u64, summary: &mut PortableCleanupSummary) {
    match remove_path(path) {
        Ok(()) => {
            summary.removed_entries = summary.removed_entries.saturating_add(1);
            summary.removed_bytes = summary.removed_bytes.saturating_add(bytes);
        }
        Err(error) => summary
            .errors
            .push(format!("Could not remove {}: {error}", path.display())),
    }
}

fn remove_empty_dir(path: &Path, summary: &mut PortableCleanupSummary) {
    if !plain_cache_directory(path) {
        return;
    }
    let Ok(mut entries) = fs::read_dir(path) else {
        return;
    };
    if entries.next().is_some() {
        return;
    }
    match fs::remove_dir(path) {
        Ok(()) => {
            summary.removed_entries = summary.removed_entries.saturating_add(1);
        }
        Err(error) => summary.errors.push(format!(
            "Could not remove empty {}: {error}",
            path.display()
        )),
    }
}

fn cleanup_obsolete_v2_json_files(cache_root: &Path, summary: &mut PortableCleanupSummary) {
    for relative_path in OBSOLETE_V2_CACHE_JSON_FILES {
        let Some((name, parents)) = relative_path.split_last() else {
            continue;
        };
        let Some(parent) = existing_plain_policy_directory(cache_root, parents) else {
            continue;
        };
        let path = parent.join(name);
        if fs::symlink_metadata(&path).is_ok_and(|metadata| metadata.is_file() && !cache_metadata_is_link(&metadata)) {
            remove_counted_path(&path, summary);
        }
    }
}

fn paths_equivalent_or_child(path: &Path, parent: &Path) -> bool {
    let path = path.canonicalize().unwrap_or_else(|_| path.to_path_buf());
    let parent = parent
        .canonicalize()
        .unwrap_or_else(|_| parent.to_path_buf());
    path == parent || path.starts_with(parent)
}
