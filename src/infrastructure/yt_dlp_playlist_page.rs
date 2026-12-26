//! First pass for browser playlists. Only the user can advance the window.
use crate::infrastructure::{
    AnalyzeError, ToolPaths, operation_diagnostics, playlist_entry_url, process_guard,
    tools::{YoutubePlaylistKind, classify_youtube_playlist},
};
use serde_json::{Value, json};
use std::{
    collections::HashSet,
    io::{BufRead, BufReader, Read},
    process::Stdio,
    sync::{
        atomic::{AtomicBool, Ordering},
        mpsc,
    },
    time::{Duration, Instant},
};

const MAX_POSITION: usize = 5_000;
const CONFIRM_ABOVE: usize = 500;
const IDLE_LIMIT: Duration = Duration::from_secs(60);

#[derive(Clone, Copy, PartialEq)]
enum Kind {
    Normal,
    Dynamic,
    Generated,
    Unknown,
}

fn playlist_kind(url: &str) -> Kind {
    let Ok(parsed) = reqwest::Url::parse(url) else {
        return Kind::Unknown;
    };
    let Some(host) = parsed.host_str() else {
        return Kind::Unknown;
    };
    if !(host == "youtu.be" || host == "youtube.com" || host.ends_with(".youtube.com")) {
        return Kind::Unknown;
    }
    let mut ids = parsed.query_pairs().filter(|(key, _)| key == "list");
    let Some((_, id)) = ids.next() else {
        return Kind::Unknown;
    };
    if ids.next().is_some() {
        return Kind::Unknown;
    }
    let id = id.to_ascii_uppercase();
    match classify_youtube_playlist(url).map(|risk| risk.kind) {
        Some(YoutubePlaylistKind::YoutubeMixRadio) => Kind::Dynamic,
        _ if id.starts_with("RD") => Kind::Dynamic,
        Some(YoutubePlaylistKind::YoutubeMusicAlbum) => Kind::Normal,
        Some(_) => Kind::Generated,
        None if id.starts_with("UU") || id == "WL" => Kind::Generated,
        None if id.starts_with("PL") => Kind::Normal,
        None => Kind::Unknown,
    }
}

/// One bounded operation per Native request. Never inherit a GUI batch size,
/// trust the browser's risk classification, or let a growing list move the end.
pub(crate) struct PlaylistWindow {
    kind: Kind,
    start: usize,
    end: usize,
    read_all: bool,
}

impl PlaylistWindow {
    pub(crate) fn from_request(url: &str, request: &Value) -> Result<Self, String> {
        let kind = playlist_kind(url);
        let start = match request.get("playlistStart") {
            None => 1,
            Some(value) => number(value)
                .filter(|n| (1..=MAX_POSITION).contains(n))
                .ok_or("Invalid playlist start.")?,
        };
        let mode = match request.get("playlistMode") {
            None => "page",
            Some(value) => value.as_str().ok_or("Invalid playlist mode.")?,
        };
        let end = match mode {
            "all" => {
                let total = number(&request["playlistTotal"])
                    .filter(|n| kind == Kind::Normal && (start..=MAX_POSITION).contains(n))
                    .ok_or("Read all requires a bounded ordinary playlist.")?;
                if total > CONFIRM_ABOVE && request["playlistConfirmed"] != true {
                    return Err("Confirm the large playlist before reading all entries.".into());
                }
                total
            }
            "page" | "batch" => {
                let size = match request.get("playlistSize") {
                    None if mode == "page" => 10,
                    Some(value) => number(value).ok_or("Invalid playlist size.")?,
                    None => return Err("Missing playlist size.".into()),
                };
                let allowed = if mode == "page" {
                    matches!(size, 5 | 10 | 20 | 30 | 50)
                } else {
                    matches!(size, 30 | 50 | 100 | 300) && size <= Self::batch_max(kind)
                };
                if !allowed {
                    return Err("Invalid playlist size for this operation.".into());
                }
                (start + size - 1).min(MAX_POSITION)
            }
            _ => return Err("Invalid playlist mode.".into()),
        };
        Ok(Self {
            kind,
            start,
            end,
            read_all: mode == "all",
        })
    }

    fn batch_max(kind: Kind) -> usize {
        if kind == Kind::Dynamic { 100 } else { 300 }
    }

    pub(crate) fn size(&self) -> usize {
        self.end - self.start + 1
    }

    pub(crate) fn describe(&self, frame: &mut Value, total: Option<usize>) {
        frame["playlistKind"] = json!(match self.kind {
            Kind::Dynamic => "dynamic",
            Kind::Generated => "generated",
            Kind::Normal => "normal",
            Kind::Unknown => "unknown",
        });
        frame["playlistCount"] = json!(total);
        frame["playlistCanReadAll"] = json!(
            self.kind == Kind::Normal && total.is_some_and(|n| (1..=MAX_POSITION).contains(&n))
        );
        frame["playlistBatchMax"] = json!(Self::batch_max(self.kind));
        frame["playlistMaxPosition"] = json!(MAX_POSITION);
        frame["playlistConfirmAbove"] = json!(CONFIRM_ABOVE);
    }
}

#[derive(Default)]
pub(crate) struct PlaylistPage {
    pub(crate) item_count: usize,
    pub(crate) truncated: bool,
    pub(crate) next_playlist_start: Option<usize>,
    pub(crate) playlist_count: Option<usize>,
    pub(crate) warning: Option<String>,
}

impl ToolPaths {
    pub(crate) fn discover_playlist_page(
        &self,
        url: &str,
        use_cookies: bool,
        window: &PlaylistWindow,
        cancelled: &AtomicBool,
        mut on_item: impl FnMut(Value) -> Result<(), String>,
    ) -> Result<PlaylistPage, AnalyzeError> {
        let failure = |message: String| AnalyzeError {
            message,
            command_line: None,
        };
        let mix = window.kind == Kind::Dynamic;
        let start = window.start;
        let end = window.end;
        // Count source positions, not successes. An unavailable entry must not
        // shift subsequent batches or bypass the user's total limit.
        let lookahead = !window.read_all && end < MAX_POSITION;
        let mut command = self
            .prepare_playlist_window(
                url,
                use_cookies,
                true,
                start,
                Some(end + usize::from(lookahead)),
            )
            .map_err(failure)?;
        let mut span = operation_diagnostics::OperationSpan::start(
            "yt.playlist.page",
            json!({"itemLimit": end - start + 1, "playlistStart": start}),
        );
        let mut page = PlaylistPage::default();
        let mut seen = HashSet::new();
        let mut cursor = start;
        let mut skipped = 0;
        let result = stream_page(&mut command, cancelled, |mut entry| {
            let index = number(&entry["playlist_index"]).unwrap_or(cursor);
            if index < cursor {
                return Err("Playlist position did not advance.".into());
            }
            // n_entries can be just the chosen window. Only a source-reported
            // playlist_count can authorize a full read, never a Mix estimate.
            if !mix && page.playlist_count.is_none() {
                page.playlist_count = number(&entry["playlist_count"]).filter(|n| *n >= index);
            }
            if window.read_all {
                let Some(total) = page.playlist_count else {
                    return Err(
                        "Playlist total is no longer available. Read a limited batch instead."
                            .into(),
                    );
                };
                if index > total {
                    return Ok(false);
                }
                // Freeze the previous estimate, even if this run reports growth.
                page.playlist_count = Some(total.min(end));
            }
            let source = single_url(&entry);
            if mix
                && source
                    .as_ref()
                    .is_some_and(|source| !seen.insert(source.clone()))
            {
                // A radio feed can loop back to the seed on the lookahead row.
                return Ok(false);
            }
            if index > end {
                page.truncated = true;
                if lookahead && page.item_count > 0 {
                    if page.playlist_count.is_some_and(|n| n <= end) {
                        page.playlist_count = None;
                    }
                    page.next_playlist_start = Some(end + 1);
                }
                return Ok(false);
            }
            cursor = index + 1;
            let Some(source) = source else {
                skipped += 1;
                return Ok(true);
            };
            entry["url"] = json!(source);
            entry["webpage_url"] = json!(source);
            entry["playlist_index"] = json!(index);
            entry["playlist_count"] = json!(page.playlist_count);
            on_item(entry)?;
            page.item_count += 1;
            if index == MAX_POSITION && page.playlist_count != Some(index) {
                page.truncated = true;
            }
            Ok(lookahead || index < page.playlist_count.unwrap_or(end).min(end))
        });
        let warning = result.err().or_else(|| {
            (skipped > 0).then(|| format!("{skipped} playlist entries had no usable URL."))
        });
        span.finish(
            if warning.is_some() {
                "failed"
            } else {
                "completed"
            },
            json!({"itemCount": page.item_count, "truncated": page.truncated}),
        );
        if let Some(message) = warning {
            if page.item_count == 0 || cancelled.load(Ordering::Acquire) {
                return Err(failure(message));
            }
            page.warning = Some(message);
        }
        Ok(page)
    }
}

fn number(value: &Value) -> Option<usize> {
    usize::try_from(value.as_u64()?).ok()
}

fn single_url(entry: &Value) -> Option<String> {
    let source = playlist_entry_url(entry)?;
    let mut url = reqwest::Url::parse(&source).ok()?;
    let host = url.host_str()?;
    if !matches!(url.scheme(), "http" | "https")
        || !url.username().is_empty()
        || url.password().is_some()
    {
        return None;
    }
    if host == "youtu.be" || host == "youtube.com" || host.ends_with(".youtube.com") {
        if url.path() == "/playlist" {
            return None;
        }
        if url.query_pairs().any(|(key, _)| key == "list") {
            let params = url
                .query_pairs()
                .filter(|(key, _)| !matches!(key.as_ref(), "list" | "index" | "start_radio"))
                .map(|(k, v)| (k.into_owned(), v.into_owned()))
                .collect::<Vec<_>>();
            url.set_query(None);
            if !params.is_empty() {
                url.query_pairs_mut().extend_pairs(params);
            }
            return Some(url.into());
        }
    }
    Some(source)
}

// A silent extractor can block read_line indefinitely. Poll a bounded pipe
// instead so cancellation and the idle deadline work even before row one.
fn stream_page(
    command: &mut std::process::Command,
    cancelled: &AtomicBool,
    mut consume: impl FnMut(Value) -> Result<bool, String>,
) -> Result<(), String> {
    let stopped = || "Playlist discovery cancelled.".to_owned();
    if cancelled.load(Ordering::Acquire) {
        return Err(stopped());
    }
    command
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());
    let (mut child, mut guard) =
        process_guard::spawn_tracked_child(command, "yt-dlp playlist discovery")
            .map_err(|e| format!("Could not start playlist discovery: {e}"))?;
    let stdout = child.stdout.take().expect("piped playlist stdout");
    let stderr = child.stderr.take().expect("piped playlist stderr");
    let outcome = std::thread::scope(|scope| {
        let (tx, rx) = mpsc::sync_channel(4);
        let reader = scope.spawn(move || {
            for line in BufReader::new(stdout).split(b'\n') {
                if tx.send(line).is_err() {
                    break;
                }
            }
        });
        let diagnostic = scope.spawn(move || {
            let mut input = BufReader::new(stderr);
            let mut detail = Vec::new();
            let _ = input.by_ref().take(8192).read_to_end(&mut detail);
            let _ = std::io::copy(&mut input, &mut std::io::sink());
            detail
        });
        let result = (|| -> Result<bool, String> {
            let mut progress = Instant::now();
            loop {
                if cancelled.load(Ordering::Acquire) {
                    return Err(stopped());
                }
                if progress.elapsed() >= IDLE_LIMIT {
                    return Err("Playlist discovery timed out without progress.".into());
                }
                match rx.recv_timeout(Duration::from_millis(150)) {
                    Err(mpsc::RecvTimeoutError::Timeout) => continue,
                    Err(mpsc::RecvTimeoutError::Disconnected) => {
                        // A closed pipe alone does not prove that the child exited.
                        while child.try_wait().map_err(|e| e.to_string())?.is_none() {
                            if cancelled.load(Ordering::Acquire) {
                                return Err(stopped());
                            }
                            if progress.elapsed() >= IDLE_LIMIT {
                                return Err("Playlist discovery timed out waiting for exit.".into());
                            }
                            std::thread::sleep(Duration::from_millis(50));
                        }
                        return Ok(true);
                    }
                    Ok(Err(error)) => return Err(error.to_string()),
                    Ok(Ok(line)) => {
                        if line.iter().all(u8::is_ascii_whitespace) {
                            continue;
                        }
                        let entry = serde_json::from_slice(&line)
                            .map_err(|error| format!("Invalid playlist metadata: {error}"))?;
                        if !consume(entry)? {
                            return Ok(false);
                        }
                        progress = Instant::now();
                    }
                }
            }
        })();
        drop(rx);
        if !matches!(result, Ok(true)) {
            process_guard::terminate_process_tree(child.id());
            let _ = child.kill();
        }
        let status = process_guard::wait_tracked_child(&mut child);
        reader
            .join()
            .map_err(|_| "Playlist output reader failed.")?;
        let detail = diagnostic
            .join()
            .map_err(|_| "Playlist diagnostic reader failed.")?;
        if result? && !status.map_err(|e| e.to_string())?.success() {
            return Err(format!(
                "yt-dlp playlist discovery failed: {}",
                String::from_utf8_lossy(&detail).trim()
            ));
        }
        Ok(())
    });
    if !guard.finish() {
        return Err("Playlist discovery process tree did not exit.".into());
    }
    outcome
}
