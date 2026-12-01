//! Resumable component transfers share the configured temporary root. A
//! component needs a private namespace for its partial file, metadata and
//! multi-file extraction/rollback. Pending app installation is separate.
use std::fs::{self, File, OpenOptions};
use std::io::{ErrorKind, Write};
use std::path::{Path, PathBuf};
use std::sync::{Arc, Condvar, Mutex};
use std::time::Instant;

use super::runtime_paths::{
    application_root, application_storage_identity, cache_metadata_is_link, plain_cache_directory,
};

/// Hold for an entire managed update action, including the parallel workers
/// and installed-record writes. Different cache settings still target the
/// same installed tools and app manifest, so the lock must not live in cache.
pub(super) fn try_component_update_access() -> Result<File, String> {
    try_component_update_access_at(&application_root())
}

pub(super) fn try_component_update_access_at(root: &Path) -> Result<File, String> {
    match try_recovery_action_at(root)? {
        ActionAdmission::Acquired(lock) => Ok(lock),
        ActionAdmission::Busy(_) => Err("Another component update action is active".to_owned()),
    }
}

/// Only actual contention permits a recovery owner to wait. Missing/unsafe
/// state or other I/O failures are not a busy updater.
pub(super) enum ActionAdmission {
    Acquired(File),
    Busy(File),
}

pub(super) fn try_recovery_action() -> Result<ActionAdmission, String> {
    try_recovery_action_at(&application_root())
}

fn try_recovery_action_at(root: &Path) -> Result<ActionAdmission, String> {
    let data = root.join("data");
    if !plain_cache_directory(&data) {
        return Err(format!("Unsafe component update state directory: {}", data.display()));
    }
    let path = data.join(".component-update.lock");
    plain_file(&path)?;
    let lock = OpenOptions::new().read(true).write(true).create(true).truncate(false).open(&path)
        .map_err(|e| format!("Could not open {}: {e}", path.display()))?;
    match lock.try_lock() {
        Ok(()) => Ok(ActionAdmission::Acquired(lock)),
        Err(std::fs::TryLockError::WouldBlock) => Ok(ActionAdmission::Busy(lock)),
        Err(std::fs::TryLockError::Error(error)) => Err(format!("Could not acquire component update lock: {error}")),
    }
}

// A recovery waits for an actual release of the existing cross-process action
// lock, including an owner's process exit. std::fs::File::lock has no timed
// cancellation API. Coalesce all local waiters behind ONE wait-only helper;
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
    busy: File, deadline: Instant, cancelled: &impl Fn() -> bool,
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

impl ComponentUpdateWorkspace {
    pub(super) fn open(root: &Path, component: &str) -> Result<Self, String> {
        fs::create_dir_all(root).map_err(|e| format!("Could not create {}: {e}", root.display()))?;
        let key = application_storage_identity();
        let path = root.join(format!("v2-update-{}-{component}", &key[..24]));
        let owner = format!("yt-dlp-gui-v2 component workspace\n{key}\n{component}\n");
        let marker = path.join(".owner");
        match fs::create_dir(&path) {
            Ok(()) => {
                let mut file = OpenOptions::new().write(true).create_new(true).open(&marker)
                    .map_err(|e| format!("Could not create {}: {e}", marker.display()))?;
                file.write_all(owner.as_bytes()).map_err(|e| format!("Could not write {}: {e}", marker.display()))?;
            }
            Err(e) if e.kind() == ErrorKind::AlreadyExists => {},
            Err(e) => return Err(format!("Could not create {}: {e}", path.display())),
        }
        if !plain_cache_directory(&path) || !plain_file(&marker)?
            || fs::read_to_string(&marker).ok().as_deref() != Some(owner.as_str())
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

#[cfg(test)]
mod recovery_wait_tests {
    use super::*;
    use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
    use std::sync::mpsc;
    use std::time::Duration;

    struct TestRoot(PathBuf);
    impl Drop for TestRoot {
        fn drop(&mut self) { let _ = fs::remove_dir_all(&self.0); }
    }

    fn busy_file(root: &Path) -> File {
        match try_recovery_action_at(root).unwrap() {
            ActionAdmission::Busy(file) => file,
            ActionAdmission::Acquired(_) => panic!("expected real action contention"),
        }
    }

    fn waiter(file: File, cancelled: Arc<AtomicBool>) -> (std::thread::JoinHandle<bool>, mpsc::Receiver<()>) {
        let (tx, rx) = mpsc::channel();
        let worker = std::thread::spawn(move || {
            let checks = AtomicUsize::new(0);
            wait_for_component_action(file, Instant::now() + Duration::from_secs(10), &|| {
                // The second predicate check occurs after joining the flight.
                if checks.fetch_add(1, Ordering::Relaxed) == 1 { let _ = tx.send(()); }
                cancelled.load(Ordering::Acquire)
            })
        });
        (worker, rx)
    }

    #[test]
    fn real_lock_wait_coalesces_and_cancels_without_releasing_owner() {
        let root = TestRoot(std::env::temp_dir().join(format!("v2-update-wait-{}", super::super::app_update_files::random_update_id().unwrap())));
        fs::create_dir_all(root.0.join("data")).unwrap();
        let owner = try_component_update_access_at(&root.0).unwrap();
        let cancelled = Arc::new(AtomicBool::new(false));
        let (first, first_ready) = waiter(busy_file(&root.0), cancelled.clone());
        first_ready.recv_timeout(Duration::from_secs(3)).unwrap();
        let flight = ACTION_WAIT.lock().unwrap().as_ref().unwrap().clone();
        let (second, second_ready) = waiter(busy_file(&root.0), Arc::new(AtomicBool::new(false)));
        second_ready.recv_timeout(Duration::from_secs(3)).unwrap();
        assert!(ACTION_WAIT.lock().unwrap().as_ref().is_some_and(|current| Arc::ptr_eq(current, &flight)));
        cancelled.store(true, Ordering::Release);
        notify_recovery_waiters();
        assert!(!first.join().unwrap());
        assert!(try_component_update_access_at(&root.0).is_err());
        assert!(!second.is_finished());
        // Only the actual owner release, not cancellation or a timer, wakes
        // the remaining failed task with a successful lock-release result.
        drop(owner);
        assert!(second.join().unwrap());
        assert!(ACTION_WAIT.lock().unwrap().is_none());
        let owner = try_component_update_access_at(&root.0).unwrap();
        assert!(!wait_for_component_action(busy_file(&root.0), Instant::now(), &|| false));
        assert!(ACTION_WAIT.lock().unwrap().is_none());
        drop(owner);
        assert!(try_component_update_access_at(&root.0).is_ok());
    }
}
