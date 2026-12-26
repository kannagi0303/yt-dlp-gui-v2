//! Decisions shared by the standard queue and the browser's Add action.
//! The caller owns prompts, cancellation and presentation of streamed items.
use super::config::{AppConfig, YoutubeVideoPlaylistMode};
use super::extractor_index::{MatchedTools, gallery_replaces_broken_yt, match_embedded_url};
use super::tools::{YoutubePlaylistRisk, classify_youtube_playlist, youtube_url_has_video_and_playlist};

pub(crate) enum SourceAction {
    VideoAndPlaylist,
    Video,
    ConfirmPlaylist(YoutubePlaylistRisk),
    Probe,
}

pub(crate) fn source_action(config: &AppConfig, source: &str) -> SourceAction {
    if youtube_url_has_video_and_playlist(source) {
        match config.youtube_video_playlist_mode {
            YoutubeVideoPlaylistMode::Ask => return SourceAction::VideoAndPlaylist,
            YoutubeVideoPlaylistMode::Video => return SourceAction::Video,
            YoutubeVideoPlaylistMode::Ignore => {}
        }
    }
    if config.youtube_high_risk_playlist_prompt && let Some(risk) = classify_youtube_playlist(source) {
        return SourceAction::ConfirmPlaylist(risk);
    }
    SourceAction::Probe
}

pub(crate) struct ToolPlan {
    pub matched: MatchedTools,
    pub skip_broken_yt: bool,
    pub ask: bool,
}

// Run only on an analysis worker. An explicit retry or tool choice must not
// prompt again, and may intentionally select an extractor marked broken.
pub(crate) fn tool_plan(
    source: &str,
    force: bool,
    explicit: bool,
    yt_available: bool,
    gallery_available: bool,
) -> Result<ToolPlan, String> {
    let matched = if force {
        MatchedTools { yt_dlp: true, gallery_dl: true }
    } else {
        match_embedded_url(source)?
    };
    let skip_broken_yt = !explicit && !force
        && gallery_replaces_broken_yt(source, matched, gallery_available).unwrap_or(false);
    let ask = !explicit && !skip_broken_yt && matched.yt_dlp && matched.gallery_dl
        && yt_available && gallery_available;
    Ok(ToolPlan { matched, skip_broken_yt, ask })
}
