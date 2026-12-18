//! Fixed-English, privacy-limited operation journal shared by desktop and Host.
//! Never pass raw URLs, tool output, cookies, headers or user paths to this journal.
use serde_json::{Value, json};
use std::{
    cell::RefCell,
    fs::{self, OpenOptions},
    io::Write,
    process::Command,
    sync::atomic::{AtomicU64, Ordering},
    time::{Instant, SystemTime, UNIX_EPOCH},
};

thread_local! { static TRACE: RefCell<Option<String>> = const { RefCell::new(None) }; }
static NEXT: AtomicU64 = AtomicU64::new(1);
const MAX_BYTES: u64 = 4 * 1024 * 1024;

pub(crate) fn new_trace() -> String {
    format!(
        "{}-{}-{}",
        std::process::id(),
        timestamp_ms(),
        NEXT.fetch_add(1, Ordering::Relaxed)
    )
}
fn timestamp_ms() -> u128 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis()
}
pub(crate) fn current_trace() -> String {
    TRACE
        .with(|value| value.borrow().clone())
        .unwrap_or_else(new_trace)
}
pub(crate) struct TraceScope(Option<String>);
pub(crate) fn enter(trace: &str) -> TraceScope {
    let trace = if trace.len() <= 80
        && !trace.is_empty()
        && trace
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b == b'-')
    {
        trace.to_owned()
    } else {
        new_trace()
    };
    TraceScope(TRACE.with(|value| value.replace(Some(trace))))
}
impl Drop for TraceScope {
    fn drop(&mut self) {
        TRACE.with(|value| {
            value.replace(self.0.take());
        });
    }
}

/// Bounded JSONL, two generations, cross-process lock. Logging never fails work.
pub(crate) fn record(event: &'static str, fields: Value) {
    let trace = current_trace();
    let result = (|| -> std::io::Result<()> {
        use super::runtime_paths::{diagnostic_cache_directory, verify_cache_file_entry};
        let _access = super::app_instance_registry::try_child_cache_access()?;
        let directory = diagnostic_cache_directory().map_err(std::io::Error::other)?;
        let lock = super::cache_lock::open_for_path("operations", &directory)?;
        lock.lock()?;
        let path = directory.join("operations.jsonl");
        let previous = directory.join("operations.previous.jsonl");
        verify_cache_file_entry(&path).map_err(std::io::Error::other)?;
        verify_cache_file_entry(&previous).map_err(std::io::Error::other)?;
        if fs::metadata(&path).is_ok_and(|m| m.len() >= MAX_BYTES) {
            // Move within the same directory; never read an unbounded log
            // into memory or unlink the previous generation first.
            fs::rename(&path, &previous)?;
        }
        let row = json!({"timestampMs": timestamp_ms(), "pid": std::process::id(), "traceId": trace, "event": event, "fields": fields});
        let mut options = OpenOptions::new();
        options.create(true).append(true);
        #[cfg(windows)]
        {
            use std::os::windows::fs::OpenOptionsExt;
            options.share_mode(0x1 | 0x2).custom_flags(0x00200000);
        }
        let mut file = options.open(path)?;
        let metadata = file.metadata()?;
        if !metadata.is_file() || super::runtime_paths::cache_metadata_is_link(&metadata) {
            return Err(std::io::Error::other("Unsafe diagnostics journal file."));
        }
        writeln!(file, "{row}")?;
        file.flush()
    })();
    if result.is_err() {
        eprintln!("[operation-diagnostics] journal write unavailable");
    }
}

#[derive(Debug)]
pub(crate) struct OperationSpan {
    operation: &'static str,
    id: String,
    trace: String,
    started: Instant,
    finished: bool,
}
impl OperationSpan {
    pub(crate) fn start(operation: &'static str, fields: Value) -> Self {
        let trace = current_trace();
        let _scope = enter(&trace);
        let id = new_trace();
        record(
            "operation.start",
            json!({"operation": operation, "spanId": id, "context": fields}),
        );
        Self {
            operation,
            id,
            trace,
            started: Instant::now(),
            finished: false,
        }
    }
    pub(crate) fn finish(&mut self, status: &'static str, fields: Value) {
        if self.finished {
            return;
        }
        self.finished = true;
        let _scope = enter(&self.trace);
        record(
            "operation.finish",
            json!({"operation": self.operation, "spanId": self.id, "status": status, "elapsedMs": self.started.elapsed().as_millis(), "result": fields}),
        );
    }
}
impl Drop for OperationSpan {
    fn drop(&mut self) {
        self.finish("aborted-or-error", json!({}));
    }
}

/// Command structure without argument values; exact raw command stays in GUI only.
pub(crate) fn command_context(command: &Command) -> Value {
    let args = command
        .get_args()
        .map(|s| s.to_string_lossy().into_owned())
        .collect::<Vec<_>>();
    let flags = args
        .iter()
        .filter(|s| s.starts_with('-'))
        .map(|s| s.split('=').next().unwrap_or(""))
        .filter(|s| {
            [
                "--config-ignore",
                "--ignore-config",
                "--config-locations",
                "--no-input",
                "--no-colors",
                "-J",
                "--dump-json",
                "--dump-single-json",
                "--flat-playlist",
                "--lazy-playlist",
                "--no-warnings",
                "--ignore-errors",
                "--post-range",
                "--range",
                "--playlist-items",
                "--playlist-end",
                "--no-playlist",
                "--yes-playlist",
                "--impersonate",
                "--cookies",
                "--cookies-from-browser",
                "--add-header",
                "--proxy",
                "--username",
                "--password",
                "--format",
                "-f",
                "--output",
                "-o",
                "--write-info-json",
                "--download-archive",
                "--simulate",
                "--skip-download",
            ]
            .contains(s)
        })
        .collect::<Vec<_>>();
    let cookies = if args.iter().any(|s| s == "--cookies-from-browser") {
        "browser"
    } else if args.iter().any(|s| s == "--cookies") {
        "file-or-native-override"
    } else {
        "none"
    };
    let bounds = args
        .windows(2)
        .filter(|pair| {
            [
                "--post-range",
                "--range",
                "--playlist-items",
                "--playlist-end",
            ]
            .contains(&pair[0].as_str())
                && pair[1].len() <= 80
                && pair[1]
                    .bytes()
                    .all(|b| b.is_ascii_digit() || b == b'-' || b == b',' || b == b':')
        })
        .map(|pair| (pair[0].clone(), json!(pair[1])))
        .collect::<serde_json::Map<String, Value>>();
    json!({"flags": flags, "bounds": bounds, "argumentCount": args.len(), "cookieSource": cookies})
}

// Store fixed categories only. Extractor output may contain credentials and URLs.
const CAUSES: &[(&str, &[&str])] = &[
    ("http_403", &["http error 403", "403 forbidden"]),
    ("http_404", &["http error 404", "404 not found"]),
    ("http_429", &["http error 429", "429 too many"]),
    ("no_video", &["no video could be found in this tweet"]),
    (
        "authentication_required",
        &["sign in", "login required", "private video"],
    ),
    ("timeout", &["timed out", "timeout expired"]),
    (
        "network",
        &[
            "connection refused",
            "failed to resolve",
            "getaddrinfo failed",
            "network is unreachable",
        ],
    ),
    (
        "format_unavailable",
        &[
            "requested format is not available",
            "no matching video",
            "unknown video_id",
            "unknown audio_id",
            "no video within resolution",
            "no audio available",
        ],
    ),
    ("disk_full", &["no space left", "disk full"]),
    (
        "destination_unavailable",
        &[
            "download folder does not exist",
            "desktop folder unavailable",
        ],
    ),
    ("unsupported_url", &["unsupported url"]),
    (
        "postprocessing",
        &["conversion failed", "postprocessing:", "ffmpeg exited"],
    ),
    ("missing_dependency", &["not installed"]),
    ("cookie_configuration", &["check configured cookie source"]),
];

pub(crate) fn failure_reason(detail: &str) -> Option<&'static str> {
    let lower = detail.to_ascii_lowercase();
    CAUSES
        .iter()
        .find(|(_, patterns)| patterns.iter().any(|p| lower.contains(p)))
        .map(|(name, _)| *name)
}
pub(super) fn known_reason(value: &str) -> Option<&'static str> {
    CAUSES
        .iter()
        .find(|(name, _)| *name == value)
        .map(|(name, _)| *name)
}

pub(crate) fn download_failure(stage: &'static str, detail: &str, code: Option<i32>) {
    record(
        "download.failed",
        json!({"toolStage":stage,"exitCode":code,"reason":failure_reason(detail)}),
    );
}

// Copy bounded snapshots under the same lock as rotation. Parse after unlocking.
pub(super) fn snapshots() -> std::io::Result<Vec<Vec<u8>>> {
    use super::runtime_paths::{
        cache_metadata_is_link, diagnostic_cache_directory, verify_cache_file_entry,
    };
    use std::io::Read;
    let _access = super::app_instance_registry::try_child_cache_access()?;
    let dir = diagnostic_cache_directory().map_err(std::io::Error::other)?;
    let lock = super::cache_lock::open_for_path("operations", &dir)?;
    lock.lock_shared()?;
    let mut files = Vec::new();
    for name in ["operations.previous.jsonl", "operations.jsonl"] {
        let path = dir.join(name);
        verify_cache_file_entry(&path).map_err(std::io::Error::other)?;
        let mut options = OpenOptions::new();
        options.read(true);
        #[cfg(windows)]
        {
            use std::os::windows::fs::OpenOptionsExt;
            options.share_mode(0x1 | 0x2).custom_flags(0x00200000);
        }
        let file = match options.open(path) {
            Ok(f) => f,
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => continue,
            Err(e) => return Err(e),
        };
        let meta = file.metadata()?;
        let cap = MAX_BYTES + 65536;
        if !meta.is_file() || cache_metadata_is_link(&meta) || meta.len() > cap {
            return Err(std::io::Error::other("Invalid journal"));
        }
        let mut data = Vec::new();
        file.take(cap).read_to_end(&mut data)?;
        files.push(data);
    }
    Ok(files)
}
