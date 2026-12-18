use crate::app::state::AppState;
use crate::infrastructure::CacheLocationMode;
pub(super) fn cache_location_mode_label(state: &AppState, mode: CacheLocationMode) -> String {
    match mode {
        CacheLocationMode::YtDlpDefault => {
            state.ui_i18n_text_for_key("options.cache_location.default")
        }
        CacheLocationMode::V2Cache => state.ui_i18n_text_for_key("options.cache_location.custom"),
        CacheLocationMode::WindowsTemp => "Windows".to_owned(),
    }
}
