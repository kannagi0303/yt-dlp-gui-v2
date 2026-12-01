//! Per-document writer mutex and in-memory broadcast registration.
//! One private auto-reset event per subscription; no files or polling.
//! The same writer mutex protects all mapping accesses and subscription admission.
use std::{ffi::c_void, io, marker::PhantomData, rc::Rc, ptr};
use windows_sys::Win32::{Foundation::FILETIME, System::Threading::{GetCurrentProcess, GetProcessTimes, OpenProcess, PROCESS_QUERY_LIMITED_INFORMATION, PROCESS_SYNCHRONIZE}};

type Raw = *mut c_void;
const WAIT_OBJECT_0: u32 = 0;
const WAIT_ABANDONED: u32 = 0x80;
const WAIT_TIMEOUT: u32 = 258;
const INFINITE: u32 = u32::MAX;
const SLOTS: usize = 128;
const SLOT_BYTES: usize = 16;
const MAPPING_BYTES: usize = SLOTS * SLOT_BYTES;
const EVENT_MODIFY_STATE: u32 = 2;
const FILE_MAP_WRITE: u32 = 2;
const PAGE_READWRITE: u32 = 4;

#[link(name = "kernel32")]
unsafe extern "system" {
    fn CreateMutexW(attributes: Raw, initial_owner: i32, name: *const u16) -> Raw;
    fn ReleaseMutex(mutex: Raw) -> i32;
    fn CreateEventW(attributes: Raw, manual: i32, initial: i32, name: *const u16) -> Raw;
    fn OpenEventW(access: u32, inherit: i32, name: *const u16) -> Raw;
    fn SetEvent(event: Raw) -> i32;
    fn ResetEvent(event: Raw) -> i32;
    fn WaitForSingleObject(handle: Raw, milliseconds: u32) -> u32;
    fn WaitForMultipleObjects(count: u32, handles: *const Raw, all: i32, milliseconds: u32) -> u32;
    fn CreateFileMappingW(file: Raw, attributes: Raw, protect: u32, high: u32, low: u32, name: *const u16) -> Raw;
    fn OpenFileMappingW(access: u32, inherit: i32, name: *const u16) -> Raw;
    fn MapViewOfFile(mapping: Raw, access: u32, high: u32, low: u32, bytes: usize) -> Raw;
    fn UnmapViewOfFile(address: *const c_void) -> i32;
    fn CloseHandle(handle: Raw) -> i32;
}

fn wide(name: &str) -> Vec<u16> { name.encode_utf16().chain(Some(0)).collect() }
fn object_name(key: &str, suffix: &str) -> Vec<u16> {
    wide(&format!("Local\\yt-dlp-gui-v2.shared-yaml.v1.{key}.{suffix}"))
}
// Writers must agree even in different Windows logon sessions. The event
// registry is session-local: Global file mappings require extra privileges.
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
    pub(super) fn acquire_until_stop(key: &str, stop: &StopEvent) -> io::Result<Option<Self>> {
        Self::acquire_interruptible(key, stop, INFINITE)
    }
    pub(super) fn acquire_until_deadline_or_stop(key: &str, stop: &StopEvent,
        deadline: std::time::Instant) -> io::Result<Option<Self>> {
        let millis = deadline.saturating_duration_since(std::time::Instant::now())
            .as_millis().min(u128::from(INFINITE - 1)) as u32;
        Self::acquire_interruptible(key, stop, millis)
    }
    fn acquire_interruptible(key: &str, stop: &StopEvent, millis: u32) -> io::Result<Option<Self>> {
        let name = writer_name(key);
        let handle = Handle::new(unsafe { CreateMutexW(ptr::null_mut(), 0, name.as_ptr()) })?;
        let handles = [stop.0.0, handle.0];
        match unsafe { WaitForMultipleObjects(2, handles.as_ptr(), 0, millis) } {
            0 | WAIT_TIMEOUT => Ok(None),
            1 | 0x81 => Ok(Some(Self { handle, _thread: PhantomData })),
            _ => Err(last_error()),
        }
    }
}
impl Drop for MutexGuard { fn drop(&mut self) { unsafe { ReleaseMutex(self.handle.0); } } }

/// Mapping is page-file backed and lives only while a subscriber/publisher holds it.
struct Registry { view: Raw, _handle: Handle }
// A mapping may be moved to the subscription worker. Every read/write of its
// bytes is protected by the matching cross-process writer mutex.
unsafe impl Send for Registry {}
impl Registry {
    fn open(key: &str, create: bool) -> io::Result<Option<Self>> {
        let name = object_name(key, "subscribers");
        let raw = if create {
            unsafe { CreateFileMappingW((-1isize) as Raw, ptr::null_mut(), PAGE_READWRITE, 0, MAPPING_BYTES as u32, name.as_ptr()) }
        } else {
            unsafe { OpenFileMappingW(FILE_MAP_WRITE, 0, name.as_ptr()) }
        };
        if raw.is_null() {
            let error = last_error();
            if !create && error.raw_os_error() == Some(2) { return Ok(None); }
            return Err(error);
        }
        let handle = Handle(raw);
        let view = unsafe { MapViewOfFile(handle.0, FILE_MAP_WRITE, 0, 0, MAPPING_BYTES) };
        if view.is_null() { return Err(last_error()); }
        Ok(Some(Self { view, _handle: handle }))
    }
    fn slot(&self, i: usize) -> [u8; SLOT_BYTES] {
        let mut id = [0; SLOT_BYTES];
        unsafe { ptr::copy_nonoverlapping(self.view.cast::<u8>().add(i * SLOT_BYTES), id.as_mut_ptr(), SLOT_BYTES); }
        id
    }
    fn set_slot(&mut self, i: usize, id: [u8; SLOT_BYTES]) {
        unsafe { ptr::copy_nonoverlapping(id.as_ptr(), self.view.cast::<u8>().add(i * SLOT_BYTES), SLOT_BYTES); }
    }
}
impl Drop for Registry { fn drop(&mut self) { unsafe { UnmapViewOfFile(self.view); } } }

fn event_name(key: &str, id: [u8; SLOT_BYTES]) -> Vec<u16> {
    object_name(key, &format!("event-{:032x}", u128::from_le_bytes(id)))
}
fn open_subscriber(key: &str, id: [u8; SLOT_BYTES]) -> io::Result<Option<Handle>> {
    let name = event_name(key, id);
    let raw = unsafe { OpenEventW(EVENT_MODIFY_STATE, 0, name.as_ptr()) };
    if raw.is_null() {
        let error = last_error();
        if error.raw_os_error() == Some(2) { Ok(None) } else { Err(error) }
    } else { Ok(Some(Handle(raw))) }
}

/// Signal BEFORE rename while writer mutex is held. Receivers take the same
/// mutex before reading. This closes the crash-after-commit/before-signal gap.
/// Failed commits wake readers internally but never emit a committed event.
pub(super) fn signal_subscribers(key: &str) -> io::Result<()> {
    let Some(mut registry) = Registry::open(key, false)? else { return Ok(()); };
    for i in 0..SLOTS {
        let id = registry.slot(i);
        if id == [0; SLOT_BYTES] { continue; }
        match open_subscriber(key, id)? {
            Some(event) => if unsafe { SetEvent(event.0) } == 0 { return Err(last_error()); },
            None => registry.set_slot(i, [0; SLOT_BYTES]),
        }
    }
    Ok(())
}

pub(super) struct Listener { event: Handle, _registry: Registry }
impl Listener {
    /// Caller holds writer mutex through registration and initial snapshot.
    pub(super) fn register(key: &str) -> io::Result<Self> {
        let mut registry = Registry::open(key, true)?.ok_or_else(|| io::Error::other("Missing YAML subscriber registry"))?;
        let mut available = None;
        for i in 0..SLOTS {
            let id = registry.slot(i);
            if id == [0; SLOT_BYTES] || open_subscriber(key, id)?.is_none() {
                registry.set_slot(i, [0; SLOT_BYTES]);
                available = Some(i);
                break;
            }
        }
        let i = available.ok_or_else(|| io::Error::other("YAML subscriber limit reached (128 per document)"))?;
        let mut id = [0; SLOT_BYTES];
        getrandom::fill(&mut id).map_err(|e| io::Error::other(e.to_string()))?;
        if id == [0; SLOT_BYTES] { return Err(io::Error::other("Invalid random subscriber ID")); }
        let name = event_name(key, id);
        let event = Handle::new(unsafe { CreateEventW(ptr::null_mut(), 0, 0, name.as_ptr()) })?;
        if last_error().raw_os_error() == Some(183) { return Err(io::Error::other("Subscriber ID collision")); }
        registry.set_slot(i, id);
        Ok(Self { event, _registry: registry })
    }
    pub(super) fn wait(&self, stop: &StopEvent) -> io::Result<bool> {
        let handles = [stop.0.0, self.event.0];
        match unsafe { WaitForMultipleObjects(2, handles.as_ptr(), 0, INFINITE) } {
            WAIT_OBJECT_0 => Ok(false),
            1 => Ok(true),
            _ => Err(last_error()),
        }
    }
    // Reset after taking writer mutex; any commits before this snapshot are
    // covered by the snapshot, and future writers can signal after release.
    pub(super) fn reset(&self) -> io::Result<()> {
        if unsafe { ResetEvent(self.event.0) } == 0 { Err(last_error()) } else { Ok(()) }
    }
}

#[derive(Debug)]
pub(crate) struct StopEvent(Handle);
impl StopEvent {
    pub(crate) fn new() -> io::Result<Self> {
        Handle::new(unsafe { CreateEventW(ptr::null_mut(), 1, 0, ptr::null()) }).map(Self)
    }
    pub(crate) fn stop(&self) { unsafe { SetEvent(self.0.0); } }
    pub(crate) fn is_stopped(&self) -> bool { unsafe { WaitForSingleObject(self.0.0, 0) == WAIT_OBJECT_0 } }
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
    pub(super) fn wait_for_change_until(&self, listener: &Listener, stop: &StopEvent,
        deadline: std::time::Instant) -> io::Result<ResourceWake> {
        let remaining = deadline.saturating_duration_since(std::time::Instant::now());
        let millis = remaining.as_millis().min(u128::from(INFINITE - 1)) as u32;
        let handles = [stop.0.0, listener.event.0, self.release.0, self.process.0];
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
