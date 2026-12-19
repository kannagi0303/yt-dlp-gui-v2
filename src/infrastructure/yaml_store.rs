//! v2 data codecs use SharedYAML for Windows snapshots and writer admission.
//! Binary snapshots and application-owned kernel coordination stay local.
use std::cell::RefCell;
use std::fs::{self, OpenOptions};
use std::io::{ErrorKind, Write};
use std::path::{Path, PathBuf};

use serde::Serialize;
use serde::de::DeserializeOwned;
#[cfg(not(windows))]
use serde_yaml::Value;

#[cfg(windows)]
#[path = "yaml_shared_windows.rs"]
mod platform;
#[cfg(windows)]
#[path = "yaml_subscription.rs"]
mod subscription;
#[cfg(windows)]
pub(crate) use subscription::{YamlChange, YamlWatch, watch};
#[cfg(windows)]
pub(crate) use platform::{ResourcePresence, ResourceMarker, ResourceRelease, ResourceWait, current_process_creation};
#[cfg(windows)]
pub(super) use platform::ResourceWake;
#[cfg(windows)]
pub(super) use shared_yaml::Cancellation as StopEvent;

// Short, thread-bound OS-only coordination for non-document operations.
// Keep the namespace separate from actual document writer keys; no YAML IO.
#[cfg(windows)]
pub(super) use platform::MutexGuard as OperationMutexGuard;

#[cfg(windows)]
pub(super) fn lock_operation(key: &str) -> std::io::Result<OperationMutexGuard> {
    platform::MutexGuard::acquire(key, false)?.ok_or_else(|| std::io::Error::other("Operation mutex unavailable"))
}

// Serialize a logical edit spanning multiple SharedYAML documents. Each
// individual publication still goes through its own SharedYAML transaction.
#[cfg(windows)]
pub(super) type DocumentGroupGuard = OperationMutexGuard;
#[cfg(not(windows))]
pub(super) type DocumentGroupGuard = super::cache_lock::CacheLock;

pub(super) fn lock_document_group(path: &Path, nonblocking: bool) -> Result<Option<DocumentGroupGuard>, String> {
    let path = document_path(path, true)?;
    #[cfg(windows)]
    {
        let key = format!("group.{}", document_key(&path));
        platform::MutexGuard::acquire(&key, nonblocking).map_err(|e| e.to_string())
    }
    #[cfg(not(windows))]
    lock_local_file(&path.with_extension("yaml.group"), nonblocking)
}

#[cfg(not(windows))]
const REVISION_PREFIX: &str = "# v2-shared-yaml-revision: ";

/// Stable identity of the directory entry, not the replaced file's inode.
fn document_path(path: &Path, create_parent: bool) -> Result<PathBuf, String> {
    let parent = path.parent().filter(|p| !p.as_os_str().is_empty()).unwrap_or_else(|| Path::new("."));
    let name = path.file_name().ok_or("Missing YAML filename")?;
    if create_parent { fs::create_dir_all(parent).map_err(|e| format!("Could not create {}: {e}", parent.display()))?; }
    let parent = parent.canonicalize().map_err(|e| format!("Could not identify YAML parent: {e}"))?;
    let target = parent.join(name);
    verify_plain_file(&target)?;
    // Resolve an existing Windows short-name alias as well as parent aliases.
    match target.canonicalize() {
        Ok(canonical) => Ok(canonical),
        Err(e) if e.kind() == ErrorKind::NotFound => Ok(target),
        Err(e) => Err(format!("Could not identify YAML file: {e}")),
    }
}

fn verify_plain_file(path: &Path) -> Result<(), String> {
    match fs::symlink_metadata(path) {
        Ok(m) if m.is_file() && !super::runtime_paths::cache_metadata_is_link(&m) => Ok(()),
        Err(e) if e.kind() == ErrorKind::NotFound => Ok(()),
        Ok(_) => Err(format!("Unsafe YAML file: {}", path.display())),
        Err(e) => Err(format!("Could not inspect {}: {e}", path.display())),
    }
}

fn document_key(path: &Path) -> String {
    #[cfg(windows)]
    let bytes = path.to_string_lossy().to_lowercase().into_bytes();
    #[cfg(not(windows))]
    let bytes = path.as_os_str().as_encoded_bytes().to_vec();
    super::sha256::sha256_hex_bytes(&bytes)
}

#[cfg(not(windows))]
fn read_snapshot_bytes(path: &Path) -> Result<Option<Vec<u8>>, String> {
    verify_plain_file(path)?;
    match fs::read(path) {
        Ok(bytes) => Ok(Some(bytes)),
        Err(e) if e.kind() == ErrorKind::NotFound => Ok(None),
        Err(e) => Err(format!("Could not read {}: {e}", path.display())),
    }
}

#[cfg(not(windows))]
fn decode_text(path: &Path, bytes: Option<Vec<u8>>) -> Result<Option<String>, String> {
    bytes.map(|bytes| String::from_utf8(bytes).map_err(|e| format!("Invalid UTF-8 YAML {}: {e}", path.display()))).transpose()
}

#[cfg(not(windows))]
pub(crate) fn read_yaml_text(path: &Path) -> Result<Option<String>, String> {
    decode_text(path, read_snapshot_bytes(path)?)
}

#[cfg(windows)]
pub(crate) fn read_yaml_text(path: &Path) -> Result<Option<String>, String> {
    match shared_yaml::open(path).and_then(|reader| reader.read()) {
        Err(shared_yaml::Error::Io(error)) if error.kind() == ErrorKind::NotFound => Ok(None),
        result => result.map_err(|error| format!("Could not read {}: {error}", path.display())),
    }
}
pub(crate) fn read_yaml_snapshot<T: DeserializeOwned>(path: &Path) -> Result<Option<T>, String> {
    read_yaml_text(path)?.map(|text| serde_yaml::from_str(&text)
        .map_err(|e| format!("Could not parse {}: {e}", path.display()))).transpose()
}

pub(crate) fn read_yaml_file<T: DeserializeOwned>(path: &Path) -> Option<T> {
    read_yaml_snapshot(path).ok().flatten()
}

/// A thread-bound writer held across a v2 read/modify/commit sequence.
pub(crate) struct YamlWriteGuard {
    path: PathBuf,
    #[cfg(windows)]
    transaction: RefCell<shared_yaml::TextTransaction>,
    #[cfg(not(windows))]
    key: String,
    #[cfg(not(windows))]
    baseline: RefCell<Option<Option<Vec<u8>>>>,
    #[cfg(not(windows))]
    _guard: super::cache_lock::CacheLock,
}

impl YamlWriteGuard {
    #[cfg(windows)]
    fn acquire(path: &Path, nonblocking: bool) -> Result<Option<Self>, String> {
        Self::open_transaction(path, |reader| {
            if nonblocking { reader.try_edit() } else { reader.edit().map(Some) }
        })
    }

    #[cfg(windows)]
    fn open_transaction(
        path: &Path,
        admit: impl FnOnce(shared_yaml::Reader) -> shared_yaml::Result<Option<shared_yaml::TextTransaction>>,
    ) -> Result<Option<Self>, String> {
        let parent = path.parent().filter(|p| !p.as_os_str().is_empty()).unwrap_or_else(|| Path::new("."));
        fs::create_dir_all(parent).map_err(|error| format!("Could not create {}: {error}", parent.display()))?;
        shared_yaml::open(path).and_then(admit)
            .map(|tx| tx.map(|transaction| Self { path: path.to_owned(), transaction: RefCell::new(transaction) }))
            .map_err(|error| format!("Could not open YAML writer for {}: {error}", path.display()))
    }

    #[cfg(not(windows))]
    fn acquire(path: &Path, nonblocking: bool) -> Result<Option<Self>, String> {
        let path = document_path(path, true)?;
        let key = document_key(&path);
        let Some(guard) = lock_local_file(&path, nonblocking)? else { return Ok(None); };
        Ok(Some(Self { path, key, baseline: RefCell::new(None), _guard: guard }))
    }

    #[cfg(windows)]
    pub(super) fn read_bytes(&self) -> Result<Option<Vec<u8>>, String> {
        Ok(self.transaction.borrow().bytes().map(<[u8]>::to_vec))
    }

    #[cfg(windows)]
    pub(crate) fn read_text(&self) -> Result<Option<String>, String> {
        self.transaction.borrow().read().map(|text| text.map(str::to_owned))
            .map_err(|error| format!("Could not read {}: {error}", self.path.display()))
    }

    #[cfg(not(windows))]
    pub(crate) fn read_text(&self) -> Result<Option<String>, String> {
        let bytes = read_snapshot_bytes(&self.path)?;
        *self.baseline.borrow_mut() = Some(bytes.clone());
        decode_text(&self.path, bytes)
    }

    pub(crate) fn read<T: DeserializeOwned>(&self) -> Result<Option<T>, String> {
        self.read_text()?.map(|text| serde_yaml::from_str(&text)
            .map_err(|e| format!("Could not parse {}: {e}", self.path.display()))).transpose()
    }
    pub(crate) fn write<T: Serialize>(&self, value: &T) -> Result<(), String> {
        let text = serde_yaml::to_string(value).map_err(|e| format!("Could not serialize {}: {e}", self.path.display()))?;
        self.write_text(&text)
    }
    #[cfg(windows)]
    pub(crate) fn write_text(&self, text: &str) -> Result<(), String> {
        self.transaction.borrow_mut().write(text)
            .map_err(|error| format!("Could not write {}: {error}", self.path.display()))
    }

    #[cfg(not(windows))]
    pub(crate) fn write_text(&self, text: &str) -> Result<(), String> {
        // Validate the proposed YAML, but preserve existing snapshot-replacement
        // semantics (queue reset may intentionally replace an invalid file).
        let value: Value = serde_yaml::from_str(text).map_err(|e| format!("Invalid YAML: {e}"))?;
        let current = read_snapshot_bytes(&self.path)?;
        let previous = self.baseline.borrow().clone().unwrap_or_else(|| current.clone());
        if current != previous {
            return Err("YAML changed outside the transaction; retry with the latest snapshot".into());
        }
        let temp = prepare_pending_stage(&self.path, &self.key)?;
        if previous.as_deref().and_then(|bytes| std::str::from_utf8(bytes).ok()).and_then(|s| serde_yaml::from_str::<Value>(s).ok()).as_ref() == Some(&value) {
            return Ok(());
        }
        let mut random = [0u8; 16];
        getrandom::fill(&mut random).map_err(|e| e.to_string())?;
        let payload = format!("{REVISION_PREFIX}{:032x}\n{}", u128::from_le_bytes(random), strip_revision(text));
        publish_stage(&temp, &self.path, payload.as_bytes(), || {
            // Detect an editor's intervening change where possible. A normal
            // editor is not a transaction participant; this is best effort.
            if read_snapshot_bytes(&self.path)? != previous {
                return Err("YAML changed outside the transaction; retry with the latest snapshot".into());
            }

            Ok(())
        })?;
        *self.baseline.borrow_mut() = Some(Some(payload.into_bytes()));
        Ok(())
    }
}

// v2-owned stages for binary files and the non-Windows fallback.
fn prepare_pending_stage(path: &Path, key: &str) -> Result<PathBuf, String> {
    let parent = path.parent().ok_or("Missing snapshot parent")?;
    let temp = parent.join(format!("yaml-{key}.pending.tmp"));
    verify_plain_file(&temp)?;
    match fs::remove_file(&temp) {
        Ok(()) => {}
        Err(e) if e.kind() == ErrorKind::NotFound => {}
        Err(e) => return Err(format!("Could not retire snapshot stage: {e}")),
    }
    Ok(temp)
}

fn publish_stage(
    temp: &Path, path: &Path, bytes: &[u8], before_commit: impl FnOnce() -> Result<(), String>,
) -> Result<(), String> {
    let mut file = OpenOptions::new().write(true).create_new(true).open(temp)
        .map_err(|e| format!("Could not stage snapshot: {e}"))?;
    let result = file.write_all(bytes).and_then(|_| file.sync_all());
    drop(file);
    let result = (|| -> Result<(), String> {
        result.map_err(|e| e.to_string())?;
        verify_plain_file(path)?;
        before_commit()?;
        replace_snapshot(temp, path).map_err(|e| format!("Could not commit snapshot: {e}"))
    })();
    if result.is_err() {
        let _ = fs::remove_file(temp);
    }
    result
}

#[cfg(not(windows))]
fn revision(text: &str) -> Option<&str> {
    let id = text.lines().next()?.strip_prefix(REVISION_PREFIX)?;
    (id.len() == 32 && id.bytes().all(|c| c.is_ascii_hexdigit() && !c.is_ascii_uppercase())).then_some(id)
}
#[cfg(not(windows))]
fn strip_revision(text: &str) -> &str {
    if revision(text).is_some() { text.split_once('\n').map_or("", |(_, rest)| rest) } else { text }
}

pub(crate) fn lock_yaml(path: &Path) -> Result<YamlWriteGuard, String> {
    YamlWriteGuard::acquire(path, false)?.ok_or_else(|| "YAML writer unavailable".into())
}
pub(crate) fn try_lock_yaml(path: &Path) -> Result<Option<YamlWriteGuard>, String> {
    YamlWriteGuard::acquire(path, true)
}

/// Bounded admission for a waiting background operation.
#[cfg(windows)]
pub(super) fn lock_yaml_until(
    path: &Path,
    deadline: std::time::Instant,
    stop: &StopEvent,
) -> Result<Option<YamlWriteGuard>, String> {
    YamlWriteGuard::open_transaction(path, |reader| {
        // A zero timeout would still attempt admission after the deadline.
        let remaining = deadline.saturating_duration_since(std::time::Instant::now());
        if remaining.is_zero() { return Ok(None); }
        reader.edit_for(remaining, stop)
    })
}

#[cfg(windows)]
pub(super) use platform::CommitWake;

/// Typed transactional CRUD. A missing document is passed as None. The
/// callback may modify/insert/delete individual records; error = no commit.
/// Do not perform network I/O, recursive access or callbacks under this guard.
pub(crate) fn update_yaml<T, R>(path: &Path, update: impl FnOnce(&mut Option<T>) -> Result<R, String>) -> Result<R, String>
where T: Serialize + DeserializeOwned {
    let guard = lock_yaml(path)?;
    let mut value = guard.read::<T>()?;
    let output = update(&mut value)?;
    // None means no document to publish; deletion is a record operation, not
    // a filesystem unlink. To clear a database, write an empty map instead.
    if let Some(value) = value { guard.write(&value)?; }
    Ok(output)
}

pub(crate) fn write_yaml_file<T: Serialize>(path: &Path, value: &T) -> Result<(), String> {
    lock_yaml(path)?.write(value)
}

pub(crate) fn write_yaml_text_atomically(path: &Path, text: &str) -> Result<(), String> {
    lock_yaml(path)?.write_text(text)
}

/// Reclaim only the writer-owned staging format in a caller-verified
/// managed directory. Taking that document's exact mutex before unlinking
/// also protects concurrent GUI/Host writers without an age heuristic.
pub(super) fn reap_abandoned_stages(directory: &Path) -> (u64, u64) {
    #[cfg(windows)]
    {
        if !super::runtime_paths::plain_cache_directory(directory) { return (0, 0); }
        let Ok(entries) = fs::read_dir(directory) else { return (0, 0); };
        let mut count = 0u64;
        let mut bytes = 0u64;
        for entry in entries.flatten() {
            let name = entry.file_name();
            let Some(key) = name.to_str().and_then(|name| name.strip_prefix("yaml-"))
                .and_then(|name| name.strip_suffix(".pending.tmp"))
                .filter(|key| key.len() == 64 && key.bytes().all(|c| c.is_ascii_hexdigit() && !c.is_ascii_uppercase())) else { continue; };
            let Ok(Some(_guard)) = platform::MutexGuard::acquire(key, true) else { continue; };
            let path = entry.path();
            let Ok(metadata) = fs::symlink_metadata(&path) else { continue; };
            if !metadata.is_file() || super::runtime_paths::cache_metadata_is_link(&metadata) { continue; }
            if fs::remove_file(path).is_ok() {
                count = count.saturating_add(1);
                bytes = bytes.saturating_add(metadata.len());
            }
        }
        (count, bytes)
    }
    #[cfg(not(windows))]
    { let _ = directory; (0, 0) }
}

/// Publish an application-owned binary snapshot.
pub(crate) fn write_bytes_atomically(path: &Path, bytes: &[u8]) -> Result<(), String> {
    let path = document_path(path, true)?;
    let key = document_key(&path);
    #[cfg(windows)]
    let _guard = lock_operation(&key).map_err(|error| error.to_string())?;
    #[cfg(not(windows))]
    let _guard = lock_local_file(&path, false)?.ok_or("Snapshot writer unavailable")?;
    let temporary = prepare_pending_stage(&path, &key)?;
    publish_stage(&temporary, &path, bytes, || Ok(()))
}

#[cfg(not(windows))]
fn lock_local_file(path: &Path, nonblocking: bool) -> Result<Option<super::cache_lock::CacheLock>, String> {
    let guard = super::cache_lock::open_for_file("config", path).map_err(|error| error.to_string())?;
    if nonblocking {
        match guard.try_lock() {
            Ok(()) => {}
            Err(std::fs::TryLockError::WouldBlock) => return Ok(None),
            Err(std::fs::TryLockError::Error(error)) => return Err(error.to_string()),
        }
    } else {
        guard.lock().map_err(|error| error.to_string())?;
    }
    Ok(Some(guard))
}
#[cfg(not(windows))]
pub(super) fn replace_snapshot(source: &Path, destination: &Path) -> std::io::Result<()> {
    fs::rename(source, destination)
}

#[cfg(windows)]
pub(super) fn replace_snapshot(source: &Path, destination: &Path) -> std::io::Result<()> {
    use std::os::windows::ffi::OsStrExt;
    #[link(name = "kernel32")]
    unsafe extern "system" {
        fn MoveFileExW(source: *const u16, destination: *const u16, flags: u32) -> i32;
    }
    let source: Vec<u16> = source.as_os_str().encode_wide().chain(Some(0)).collect();
    let destination: Vec<u16> = destination
        .as_os_str()
        .encode_wide()
        .chain(Some(0))
        .collect();
    // Same-directory replace; never delete the previous snapshot first.
    if unsafe { MoveFileExW(source.as_ptr(), destination.as_ptr(), 0x1 | 0x8) } == 0 {
        Err(std::io::Error::last_os_error())
    } else {
        Ok(())
    }
}
