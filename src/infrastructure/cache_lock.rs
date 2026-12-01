//! Installation-wide resource guards. Windows managed tools, delivery,
//! Cookie writes and Music cache keys use Shared YAML admission and live
//! named kernel markers. Whole-cache access retains one installation-local OS file lock;
//! diagnostics use direct kernel synchronization without YAML writes.
use std::{
    fs::{self, File, OpenOptions, TryLockError},
    io::{self, ErrorKind},
    path::{Path, PathBuf},
    sync::Mutex,
};

use super::runtime_paths::{application_root, cache_metadata_is_link, plain_cache_directory};

#[derive(Debug)]
pub(crate) struct CacheLock {
    path: PathBuf,
    file: Mutex<Option<File>>,
    #[cfg(windows)]
    usage: Option<super::yaml_resource_usage::ResourceUsage>,
    #[cfg(windows)]
    lease: Mutex<Option<super::yaml_resource_usage::ResourceLease>>,
}

/// Exclusive ownership of one flat download attempt. Its existing workspace
/// YAML is the durable record; no second resource ledger entry is needed.
/// A named event is atomically reserved on Windows and can follow the child
/// job across threads. The installation cache gate still protects whole-root
/// operations and app replacement.
#[derive(Debug)]
pub(crate) struct DownloadTaskLease {
    #[cfg(windows)]
    _marker: super::yaml_store::ResourceMarker,
    #[cfg(not(windows))]
    _lock: CacheLock,
}

impl DownloadTaskLease {
    pub(super) fn try_acquire(id: &str) -> io::Result<Self> {
        if !super::download_workspace::valid_attempt_id(id) {
            return Err(io::Error::new(ErrorKind::InvalidInput, "Invalid download task ID"));
        }
        #[cfg(windows)]
        {
            let root = application_root().canonicalize()?;
            let installation = super::sha256::sha256_hex_bytes(root.to_string_lossy().to_lowercase().as_bytes());
            let marker = super::yaml_store::ResourceMarker::acquire(&format!("{installation}.download.{id}"), true)?;
            Ok(Self { _marker: marker })
        }
        #[cfg(not(windows))]
        {
            let lock = open(&format!("task-{id}.lock"))?;
            lock.try_lock()?;
            Ok(Self { _lock: lock })
        }
    }
}

pub(crate) fn open(name: &str) -> io::Result<CacheLock> {
    open_at(&application_root(), name)
}

/// Detached updaters pass the original installation root explicitly.
pub(super) fn open_at(root: &Path, name: &str) -> io::Result<CacheLock> {
    if !is_lock_name(name) {
        return Err(io::Error::new(
            ErrorKind::InvalidInput,
            "Unknown cache lock name",
        ));
    }
    #[cfg(windows)]
    if let Some(usage) = super::yaml_resource_usage::ResourceUsage::for_lock(root, name)? {
        return Ok(CacheLock {
            path: root.join("cache").join("lock").join(name),
            file: Mutex::new(None),
            usage: Some(usage),
            lease: Mutex::new(None),
        });
    }
    // The installation gate is coordination state, not cached payload.
    // Keep it independent of the selected Cache, and do not create a second
    // portable cache/lock tree just to obtain this one OS file lock.
    #[cfg(windows)]
    let path = if name == "instance.lock" {
        let data = root.join("data");
        match fs::create_dir(&data) {
            Ok(()) => {},
            Err(error) if error.kind() == ErrorKind::AlreadyExists => {},
            Err(error) => return Err(error),
        }
        if !plain_cache_directory(&data) {
            return Err(io::Error::new(ErrorKind::InvalidInput, "Unsafe instance gate directory"));
        }
        data.join(name)
    } else {
        directory(root)?.join(name)
    };
    #[cfg(not(windows))]
    let path = directory(root)?.join(name);
    let file = open_file(&path, true)?;
    Ok(CacheLock {
        path,
        file: Mutex::new(Some(file)),
        #[cfg(windows)]
        usage: None,
        #[cfg(windows)]
        lease: Mutex::new(None),
    })
}

pub(crate) fn open_for_path(kind: &str, path: &Path) -> io::Result<CacheLock> {
    let canonical = path.canonicalize()?;
    open_key(kind, canonical)
}

/// An atomically replaced file may not exist yet. Key on its name in the
/// canonical parent rather than the identity of any particular file object.
pub(super) fn open_for_file(kind: &str, path: &Path) -> io::Result<CacheLock> {
    let parent = path
        .parent()
        .filter(|p| !p.as_os_str().is_empty())
        .unwrap_or(Path::new("."));
    let name = path
        .file_name()
        .ok_or_else(|| io::Error::new(ErrorKind::InvalidInput, "Missing lock target name"))?;
    let parent = parent.canonicalize()?;
    #[cfg(windows)]
    let canonical = parent.join(name.to_string_lossy().to_lowercase());
    #[cfg(not(windows))]
    let canonical = parent.join(name);
    open_key(kind, canonical)
}

fn path_key(path: &Path) -> String {
    #[cfg(windows)]
    let bytes: Vec<u8> = {
        // Windows managed paths are case-insensitive. Match the identity
        // convention used by the installation and Shared YAML writer keys.
        path.to_string_lossy().to_lowercase().encode_utf16()
            .flat_map(u16::to_le_bytes).collect()
    };
    #[cfg(not(windows))]
    let bytes = path.as_os_str().as_encoded_bytes();
    super::sha256::sha256_hex_bytes(&bytes)
}

fn open_key(kind: &str, path: PathBuf) -> io::Result<CacheLock> {
    open(&format!("{kind}-{}.lock", path_key(&path)))
}

/// The operation journal is written and rotated on the calling thread. A
/// short native mutex is enough; do not register a durable resource lease.
#[cfg(windows)]
pub(super) fn lock_operations_log(directory: &Path) -> io::Result<super::yaml_store::OperationMutexGuard> {
    let key = path_key(&directory.canonicalize()?);
    super::yaml_store::lock_operation(&format!("diagnostics.operations.{key}"))
}

#[cfg(not(windows))]
pub(super) fn lock_operations_log(directory: &Path) -> io::Result<CacheLock> {
    let lock = open_for_path("operations", directory)?;
    lock.lock()?;
    Ok(lock)
}

// Startup diagnostics retains its exclusive ownership for the sink lifetime,
// and the sink may be dropped from a different thread. Use a presence-only
// event rather than a thread-owned mutex or a durable YAML transaction.
#[cfg(windows)]
pub(super) type StartupLogLease = super::yaml_store::ResourceMarker;
#[cfg(not(windows))]
pub(super) type StartupLogLease = CacheLock;

pub(super) fn try_startup_log_lease(directory: &Path) -> io::Result<StartupLogLease> {
    #[cfg(windows)]
    {
        let key = path_key(&directory.canonicalize()?);
        StartupLogLease::acquire(&format!("diagnostics.startup.{key}"), true)
    }
    #[cfg(not(windows))]
    {
        let lock = open_for_path("startup", directory)?;
        lock.try_lock()?;
        Ok(lock)
    }
}

fn directory(root: &Path) -> io::Result<PathBuf> {
    let cache = root.join("cache");
    let locks = cache.join("lock");
    for path in [&cache, &locks] {
        match fs::create_dir(path) {
            Ok(()) => {}
            Err(error) if error.kind() == ErrorKind::AlreadyExists => {}
            Err(error) => return Err(error),
        }
        if !plain_cache_directory(path) {
            return Err(io::Error::new(
                ErrorKind::InvalidInput,
                "Unsafe cache lock directory",
            ));
        }
    }
    Ok(locks)
}

fn is_lock_name(name: &str) -> bool {
    if matches!(
        name,
        "instance.lock"
            | "component.lock"
            | "delivery.lock"
            | "cookies.lock"
            | "yt-dlp-use.lock"
            | "ffmpeg-use.lock"
            | "deno-use.lock"
            | "aria2c-use.lock"
            | "gallery-dl-use.lock"
    ) {
        return true;
    }
    let Some((kind, id)) = name
        .strip_suffix(".lock")
        .and_then(|stem| stem.rsplit_once('-'))
    else {
        return false;
    };
    if kind == "task" { return super::download_workspace::valid_attempt_id(id); }
    matches!(
        kind,
        "config" | "audio" | "audio-gen" | "cover" | "lyrics" | "operations" | "startup"
    ) && id.len() == 64
        && id
            .bytes()
            .all(|byte| byte.is_ascii_hexdigit() && !byte.is_ascii_uppercase())
}

fn validate_file(file: &File) -> io::Result<()> {
    let metadata = file.metadata()?;
    if !metadata.is_file() || metadata.len() != 0 || cache_metadata_is_link(&metadata) {
        return Err(io::Error::new(
            ErrorKind::InvalidInput,
            "Unsafe cache lock file",
        ));
    }
    Ok(())
}

fn open_file(path: &Path, create: bool) -> io::Result<File> {
    let mut options = OpenOptions::new();
    options
        .read(true)
        .write(true)
        .create(create)
        .truncate(false);
    #[cfg(windows)]
    {
        use std::os::windows::fs::OpenOptionsExt;
        use windows_sys::Win32::Storage::FileSystem::{
            FILE_FLAG_OPEN_REPARSE_POINT, FILE_SHARE_READ, FILE_SHARE_WRITE,
        };
        // Ordinary users, including waiters, prevent the deletion handle from opening.
        options
            .share_mode(FILE_SHARE_READ | FILE_SHARE_WRITE)
            .custom_flags(FILE_FLAG_OPEN_REPARSE_POINT);
    }
    #[cfg(unix)]
    if fs::symlink_metadata(path).is_ok_and(|metadata| metadata.file_type().is_symlink()) {
        return Err(io::Error::new(
            ErrorKind::InvalidInput,
            "Unsafe cache lock file",
        ));
    }
    #[cfg(windows)]
    let file = {
        use windows_sys::Win32::Foundation::{ERROR_ACCESS_DENIED, ERROR_SHARING_VIOLATION};
        // A deletion handle holds the name only through one synchronous close.
        let mut attempt = 0;
        loop {
            match options.open(path) {
                Err(error)
                    if create
                        && attempt < 8
                        && matches!(
                            error.raw_os_error().map(|code| code as u32),
                            Some(ERROR_ACCESS_DENIED | ERROR_SHARING_VIOLATION)
                        ) =>
                {
                    attempt += 1;
                    std::thread::sleep(std::time::Duration::from_millis(1));
                }
                result => break result?,
            }
        }
    };
    #[cfg(not(windows))]
    let file = options.open(path)?;
    validate_file(&file)?;
    Ok(file)
}

impl CacheLock {
    fn acquire(
        &self,
        lock: impl Fn(&File) -> Result<(), TryLockError>,
        #[allow(unused_variables)] shared: bool,
        #[allow(unused_variables)] nonblocking: bool,
    ) -> Result<(), TryLockError> {
        #[cfg(windows)]
        if let Some(usage) = &self.usage {
            use super::yaml_resource_usage::Mode;
            let mut slot = self.lease.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
            if slot.is_some() {
                return Err(TryLockError::Error(io::Error::other("Resource guard already acquired")));
            }
            let mode = if shared { Mode::Shared } else { Mode::Exclusive };
            *slot = Some(usage.acquire(mode, nonblocking).map_err(|error| {
                if error.kind() == ErrorKind::WouldBlock { TryLockError::WouldBlock }
                else { TryLockError::Error(error) }
            })?);
            return Ok(());
        }
        #[allow(unused_mut)]
        let mut slot = self
            .file
            .lock()
            .unwrap_or_else(std::sync::PoisonError::into_inner);
        loop {
            let file = slot.as_ref().expect("live cache lock handle");
            lock(file)?;
            #[cfg(unix)]
            {
                // An opener may have reached the old inode before idle cleanup.
                // A lock acquired on that inode gives no right to use the resource.
                if !is_current_file(&self.path, file).map_err(TryLockError::Error)? {
                    file.unlock().map_err(TryLockError::Error)?;
                    *slot = Some(open_file(&self.path, true).map_err(TryLockError::Error)?);
                    continue;
                }
            }
            return Ok(());
        }
    }

    pub(crate) fn lock(&self) -> io::Result<()> {
        self.acquire(|file| file.lock().map_err(TryLockError::Error), false, false)
            .map_err(io::Error::from)
    }

    pub(crate) fn lock_shared(&self) -> io::Result<()> {
        self.acquire(|file| file.lock_shared().map_err(TryLockError::Error), true, false)
            .map_err(io::Error::from)
    }

    pub(crate) fn try_lock(&self) -> Result<(), TryLockError> {
        self.acquire(File::try_lock, false, true)
    }

    pub(crate) fn try_lock_shared(&self) -> Result<(), TryLockError> {
        self.acquire(File::try_lock_shared, true, true)
    }

    pub(crate) fn unlock(&self) -> io::Result<()> {
        #[cfg(windows)]
        if self.usage.is_some() {
            drop(self.lease.lock().unwrap_or_else(std::sync::PoisonError::into_inner).take());
            return Ok(());
        }
        let slot = self
            .file
            .lock()
            .unwrap_or_else(std::sync::PoisonError::into_inner);
        slot.as_ref().expect("live cache lock handle").unlock()?;
        Ok(())
    }
}

impl Drop for CacheLock {
    fn drop(&mut self) {
        drop(
            self.file
                .get_mut()
                .unwrap_or_else(std::sync::PoisonError::into_inner)
                .take(),
        );
        #[cfg(windows)]
        if self.usage.is_some() {
            drop(self.lease.get_mut().unwrap_or_else(std::sync::PoisonError::into_inner).take());
            return;
        }
        remove_idle(&self.path);
    }
}

/// An interrupted owner cannot run Drop. Sweep only our empty, known lock
/// files and use the same non-blocking retirement as a normal release.
pub(super) fn reap_idle_at(root: &Path) {
    #[cfg(windows)]
    remove_idle(&root.join("data").join("instance.lock"));
    let path = root.join("cache").join("lock");
    if !plain_cache_directory(&root.join("cache")) || !plain_cache_directory(&path) {
        return;
    }
    if let Ok(entries) = fs::read_dir(path) {
        for entry in entries.flatten() {
            if entry.file_name().to_str().is_some_and(is_lock_name) {
                remove_idle(&entry.path());
            }
        }
    }
}

fn remove_idle(path: &Path) {
    let Some(parent) = path.parent() else {
        return;
    };
    if plain_cache_directory(parent) && parent.parent().is_some_and(plain_cache_directory) {
        retire_file(path);
    }
}

#[cfg(windows)]
fn retire_file(path: &Path) {
    use std::os::windows::{fs::OpenOptionsExt, io::AsRawHandle};
    use windows_sys::Win32::Storage::FileSystem::{
        DELETE, FILE_DISPOSITION_INFO, FILE_FLAG_OPEN_REPARSE_POINT, FILE_READ_ATTRIBUTES,
        FileDispositionInfo, SetFileInformationByHandle,
    };
    let Ok(file) = OpenOptions::new()
        .access_mode(DELETE | FILE_READ_ATTRIBUTES)
        .share_mode(0)
        .custom_flags(FILE_FLAG_OPEN_REPARSE_POINT)
        .open(path)
    else {
        return;
    };
    if validate_file(&file).is_err() {
        return;
    }
    let disposition = FILE_DISPOSITION_INFO { DeleteFile: 1 };
    // Use the validated, exclusive handle through close. No path-based unlink
    // follows a separate idle check that another opener could race.
    unsafe {
        SetFileInformationByHandle(
            file.as_raw_handle(),
            FileDispositionInfo,
            (&disposition as *const FILE_DISPOSITION_INFO).cast(),
            std::mem::size_of_val(&disposition) as u32,
        );
    }
}

#[cfg(unix)]
fn is_current_file(path: &Path, file: &File) -> io::Result<bool> {
    use std::os::unix::fs::MetadataExt;
    let opened = file.metadata()?;
    match fs::symlink_metadata(path) {
        Ok(current) => {
            Ok(current.is_file() && current.dev() == opened.dev() && current.ino() == opened.ino())
        }
        Err(error) if error.kind() == ErrorKind::NotFound => Ok(false),
        Err(error) => Err(error),
    }
}

#[cfg(unix)]
fn retire_file(path: &Path) {
    let Ok(file) = open_file(path, false) else {
        return;
    };
    if file.try_lock().is_ok() && is_current_file(path, &file).unwrap_or(false) {
        let _ = fs::remove_file(path);
    }
}

#[cfg(not(any(windows, unix)))]
fn retire_file(_: &Path) {}
