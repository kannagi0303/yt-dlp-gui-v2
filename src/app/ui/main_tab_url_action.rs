use crate::app::{
    state::{AppMode, AppState},
    widgets::icon::AppIcon,
};
pub(super) fn primary_url_action_icon(state: &AppState) -> AppIcon {
    if state.app_mode() == AppMode::Origin {
        AppIcon::Magnify
    } else if state.config.direct_download_on_add && !state.queue_display_mode_is_audio() {
        AppIcon::Download
    } else {
        AppIcon::Import
    }
}
pub(super) fn primary_url_action_uses_icon(state: &AppState) -> bool {
    if state.is_adding_batch {
        return state.app_mode() == AppMode::Origin
            || (state.config.direct_download_on_add && !state.queue_display_mode_is_audio());
    }

    state.app_mode() == AppMode::Origin
        || state.queue_display_mode_is_audio()
        || state.config.direct_download_on_add
        || state.app_mode() == AppMode::Standard
}
pub(super) fn url_activity(state: &AppState) -> (bool, bool) {
    let show_spinner = state.is_adding_batch && !state.is_cancelling_batch_add;
    // Keep the existing single-button spinner visible while the two
    // Standard-mode backends are analyzing the URL.
    let analysis_running = state.single_mode_analysis_running()
        || state.gallery_backend_probe_running()
        || state.audio_url_preflight_running();
    (show_spinner, analysis_running)
}
pub(super) fn url_action_missing_tool(state: &AppState) -> bool {
    // Standard and Origin may analyze gallery-only URLs without yt-dlp.
    let gallery_available = matches!(state.app_mode(), AppMode::Standard | AppMode::Origin)
        && !state.queue_display_mode_is_audio()
        && !state.config.direct_download_on_add
        && crate::infrastructure::gallery_dl::GalleryDlBackend::from_tool_paths(&state.tool_paths)
            .is_available();
    !gallery_available && state.required_dependency_notice().is_some()
}
