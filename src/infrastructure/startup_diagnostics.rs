use std::fs::{File, OpenOptions};
use std::io::Write;
use std::path::PathBuf;
use std::sync::{Mutex, OnceLock, TryLockError};
use std::time::{SystemTime, UNIX_EPOCH};
use super::cache_lock::CacheLock;

const DIAGNOSTICS_ARG: &str = "--startup-diagnostics";
const LOG_FILE_NAME: &str = "startup-diagnostics.log";

static DIAGNOSTICS: OnceLock<Mutex<Option<DiagnosticsSink>>> = OnceLock::new();

struct DiagnosticsSink {
    path: PathBuf,
    file: File,
    _lock: CacheLock,
}

pub(crate) struct StartupDiagnosticsGuard;

impl Drop for StartupDiagnosticsGuard {
    fn drop(&mut self) {
        if let Some(sink) = DIAGNOSTICS.get() {
            let previous = sink.lock().unwrap_or_else(std::sync::PoisonError::into_inner).take();
            drop(previous);
        }
    }
}

pub(crate) fn enable_startup_diagnostics_if_requested() -> Option<StartupDiagnosticsGuard> {
    let enabled = std::env::args_os()
        .skip(1)
        .any(|arg| arg.to_string_lossy() == DIAGNOSTICS_ARG);

    let _ = DIAGNOSTICS.set(Mutex::new(enabled.then(open_diagnostics_sink).flatten()));
    if is_startup_diagnostics_enabled() {
        record_startup_event(
            "diagnostics",
            format!(
                "enabled path={}",
                diagnostics_log_path()
                    .map(|path| path.display().to_string())
                    .unwrap_or_else(|| "<unavailable>".to_owned())
            ),
        );
        record_startup_event("diagnostics", format!("args={}", command_line_for_log()));
    }

    is_startup_diagnostics_enabled().then_some(StartupDiagnosticsGuard)
}

pub fn is_startup_diagnostics_enabled() -> bool {
    diagnostics_log_path().is_some()
}

pub fn diagnostics_log_path() -> Option<PathBuf> {
    DIAGNOSTICS.get()?.lock().ok()?.as_ref().map(|sink| sink.path.clone())
}

pub fn record_startup_checkpoint(label: impl AsRef<str>) {
    record_line(format!("startup: {}", label.as_ref()));
}

pub fn record_startup_event(label: impl AsRef<str>, message: impl AsRef<str>) {
    record_line(format!("{}: {}", label.as_ref(), message.as_ref()));
}

pub fn record_startup_error(label: impl AsRef<str>, error: impl std::fmt::Display) {
    record_line(format!("error: {}: {}", label.as_ref(), error));
}

pub fn record_panic_info(panic_info: &dyn std::fmt::Display) {
    record_line(format!("panic: {panic_info}"));
}

fn record_line(message: String) {
    let Some(sink) = DIAGNOSTICS.get() else {
        return;
    };
    let line = format!("[{}] {message}\n", unix_timestamp_millis());
    let mut slot = match sink.try_lock() {
        Ok(slot) => slot,
        Err(TryLockError::Poisoned(error)) => error.into_inner(),
        Err(TryLockError::WouldBlock) => return,
    };
    if let Some(sink) = slot.as_mut() {
        let _ = sink.file.write_all(line.as_bytes());
        let _ = sink.file.flush();
    }
}

fn open_diagnostics_sink() -> Option<DiagnosticsSink> {
    let _access = super::app_instance_registry::try_child_cache_access().ok()?;
    let directory = super::runtime_paths::diagnostic_cache_directory().ok()?;
    let lock = super::cache_lock::open_for_path("startup", &directory).ok()?;
    lock.try_lock().ok()?;
    let path = directory.join(LOG_FILE_NAME);
    super::runtime_paths::verify_cache_file_entry(&path).ok()?;
    let mut options = OpenOptions::new();
    options.create(true).write(true);
    #[cfg(windows)] {
        use std::os::windows::fs::OpenOptionsExt;
        options.share_mode(0x1 | 0x2).custom_flags(0x00200000);
    }
    let file = options.open(&path).ok()?;
    let metadata = file.metadata().ok()?;
    if !metadata.is_file() || super::runtime_paths::cache_metadata_is_link(&metadata) { return None; }
    file.set_len(0).ok()?;
    Some(DiagnosticsSink { path, file, _lock: lock })
}

fn command_line_for_log() -> String {
    std::env::args_os()
        .map(|arg| arg.to_string_lossy().into_owned())
        .collect::<Vec<_>>()
        .join(" ")
}

fn unix_timestamp_millis() -> u128 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis()
}
