//! Shared desktop/Native Host routing before full playlist format extraction.
//! Static evidence is optional; unknown sources use a two-entry flat probe.
use super::{AnalyzeError, AnalyzeOutput, ToolPaths, passive_use_events::UseScope, run_tracked_command_output};
use serde_json::Value;
use std::sync::{Arc, atomic::AtomicBool};

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, serde::Deserialize, serde::Serialize)]
#[serde(rename_all = "lowercase")]
pub(crate) enum YtSourceScope {
    Single,
    Playlist,
    Any,
    #[default]
    Unknown,
}

pub(crate) fn local_source_scope(url: &str) -> Result<YtSourceScope, String> {
    super::extractor_index::matching_yt_source_scope(url)
}

pub(crate) fn should_retry_analyze_with_cookies(error: &str) -> bool {
    let normalized = error.to_ascii_lowercase();
    normalized.contains("sign in to confirm you're not a bot")
        || normalized.contains("sign in to confirm you")
        || normalized.contains("use --cookies-from-browser")
        || normalized.contains("use --cookies for the authentication")
}

/// Retry only the unstreamed yt-dlp command. An authentication prompt belongs
/// to the caller; never rerun gallery-dl or replay previously delivered items.
pub(crate) fn analyze_standard_source(
    paths: &ToolPaths,
    url: &str,
    use_cookies: bool,
    passive: &mut UseScope,
    cancelled: &Arc<AtomicBool>,
) -> Result<DesktopSourceAnalysis, AnalyzeError> {
    match analyze_desktop_source(paths, url, use_cookies) {
        Err(error) if !should_retry_analyze_with_cookies(&error.message) => {
            passive.recover_source_failure(paths, url, use_cookies, Arc::clone(cancelled), error)
        }
        other => other,
    }
}

/// Reuse fully analyzed children only when every playable entry has a
/// stable index and formats. Flat lists require explicit batch import.
pub(crate) fn analyzed_playlist_entries(video: &Value) -> Option<Vec<(usize, &Value)>> {
    let entries = video.get("entries")?.as_array()?;
    let mut playable = Vec::new();
    for entry in entries.iter().filter(|entry| !entry.is_null()) {
        let index = entry.get("playlist_index")
            .and_then(Value::as_u64)
            .and_then(|index| usize::try_from(index).ok())
            .filter(|index| *index > 0)?;
        if !entry.get("formats").and_then(Value::as_array).is_some_and(|formats| !formats.is_empty()) {
            return None;
        }
        playable.push((index, entry));
    }
    (!playable.is_empty()).then_some(playable)
}

pub(crate) enum DesktopSourceAnalysis {
    Playlist,
    Single(AnalyzeOutput),
}

/// Source-only callers do not need to resolve formats for a known single URL.
/// Unknown single probes carry reusable metadata for compact audio insertion.
pub(crate) enum DesktopSourcePreflight {
    Playlist,
    Single(Option<AnalyzeOutput>),
}

pub(crate) fn preflight_desktop_source(
    paths: &ToolPaths,
    url: &str,
    use_cookies: bool,
) -> Result<DesktopSourcePreflight, AnalyzeError> {
    match local_source_scope(url).map_err(|message| AnalyzeError {
        message,
        command_line: None,
    })? {
        YtSourceScope::Playlist => Ok(DesktopSourcePreflight::Playlist),
        YtSourceScope::Single => Ok(DesktopSourcePreflight::Single(None)),
        YtSourceScope::Any | YtSourceScope::Unknown => {
            probe_unknown_source(paths, url, use_cookies).map(|output| match output {
                DesktopSourceAnalysis::Playlist => DesktopSourcePreflight::Playlist,
                DesktopSourceAnalysis::Single(output) => {
                    DesktopSourcePreflight::Single(Some(output))
                }
            })
        }
    }
}

pub(crate) fn analyze_desktop_source(
    paths: &ToolPaths,
    url: &str,
    use_cookies: bool,
) -> Result<DesktopSourceAnalysis, AnalyzeError> {
    let scope = local_source_scope(url).map_err(|message| AnalyzeError {
        message,
        command_line: None,
    })?;
    analyze_source_with_scope(paths, url, use_cookies, scope)
}

pub(crate) fn analyze_source_with_scope(
    paths: &ToolPaths,
    url: &str,
    use_cookies: bool,
    scope: YtSourceScope,
) -> Result<DesktopSourceAnalysis, AnalyzeError> {
    match scope {
        YtSourceScope::Playlist => return Ok(DesktopSourceAnalysis::Playlist),
        YtSourceScope::Single => {
            return paths
                .analyze_url_detailed(url, use_cookies)
                .map(DesktopSourceAnalysis::Single);
        }
        YtSourceScope::Any | YtSourceScope::Unknown => {}
    }
    probe_unknown_source(paths, url, use_cookies)
}

fn probe_unknown_source(
    paths: &ToolPaths,
    url: &str,
    use_cookies: bool,
) -> Result<DesktopSourceAnalysis, AnalyzeError> {
    let (mut command, command_line) = paths
        .prepare_source_probe_command(url, use_cookies)
        .map_err(|message| AnalyzeError {
            message,
            command_line: None,
        })?;
    let failure = |message: String| AnalyzeError {
        message,
        command_line: Some(command_line.clone()),
    };
    let output = run_tracked_command_output(&mut command, "yt-dlp source probe")
        .map_err(|error| failure(format!("Could not start source probe: {error}")))?;
    if !output.status.success() {
        return Err(failure(format!(
            "yt-dlp source probe failed: {}",
            super::humanize_yt_dlp_error(String::from_utf8_lossy(&output.stderr).trim())
        )));
    }
    let json: Value = serde_json::from_slice(&output.stdout)
        .map_err(|error| failure(format!("Could not parse source probe: {error}")))?;
    if matches!(json["_type"].as_str(), Some("playlist" | "multi_video")) {
        Ok(DesktopSourceAnalysis::Playlist)
    } else if json["formats"]
        .as_array()
        .is_some_and(|formats| !formats.is_empty())
    {
        // Flat-playlist affects entries only. A single-video probe is already a
        // full usable result, so do not fetch it again.
        Ok(DesktopSourceAnalysis::Single(AnalyzeOutput {
            json,
            command_line,
        }))
    } else {
        Err(failure(
            "Source probe did not return a playlist or usable single-video formats.".into(),
        ))
    }
}
