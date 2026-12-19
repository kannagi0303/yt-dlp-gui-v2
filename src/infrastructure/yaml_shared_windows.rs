//! v2-owned Windows resource lifetime markers and multi-object waits.
use std::{
    ffi::c_void, io, marker::PhantomData, os::windows::io::{AsHandle, AsRawHandle},
    path::PathBuf, ptr, rc::Rc, sync::{Arc, atomic::{AtomicBool, Ordering}},
};

use super::{StopEvent, lock_yaml_until};
use windows_sys::Win32::{Foundation::FILETIME, System::Threading::{GetCurrentProcess, GetProcessTimes, OpenProcess, PROCESS_QUERY_LIMITED_INFORMATION, PROCESS_SYNCHRONIZE}};

type Raw = *mut c_void;
const WAIT_OBJECT_0: u32 = 0;
const WAIT_ABANDONED: u32 = 0x80;
const WAIT_TIMEOUT: u32 = 258;
const INFINITE: u32 = u32::MAX;
#[link(name = "kernel32")]
unsafe extern "system" {
    fn CreateMutexW(attributes: Raw, initial_owner: i32, name: *const u16) -> Raw;
    fn ReleaseMutex(mutex: Raw) -> i32;
    fn CreateEventW(attributes: Raw, manual: i32, initial: i32, name: *const u16) -> Raw;
    fn OpenEventW(access: u32, inherit: i32, name: *const u16) -> Raw;
    fn SetEvent(event: Raw) -> i32;
    fn WaitForSingleObject(handle: Raw, milliseconds: u32) -> u32;
    fn WaitForMultipleObjects(count: u32, handles: *const Raw, all: i32, milliseconds: u32) -> u32;
    fn CloseHandle(handle: Raw) -> i32;
}

fn wide(name: &str) -> Vec<u16> { name.encode_utf16().chain(Some(0)).collect() }
// Existing mutex namespace for v2-owned operations and raw files.
fn writer_name(key: &str) -> Vec<u16> {
    wide(&format!("Global\\yt-dlp-gui-v2.shared-yaml.v1.{key}.writer"))
}
fn last_error() -> io::Error { io::Error::last_os_error() }

#[derive(Debug)]
struct Handle(Raw);
// Owned, non-inheritable kernel handles may be moved/shared across threads;
// the mutex owner guard itself must never move to another thread.
unsafe impl Send for Handle {}
unsafe impl Sync for Handle {}
impl Handle {
    fn new(raw: Raw) -> io::Result<Self> {
        if raw.is_null() { Err(last_error()) } else { Ok(Self(raw)) }
    }
}
impl Drop for Handle { fn drop(&mut self) { unsafe { CloseHandle(self.0); } } }

pub(crate) struct MutexGuard { handle: Handle, _thread: PhantomData<Rc<()>> }
impl MutexGuard {
    pub(super) fn acquire(key: &str, nonblocking: bool) -> io::Result<Option<Self>> {
        Self::acquire_millis(key, if nonblocking { 0 } else { INFINITE })
    }
    fn acquire_millis(key: &str, millis: u32) -> io::Result<Option<Self>> {
        let name = writer_name(key);
        let handle = Handle::new(unsafe { CreateMutexW(ptr::null_mut(), 0, name.as_ptr()) })?;
        match unsafe { WaitForSingleObject(handle.0, millis) } {
            // Abandoned means ownership is granted, not that the last transaction committed.
            WAIT_OBJECT_0 | WAIT_ABANDONED => Ok(Some(Self { handle, _thread: PhantomData })),
            WAIT_TIMEOUT => Ok(None),
            _ => Err(last_error()),
        }
    }
}
impl Drop for MutexGuard { fn drop(&mut self) { unsafe { ReleaseMutex(self.handle.0); } } }

/// Bridges SharedYAML notifications into the v2 wait that also watches
/// owner release, process exit, and cancellation.
pub(in crate::infrastructure) struct CommitWake {
    paths: [PathBuf; 2],
    event: Arc<Handle>,
    failed: Arc<AtomicBool>,
    _subscriptions: Vec<shared_yaml::Subscription>,
}

impl CommitWake {
    pub(in crate::infrastructure) fn register(
        paths: [PathBuf; 2],
        deadline: std::time::Instant,
        stop: &StopEvent,
    ) -> Result<Option<Self>, String> {
        if stop.is_stopped() || std::time::Instant::now() >= deadline {
            return Ok(None);
        }
        // The initial snapshot also signals the event, including when a
        // commit happened before the subscription finished starting.
        let event = Arc::new(Handle::new(unsafe { CreateEventW(ptr::null_mut(), 0, 0, ptr::null()) })
            .map_err(|error| error.to_string())?);
        let failed = Arc::new(AtomicBool::new(false));
        let mut subscriptions = Vec::with_capacity(paths.len());
        for path in &paths {
            let reader = shared_yaml::open(path).map_err(|error| error.to_string())?;
            let callback_event = Arc::clone(&event);
            let callback_failed = Arc::clone(&failed);
            let subscription = reader.watch(&[], move |change| {
                if matches!(change, shared_yaml::Change::Stopped(_)) {
                    callback_failed.store(true, Ordering::Release);
                }
                if unsafe { SetEvent(callback_event.0) } == 0 {
                    callback_failed.store(true, Ordering::Release);
                }
            }).map_err(|error| error.to_string())?;
            subscriptions.push(subscription);
        }
        Ok(Some(Self { paths, event, failed, _subscriptions: subscriptions }))
    }

    pub(in crate::infrastructure) fn wait_for_resource(
        &self, resource: &ResourceWait, stop: &StopEvent, deadline: std::time::Instant,
    ) -> io::Result<ResourceWake> {
        if self.failed.load(Ordering::Acquire) { return Ok(ResourceWake::Stopped); }
        resource.wait_for_change_until(&self.event, stop, deadline)
    }

    pub(in crate::infrastructure) fn synchronize(
        &self, deadline: std::time::Instant, stop: &StopEvent,
    ) -> Result<bool, String> {
        if self.failed.load(Ordering::Acquire) { return Ok(false); }
        for path in &self.paths {
            if lock_yaml_until(path, deadline, stop)?.is_none() { return Ok(false); }
        }
        Ok(true)
    }
}

/// Unique lease lifetime, distinct from a waiter's release event. A probe
/// must not keep the presence alive after the owner exits.
#[derive(Debug)]
pub(crate) struct ResourcePresence { _handle: Handle }
impl ResourcePresence {
    fn name(id: &str) -> io::Result<Vec<u16>> {
        if id.len() != 32 || !id.bytes().all(|c| c.is_ascii_hexdigit() && !c.is_ascii_uppercase()) {
            return Err(io::Error::new(io::ErrorKind::InvalidInput, "Invalid resource lease identity"));
        }
        Ok(wide(&format!("Global\\yt-dlp-gui-v2.shared-yaml.v1.lease.{id}")))
    }
    pub(crate) fn create() -> io::Result<(String, Self)> {
        let mut random = [0u8; 16];
        getrandom::fill(&mut random).map_err(|e| io::Error::other(e.to_string()))?;
        let id = format!("{:032x}", u128::from_le_bytes(random));
        let name = Self::name(&id)?;
        let raw = unsafe { CreateEventW(ptr::null_mut(), 1, 0, name.as_ptr()) };
        let status = last_error();
        if raw.is_null() { return Err(status); }
        let handle = Handle(raw);
        if status.raw_os_error() == Some(183) {
            return Err(io::Error::other("Resource lease identity collision"));
        }
        Ok((id, Self { _handle: handle }))
    }
    pub(crate) fn exists(id: &str) -> io::Result<bool> {
        let name = Self::name(id)?;
        // SYNCHRONIZE is sufficient to open the presence object. Close the
        // probe immediately so observers do not extend its lifetime.
        let raw = unsafe { OpenEventW(0x0010_0000, 0, name.as_ptr()) };
        if raw.is_null() {
            let error = last_error();
            if error.raw_os_error() == Some(2) { Ok(false) } else { Err(error) }
        } else {
            drop(Handle(raw));
            Ok(true)
        }
    }
}

// All mode checks and acquisitions use the SAME registry document writer
// mutex. Observers never retain a mode marker; only admitted owners do.
#[derive(Debug)]
pub(crate) struct ResourceMarker { _handle: Handle }
impl ResourceMarker {
    fn name(key: &str, exclusive: bool) -> Vec<u16> {
        wide(&format!("Global\\yt-dlp-gui-v2.shared-yaml.v1.resource.{key}.{}", if exclusive { "exclusive" } else { "shared" }))
    }
    pub(crate) fn exists(key: &str, exclusive: bool) -> io::Result<bool> {
        let name = Self::name(key, exclusive);
        Ok(open_named_event(&name)?.is_some())
    }
    pub(crate) fn acquire(key: &str, exclusive: bool) -> io::Result<Self> {
        let name = Self::name(key, exclusive);
        let raw = unsafe { CreateEventW(ptr::null_mut(), 1, 0, name.as_ptr()) };
        let status = last_error();
        if raw.is_null() { return Err(status); }
        let handle = Handle(raw);
        if exclusive && status.raw_os_error() == Some(183) {
            return Err(io::Error::new(io::ErrorKind::WouldBlock, "Resource is already exclusive"));
        }
        Ok(Self { _handle: handle })
    }
}

fn open_named_event(name: &[u16]) -> io::Result<Option<Handle>> {
    let raw = unsafe { OpenEventW(0x0010_0000, 0, name.as_ptr()) };
    if raw.is_null() {
        let error = last_error();
        if error.raw_os_error() == Some(2) { Ok(None) } else { Err(error) }
    } else { Ok(Some(Handle(raw))) }
}
fn release_name(id: &str) -> io::Result<Vec<u16>> {
    // Validate the exact same ID format as the presence object.
    ResourcePresence::name(id)?;
    Ok(wide(&format!("Global\\yt-dlp-gui-v2.shared-yaml.v1.release.{id}")))
}
fn process_creation(process: Raw) -> io::Result<u64> {
    let mut creation: FILETIME = unsafe { std::mem::zeroed() };
    let mut exit: FILETIME = unsafe { std::mem::zeroed() };
    let mut kernel: FILETIME = unsafe { std::mem::zeroed() };
    let mut user: FILETIME = unsafe { std::mem::zeroed() };
    if unsafe { GetProcessTimes(process, &mut creation, &mut exit, &mut kernel, &mut user) } == 0 {
        return Err(last_error());
    }
    Ok(u64::from(creation.dwLowDateTime) | (u64::from(creation.dwHighDateTime) << 32))
}
pub(crate) fn current_process_creation() -> io::Result<u64> {
    process_creation(unsafe { GetCurrentProcess() })
}

/// A distinct manual-reset event wakes *all* waiters on normal release.
/// Waiters can hold it without prolonging the actual resource lock.
#[derive(Debug)]
pub(crate) struct ResourceRelease(Handle);
impl ResourceRelease {
    pub(crate) fn create(id: &str) -> io::Result<Self> {
        let name = release_name(id)?;
        let raw = unsafe { CreateEventW(ptr::null_mut(), 1, 0, name.as_ptr()) };
        let status = last_error();
        if raw.is_null() { return Err(status); }
        let handle = Handle(raw);
        if status.raw_os_error() == Some(183) { return Err(io::Error::other("Resource release identity collision")); }
        Ok(Self(handle))
    }
    pub(crate) fn signal(&self) -> io::Result<()> {
        if unsafe { SetEvent(self.0.0) } == 0 { Err(last_error()) } else { Ok(()) }
    }
}

/// Wait for one conflicting owner to release OR exit. PID reuse cannot
/// redirect the wait to an unrelated process. Never wait under YAML mutex.
pub(crate) struct ResourceWait { release: Handle, process: Handle }
impl ResourceWait {
    pub(crate) fn open(id: &str, pid: u32, creation: u64) -> io::Result<Option<Self>> {
        if !ResourcePresence::exists(id)? { return Ok(None); }
        let result = (|| -> io::Result<Self> {
            let release = open_named_event(&release_name(id)?)?
                .ok_or_else(|| io::Error::other("Live resource has no release event"))?;
            let process = Handle::new(unsafe { OpenProcess(PROCESS_SYNCHRONIZE | PROCESS_QUERY_LIMITED_INFORMATION, 0, pid) })?;
            if process_creation(process.0)? != creation {
                return Err(io::Error::other("Resource owner process identity changed"));
            }
            Ok(Self { release, process })
        })();
        match result {
            Ok(wait) => Ok(Some(wait)),
            Err(_) if !ResourcePresence::exists(id)? => Ok(None),
            Err(error) => Err(error),
        }
    }
    pub(crate) fn wait(&self) -> io::Result<()> {
        self.wait_millis(INFINITE).map(|_| ())
    }
    /// Wait for the owner, an API configuration commit, or shutdown. The
    /// deadline is the caller's authorization expiry, not a polling interval.
    fn wait_for_change_until(&self, event: &Handle, stop: &StopEvent,
        deadline: std::time::Instant) -> io::Result<ResourceWake> {
        let remaining = deadline.saturating_duration_since(std::time::Instant::now());
        let millis = remaining.as_millis().min(u128::from(INFINITE - 1)) as u32;
        let handles = [stop.as_handle().as_raw_handle(), event.0, self.release.0, self.process.0];
        match unsafe { WaitForMultipleObjects(4, handles.as_ptr(), 0, millis) } {
            0 | WAIT_TIMEOUT => Ok(ResourceWake::Stopped),
            1 => Ok(ResourceWake::DocumentChanged),
            2 | 3 => Ok(ResourceWake::Released),
            _ => Err(last_error()),
        }
    }
    fn wait_millis(&self, millis: u32) -> io::Result<bool> {
        let handles = [self.release.0, self.process.0];
        match unsafe { WaitForMultipleObjects(2, handles.as_ptr(), 0, millis) } {
            0 | 1 => Ok(true),
            WAIT_TIMEOUT => Ok(false),
            _ => Err(last_error()),
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) enum ResourceWake { Released, DocumentChanged, Stopped }
