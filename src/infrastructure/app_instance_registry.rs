//! Process-lifetime registration and cross-process cache cleanup exclusion.
//! The Windows gate is installation-local data, outside disposable cache.
//! Handle-based retirement never deletes a gate while any opener is alive.
use crate::infrastructure::cache_lock::CacheLock;
use std::fs;
#[cfg(not(windows))]
use std::fs::OpenOptions;
use std::io::{self, ErrorKind};
#[cfg(not(windows))]
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

use serde::{Deserialize, Serialize};

use super::runtime_paths::{application_root, cache_metadata_is_link};
use super::yaml_store::read_yaml_file;

static REGISTERED: AtomicBool = AtomicBool::new(false);

#[derive(Serialize, Deserialize)]
struct AppInstanceRecord {
    pid: u32,
    exe_path: PathBuf,
    started_at_unix: u64,
    // Old records do not have this field. A live legacy PID is treated
    // conservatively as busy, even if its identity cannot be verified.
    #[serde(default)]
    creation_time: Option<u64>,
    #[serde(default)]
    settings_watch: bool,
}

pub(crate) struct AppInstanceGuard {
    path: PathBuf,
}

impl Drop for AppInstanceGuard {
    fn drop(&mut self) {
        REGISTERED.store(false, Ordering::Release);
        // Unique marker name prevents removing a newer process's record.
        // A failed removal is recovered by the next lifetime scan.
        let _ = fs::remove_file(&self.path);
    }
}

fn ensure_plain_directory(path: &Path) -> io::Result<()> {
    match fs::create_dir(path) {
        Ok(()) => {},
        Err(error) if error.kind() == ErrorKind::AlreadyExists => {},
        Err(error) => return Err(error),
    }
    let metadata = fs::symlink_metadata(path)?;
    if !metadata.is_dir() || cache_metadata_is_link(&metadata) {
        return Err(io::Error::new(ErrorKind::InvalidInput, "Instance registry directory is not a plain directory"));
    }
    Ok(())
}

fn registry_directory(root: &Path, parts: &[&str], create: bool) -> io::Result<Option<PathBuf>> {
    let mut path = root.to_path_buf();
    for part in parts {
        path.push(part);
        if create {
            ensure_plain_directory(&path)?;
        } else {
            match fs::symlink_metadata(&path) {
                Ok(metadata) if metadata.is_dir() && !cache_metadata_is_link(&metadata) => {},
                Err(error) if error.kind() == ErrorKind::NotFound => return Ok(None),
                Err(error) => return Err(error),
                _ => return Err(io::Error::new(ErrorKind::InvalidInput, "Unsafe instance registry directory")),
            }
        }
    }
    Ok(Some(path))
}

fn open_registry_gate(root: &Path) -> io::Result<CacheLock> {
    super::cache_lock::open_at(root, "instance.lock")
}

/// Serialize the creation and owner-marker verification of custom cache roots.
/// Unlike cleanup, this does not require all other registered instances to exit.
pub(super) fn lock_cache_initialization() -> io::Result<CacheLock> {
    super::process_guard::reap_uncertain_jobs();
    let gate = open_registry_gate(&application_root())?;
    // Initial creation is rare. If another reader is still active, return
    // busy instead of waiting indefinitely behind a deferred local lease.
    gate.try_lock()?;
    Ok(gate)
}

/// Detached cache workers and short tool probes may run outside the GUI busy flags.
/// Hold shared access throughout their cache lifetime, excluding cleanup
/// without serializing independent workers.
pub(crate) fn lock_background_cache_access() -> io::Result<CacheLock> {
    let gate = open_registry_gate(&application_root())?;
    gate.lock_shared()?;
    Ok(gate)
}

/// Tracked children may start inside an existing shared-cache scope. Do not
/// block on a second reader while a writer might be queued. Fail admission
/// rather than launch a tool without its own lifetime protection.
pub(crate) fn try_child_cache_access() -> io::Result<CacheLock> {
    super::process_guard::reap_uncertain_jobs();
    let gate = open_registry_gate(&application_root())?;
    gate.try_lock_shared().map_err(|error| match error {
        std::fs::TryLockError::WouldBlock => io::Error::new(ErrorKind::WouldBlock, "Cache coordination is busy; tool launch deferred"),
        std::fs::TryLockError::Error(error) => error,
    })?;
    Ok(gate)
}

pub(crate) fn register_app_instance() -> io::Result<AppInstanceGuard> {
    register_instance(false)
}

pub(super) fn register_settings_watch() -> io::Result<AppInstanceGuard> {
    register_instance(true)
}

fn register_instance(settings_watch: bool) -> io::Result<AppInstanceGuard> {
    let gate = open_registry_gate(&application_root())?;
    // A process waiting on admission already has its EXE mapped. Do not
    // keep it waiting for an updater that needs to replace that same file.
    let deadline = Instant::now() + Duration::from_millis(400);
    loop {
        match gate.try_lock_shared() {
            Ok(()) => break,
            Err(std::fs::TryLockError::WouldBlock) if Instant::now() < deadline => {
                std::thread::sleep(Duration::from_millis(25));
            }
            Err(std::fs::TryLockError::WouldBlock) => {
                return Err(io::Error::new(ErrorKind::WouldBlock, "Application maintenance is in progress; try again shortly"));
            }
            Err(std::fs::TryLockError::Error(error)) => return Err(error),
        }
    }
    let dir = registry_directory(&application_root(), &["data", "instances"], true)?.ok_or_else(|| io::Error::other("Instance registry is unavailable"))?;
    if !settings_watch {
        super::cache_lock::reap_idle_at(&application_root());
    }
    let pid = std::process::id();
    let creation_time = match process_lifetime(pid) {
        ProcessLifetime::Running(time) => time,
        _ => return Err(io::Error::other("Could not determine current process lifetime")),
    };
    let now = SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default();
    let record = AppInstanceRecord {
        pid,
        exe_path: std::env::current_exe()?,
        started_at_unix: now.as_secs(),
        creation_time,
        settings_watch,
    };
    let text = serde_yaml::to_string(&record).map_err(io::Error::other)?;
    let path = dir.join(format!("{}-{}.yaml", pid, now.as_nanos()));
    write_instance_record(&path, &text)?;
    REGISTERED.store(true, Ordering::Release);
    Ok(AppInstanceGuard { path })
}

#[cfg(windows)]
fn write_instance_record(path: &Path, text: &str) -> io::Result<()> {
    let mut transaction = shared_yaml::open(path).and_then(|reader| reader.lock_text())
        .map_err(io::Error::other)?;
    if transaction.bytes().is_some() {
        return Err(io::Error::new(ErrorKind::AlreadyExists, "Instance record already exists"));
    }
    transaction.replace(text).map_err(io::Error::other)
}

#[cfg(not(windows))]
fn write_instance_record(path: &Path, text: &str) -> io::Result<()> {
    let mut file = OpenOptions::new().write(true).create_new(true).open(path)?;
    if let Err(error) = file.write_all(text.as_bytes()) {
        drop(file);
        let _ = fs::remove_file(path);
        return Err(error);
    }
    Ok(())
}

/// The returned OS lock must live through the entire deletion operation.
pub(crate) fn try_cache_cleanup_access() -> io::Result<CacheLock> {
    super::process_guard::reap_uncertain_jobs();
    if !REGISTERED.load(Ordering::Acquire) {
        return Err(io::Error::other("This v2 process is not registered"));
    }
    let gate = open_registry_gate(&application_root())?;
    gate.try_lock()?;
    if scan_other_instances(&application_root(), true, None)? != 0 {
        return Err(io::Error::new(ErrorKind::WouldBlock, "Another v2 instance is active or could not be verified"));
    }
    Ok(gate)
}

pub(crate) fn other_registered_app_instances() -> usize {
    // Update callers only require a conservative busy snapshot; this is not
    // an update-runner lifetime lock.
    try_cache_cleanup_access().map(|_| 0).unwrap_or(1)
}

/// The detached updater uses the original installation's registry, not its
/// copied executable's directory. Block new registrations until apply ends.
pub(super) fn try_app_update_access(root: &Path, target: &Path) -> io::Result<CacheLock> {
    let gate = open_registry_gate(root)?;
    gate.try_lock()?;
    if scan_other_instances(root, false, Some(target))? != 0 {
        return Err(io::Error::new(ErrorKind::WouldBlock, "Another process is using the target executable or could not be verified"));
    }
    Ok(gate)
}

fn scan_other_instances(root: &Path, require_self: bool, target: Option<&Path>) -> io::Result<usize> {
    let Some(dir) = registry_directory(root, &["data", "instances"], false)? else {
        return Err(io::Error::other("Instance registry disappeared"));
    };
    let mut count = 0;
    let mut found_self = false;
    let target = target.map(|path| path.canonicalize().unwrap_or_else(|_| path.to_owned()));
    let mut directories = vec![(dir, true)];
    // Read legacy markers without relocating or rewriting them. An older
    // process may still be using the portable cache.
    if let Some(legacy) = registry_directory(root, &["cache", "temp", "runtime", "instances"], false)? {
        directories.push((legacy, false));
    }
    for (directory, is_current_registry) in directories {
        for entry in fs::read_dir(directory)? {
            let path = entry?.path();
            let metadata = match fs::symlink_metadata(&path) {
                Ok(metadata) => metadata,
                Err(error) if error.kind() == ErrorKind::NotFound => continue,
                Err(error) => return Err(error),
            };
            if !metadata.is_file() || cache_metadata_is_link(&metadata) {
                count += 1;
                continue;
            }
            if !path.extension().is_some_and(|extension| extension.eq_ignore_ascii_case("yaml")) {
                count += 1;
                continue;
            }
            let Some(record) = read_yaml_file::<AppInstanceRecord>(&path) else {
                // Only remove a malformed marker if its recognized filename
                // identifies a PID that Windows confirms has exited.
                if marker_pid(&path).is_some_and(|pid| matches!(process_lifetime(pid), ProcessLifetime::Exited)) {
                    let _ = fs::remove_file(&path);
                } else {
                    count += 1;
                }
                continue;
            };
            if marker_pid(&path) != Some(record.pid) {
                count += 1;
                continue;
            }
            match process_lifetime(record.pid) {
                ProcessLifetime::Exited => {
                    let _ = fs::remove_file(&path);
                }
                ProcessLifetime::Running(actual) => {
                    if matches!((record.creation_time, actual), (Some(expected), Some(actual)) if expected != actual) {
                        let _ = fs::remove_file(&path);
                    } else if record.pid != std::process::id() {
                        let verified = is_current_registry && actual.is_some() && record.creation_time == actual;
                        let blocks = match target.as_ref() {
                            None => !(verified && record.settings_watch),
                            Some(target) => !verified || record.exe_path.canonicalize().map_or(true, |exe| {
                                    if cfg!(windows) {
                                        exe.as_os_str().eq_ignore_ascii_case(target.as_os_str())
                                    } else {
                                        exe == *target
                                    }
                                }),
                        };
                        if blocks {
                            count += 1;
                        }
                    } else if is_current_registry && record.creation_time == actual {
                        found_self = true;
                    }
                }
                ProcessLifetime::Unknown => count += 1,
            }
        }
    }
    if require_self && !found_self {
        return Err(io::Error::other("Current instance marker is missing"));
    }
    Ok(count)
}

fn marker_pid(path: &Path) -> Option<u32> {
    let stem = path.file_stem()?.to_str()?;
    let pid = match stem.split_once('-') {
        Some((pid, nonce)) if nonce.parse::<u128>().is_ok() => pid,
        Some(_) => return None,
        None => stem,
    };
    pid.parse::<u32>().ok().filter(|pid| *pid != 0)
}

enum ProcessLifetime {
    Running(Option<u64>),
    Exited,
    Unknown,
}

#[cfg(windows)]
fn process_lifetime(pid: u32) -> ProcessLifetime {
    use windows_sys::Win32::Foundation::{CloseHandle, ERROR_INVALID_PARAMETER, FILETIME, WAIT_OBJECT_0, WAIT_TIMEOUT};
    use windows_sys::Win32::System::Threading::{GetProcessTimes, OpenProcess, WaitForSingleObject, PROCESS_QUERY_LIMITED_INFORMATION, PROCESS_SYNCHRONIZE};
    if pid == 0 {
        return ProcessLifetime::Unknown;
    }
    let handle = unsafe { OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION | PROCESS_SYNCHRONIZE, 0, pid) };
    if handle.is_null() {
        return if io::Error::last_os_error().raw_os_error() == Some(ERROR_INVALID_PARAMETER as i32) {
            ProcessLifetime::Exited
        } else {
            ProcessLifetime::Unknown
        };
    }
    let result = match unsafe { WaitForSingleObject(handle, 0) } {
        WAIT_OBJECT_0 => ProcessLifetime::Exited,
        WAIT_TIMEOUT => {
            let mut creation: FILETIME = unsafe { std::mem::zeroed() };
            let mut exit: FILETIME = unsafe { std::mem::zeroed() };
            let mut kernel: FILETIME = unsafe { std::mem::zeroed() };
            let mut user: FILETIME = unsafe { std::mem::zeroed() };
            if unsafe { GetProcessTimes(handle, &mut creation, &mut exit, &mut kernel, &mut user) } != 0 {
                ProcessLifetime::Running(Some((u64::from(creation.dwHighDateTime) << 32) | u64::from(creation.dwLowDateTime)))
            } else {
                ProcessLifetime::Unknown
            }
        }
        _ => ProcessLifetime::Unknown,
    };
    unsafe { CloseHandle(handle); }
    result
}

#[cfg(not(windows))]
fn process_lifetime(pid: u32) -> ProcessLifetime {
    if pid == std::process::id() {
        ProcessLifetime::Running(None)
    } else {
        // No platform-specific process identity probe on this target.
        ProcessLifetime::Unknown
    }
}
