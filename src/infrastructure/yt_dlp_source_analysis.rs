//! Shared desktop/Native Host routing before full playlist format extraction.
//! Static evidence is optional; unknown sources use a two-entry flat probe.
#[cfg(feature = "desktop")]
use super::extractor_index::matching_yt_source_scope;
use super::{AnalyzeError, AnalyzeOutput, ToolPaths, run_tracked_command_output};
use serde_json::Value;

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
    #[cfg(feature = "desktop")]
    return matching_yt_source_scope(url);
    #[cfg(not(feature = "desktop"))]
    {
        let _ = url;
        Ok(YtSourceScope::Unknown)
    }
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
