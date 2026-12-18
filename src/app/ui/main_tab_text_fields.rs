use crate::app::state::AppState;
use crate::app::widgets::icon::{AppIcon, GALLERY_CAPABILITY_COLOR, VIDEO_CAPABILITY_COLOR};
use crate::infrastructure::extractor_index::YtSourceScope;
pub(super) fn url_capability_icons(state: &AppState) -> Vec<(AppIcon, [u8; 3])> {
    let mut source_icons = Vec::new();
    if state.url_source_preview.scope != YtSourceScope::Unknown
        && state.url_source_preview.yt_working != Some(false)
    {
        source_icons.push((
            match state.url_source_preview.scope {
                YtSourceScope::Single => AppIcon::PlayBoxOutline,
                YtSourceScope::Playlist => AppIcon::PlaylistPlay,
                YtSourceScope::Any => AppIcon::Multimedia,
                YtSourceScope::Unknown => {
                    unreachable!("unknown preview has no capability icon")
                }
            },
            VIDEO_CAPABILITY_COLOR,
        ));
    }
    if state.url_source_preview.gallery_supported {
        source_icons.push((AppIcon::ImageMultipleOutline, GALLERY_CAPABILITY_COLOR));
    }
    source_icons
}
