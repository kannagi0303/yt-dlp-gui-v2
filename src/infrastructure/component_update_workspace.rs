//! Resumable component transfers share the configured temporary root. A
//! component needs a private namespace for its partial file, metadata and
//! multi-file extraction/rollback. Pending app installation is separate.
use crate::infrastructure::cache_lock::CacheLock;
use std::fs::{self, OpenOptions};
use std::io::{ErrorKind, Write};
use std::path::{Path, PathBuf};
use std::sync::{Arc, Condvar, Mutex};
use std::time::Instant;

use super::runtime_paths::{
    application_root, application_storage_identity, cache_metadata_is_link, ensure_owned_cache_root,
    plain_cache_directory,
};

/// Hold for an entire managed update action, including the parallel workers
/// and installed-record writes. Different cache settings still target the
/// same installed tools and app manifest, so admission uses the installation identity.
pub(super) fn try_component_update_access() -> Result<CacheLock, String> {
    try_component_update_access_at(&application_root())
}

pub(super) fn try_component_update_access_at(root: &Path) -> Result<CacheLock, String> {
    match try_recovery_action_at(root)? {
        ActionAdmission::Acquired(lock) => Ok(lock),
        ActionAdmission::Busy(_) => Err("Another component update action is active".to_owned()),
    }
}

/// Only actual contention permits a recovery owner to wait. Missing/unsafe
/// state or other I/O failures are not a busy updater.
pub(super) enum ActionAdmission {
    Acquired(CacheLock),
    Busy(CacheLock),
}

pub(super) fn try_recovery_action() -> Result<ActionAdmission, String> {
    try_recovery_action_at(&application_root())
}

fn try_recovery_action_at(root: &Path) -> Result<ActionAdmission, String> {
    let data = root.join("data");
    if !plain_cache_directory(&data) {
        return Err(format!("Unsafe component update state directory: {}", data.display()));
    }
    let lock = super::cache_lock::open_at(root, "component.lock")
        .map_err(|e| format!("Could not open component update lock: {e}"))?;
    match lock.try_lock() {
        Ok(()) => Ok(ActionAdmission::Acquired(lock)),
        Err(std::fs::TryLockError::WouldBlock) => Ok(ActionAdmission::Busy(lock)),
        Err(std::fs::TryLockError::Error(error)) => Err(format!("Could not acquire component update lock: {error}")),
    }
}

// A recovery waits for an actual release of the existing cross-process action
// lock, including an owner's process exit. The blocking resource admission
// does not expose cancellation. Coalesce local waiters behind ONE wait-only helper;
// it never runs maintenance, acquires another lock, or holds the action after
// waking. Owner waits have a deadline and cancellation notification. If all
// owners leave early, the one helper may remain blocked until the OS lock is
// released, then exits. No polling, recurring timer, or normal-use wait.
struct WaitResult {
    completed: Option<bool>,
    notification: u64,
}
struct ActionWait {
    result: Mutex<WaitResult>,
    released: Condvar,
}
static ACTION_WAIT: Mutex<Option<Arc<ActionWait>>> = Mutex::new(None);

pub(super) fn notify_recovery_waiters() {
    let active = ACTION_WAIT.lock().unwrap_or_else(std::sync::PoisonError::into_inner).clone();
    if let Some(active) = active {
        let mut result = active.result.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
        result.notification = result.notification.wrapping_add(1);
        active.released.notify_all();
    }
}

pub(super) fn wait_for_component_action(
    busy: CacheLock, deadline: Instant, cancelled: &impl Fn() -> bool,
) -> bool {
    if cancelled() || Instant::now() >= deadline { return false; }
    let flight = {
        let mut active = ACTION_WAIT.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
        if let Some(existing) = active.as_ref() {
            drop(busy);
            existing.clone()
        } else {
            let flight = Arc::new(ActionWait {
                result: Mutex::new(WaitResult { completed: None, notification: 0 }),
                released: Condvar::new(),
            });
            let worker = flight.clone();
            *active = Some(flight.clone());
            let spawned = std::thread::Builder::new().name("v2-update-release-wait".into()).spawn(move || {
                let succeeded = busy.lock().is_ok();
                // Release before touching the wait-state mutexes. This thread
                // is never a publisher or a reservation for the next action.
                drop(busy);
                {
                    let mut active = ACTION_WAIT.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
                    if active.as_ref().is_some_and(|current| Arc::ptr_eq(current, &worker)) {
                        *active = None;
                    }
                }
                let mut result = worker.result.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
                result.completed = Some(succeeded);
                worker.released.notify_all();
            });
            if spawned.is_err() {
                *active = None;
                return false;
            }
            flight
        }
    };
    // The cancellation callback can read the live YAML. Do not hold a local
    // mutex across that read: cancellation/GUI shutdown only notify a waiter.
    // The notification counter closes the check-before-wait race; a completed
    // flight retains its own result even if another flight has already begun.
    let mut result = flight.result.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
    loop {
        let notification = result.notification;
        drop(result);
        if cancelled() { return false; }
        result = flight.result.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
        if let Some(succeeded) = result.completed { return succeeded; }
        let Some(remaining) = deadline.checked_duration_since(Instant::now()) else { return false; };
        if remaining.is_zero() { return false; }
        if result.notification != notification { continue; }
        let (next, timeout) = flight.released.wait_timeout(result, remaining)
            .unwrap_or_else(std::sync::PoisonError::into_inner);
        result = next;
        if timeout.timed_out() && result.completed.is_none() { return false; }
    }
}

pub(super) struct ComponentUpdateWorkspace {
    pub(super) path: PathBuf,
}

const COMPONENT_OWNER_FILE: &str = "owner";
const PREVIOUS_COMPONENT_OWNER_FILE: &str = ".owner";

impl ComponentUpdateWorkspace {
    pub(super) fn open(root: &Path, component: &str) -> Result<Self, String> {
        ensure_owned_cache_root(root)?;
        super::download_workspace_recovery::locations::remember_root(root)?;
        let key = application_storage_identity();
        let path = root.join(format!("v2-update-{}-{component}", &key[..24]));
        let owner = format!("yt-dlp-gui-v2 component workspace\n{key}\n{component}\n");
        let marker = path.join(COMPONENT_OWNER_FILE);
        match fs::create_dir(&path) {
            Ok(()) => {
                let mut file = match OpenOptions::new().write(true).create_new(true).open(&marker) {
                    Ok(file) => file,
                    Err(e) => {
                        // Only remove our empty directory, never a competing entry.
                        let _ = fs::remove_dir(&path);
                        return Err(format!("Could not create {}: {e}", marker.display()));
                    }
                };
                if let Err(e) = file.write_all(owner.as_bytes()).and_then(|()| file.sync_all()) {
                    drop(file);
                    let _ = fs::remove_file(&marker);
                    let _ = fs::remove_dir(&path);
                    return Err(format!("Could not persist {}: {e}", marker.display()));
                }
            }
            Err(e) if e.kind() == ErrorKind::AlreadyExists => {},
            Err(e) => return Err(format!("Could not create {}: {e}", path.display())),
        }
        if !plain_cache_directory(&path) || super::runtime_paths::verify_owner_marker(
            &path, COMPONENT_OWNER_FILE, PREVIOUS_COMPONENT_OWNER_FILE, &owner,
        ).is_err()
        {
            return Err(format!("Unowned component workspace: {}", path.display()));
        }
        // Fixed names avoid trusting remote asset names as filesystem paths.
        for name in ["asset", "asset.part", "asset.part.yaml"] {
            plain_file(&path.join(name))?;
        }
        Ok(Self { path })
    }

    pub(super) fn new_stage(&self) -> Result<PathBuf, String> {
        for _ in 0..16 {
            let mut bytes = [0u8; 16];
            getrandom::fill(&mut bytes).map_err(|e| format!("Could not generate staging name: {e}"))?;
            let name = u128::from_le_bytes(bytes);
            let path = self.path.join(format!("stage-{name:032x}"));
            match fs::create_dir(&path) {
                Ok(()) => return Ok(path),
                Err(e) if e.kind() == ErrorKind::AlreadyExists => continue,
                Err(e) => return Err(format!("Could not create {}: {e}", path.display())),
            }
        }
        Err("Could not reserve component staging directory".to_owned())
    }
}

// Missing is allowed; existing non-regular files (including junctions) are not.
fn plain_file(path: &Path) -> Result<bool, String> {
    match fs::symlink_metadata(path) {
        Ok(m) if m.is_file() && !cache_metadata_is_link(&m) => Ok(true),
        Err(e) if e.kind() == ErrorKind::NotFound => Ok(false),
        Err(e) => Err(format!("Could not inspect {}: {e}", path.display())),
        _ => Err(format!("Unsafe component workspace file: {}", path.display())),
    }
}

/// Validate a stage against the original installation even from a detached runner.
/// A missing stage is never proof of ownership; callers that only discard stale
/// locators use the separate shape check and require a reachable parent volume.
fn same_path(path: &Path, expected: &Path) -> bool {
    path == expected || path.canonicalize().ok().zip(expected.canonicalize().ok()).is_some_and(|(a,b)| a == b)
}

pub(super) fn stage_cache_root<'a>(stage: &'a Path, component: &str, app: &Path) -> Option<&'a Path> {
    let id = stage.file_name()?.to_str()?.strip_prefix("stage-")?;
    if id.len() != 32 || !id.bytes().all(|b| b.is_ascii_hexdigit()) || !stage.is_absolute() { return None; }
    let workspace = stage.parent()?;
    let key = super::runtime_paths::application_storage_identity_at(app);
    if workspace.file_name()?.to_str()? != format!("v2-update-{}-{component}", &key[..24]) { return None; }
    let cache = workspace.parent()?;
    let private = format!("yt-dlp-gui-v2-{}", &key[..24]);
    if !same_path(cache, &app.join("cache")) && cache.file_name()?.to_str()? != private { return None; }
    Some(cache)
}

pub(super) fn owned_stage(stage: &Path, component: &str, app: &Path) -> bool {
    let Some(cache) = stage_cache_root(stage, component, app) else { return false; };
    let Some(workspace) = stage.parent() else { return false; };
    plain_cache_directory(stage) && owned_workspace(workspace, component, app) && workspace.parent() == Some(cache)
}

pub(super) fn owned_workspace(workspace: &Path, component: &str, app: &Path) -> bool {
    let key = super::runtime_paths::application_storage_identity_at(app);
    let Some(cache) = workspace.parent() else { return false; };
    if workspace.file_name().and_then(|n| n.to_str()) != Some(format!("v2-update-{}-{component}", &key[..24]).as_str()) { return false; }
    // For the Windows-temp namespace the original runner inherits TEMP from
    // the GUI. Custom roots require the exact installation owner marker.
    let windows = std::env::temp_dir().join(format!("yt-dlp-gui-v2-{}", &key[..24]));
    plain_cache_directory(cache) && plain_cache_directory(workspace)
        && (same_path(cache, &app.join("cache")) || same_path(cache, &windows) || super::runtime_paths::verify_cache_owner(cache, &key).is_ok())
        && super::runtime_paths::verify_owner_marker(
            workspace, COMPONENT_OWNER_FILE, PREVIOUS_COMPONENT_OWNER_FILE,
            &format!("yt-dlp-gui-v2 component workspace\n{key}\n{component}\n"),
        ).is_ok()
}

/// Manual deletion of the selected cache must not leave an eternal pending
/// record. Missing roots on an unavailable drive are not treated as deleted.
pub(super) fn stage_is_missing(stage: &Path, component: &str, app: &Path) -> bool {
    let Some(cache) = stage_cache_root(stage, component, app) else { return false; };
    if !fs::symlink_metadata(stage).is_err_and(|e| e.kind() == ErrorKind::NotFound) { return false; }
    if plain_cache_directory(cache) {
        // The marker may have been deleted together with the workspace. Only
        // a known cache root with a reachable parent is eligible for forgetting.
        super::runtime_paths::managed_cache_cleanup_root(cache).ok().flatten().is_some()
    } else {
        fs::symlink_metadata(cache).is_err_and(|e| e.kind() == ErrorKind::NotFound)
            && cache.parent().is_some_and(plain_cache_directory)
    }
}
