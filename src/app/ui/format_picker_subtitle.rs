use crate::app::state::{AppState, SubtitlePickerTab};
use crate::domain::SubtitleSource;
pub(super) fn subtitle_pending_options(state: &AppState) -> Vec<crate::domain::SubtitleOption> {
    match state.format_picker.subtitle_tab {
        SubtitlePickerTab::None => Vec::new(),
        SubtitlePickerTab::Original => state
            .subtitle_source_options()
            .into_iter()
            .filter(|track| track.source == SubtitleSource::Original)
            .collect(),
        SubtitlePickerTab::Automatic => state.subtitle_translation_options(),
    }
}

pub(super) fn sync(state: &mut AppState) -> Option<&'static str> {
    let source_options = state.subtitle_source_options();
    if state.format_picker.subtitle_source_key.is_empty() {
        state.format_picker.subtitle_source_key = SubtitleSource::None.key().to_owned();
    }

    let active_page = state.format_picker.subtitle_tab;

    if active_page == SubtitlePickerTab::None {
        state.format_picker.subtitle_source_key = SubtitleSource::None.key().to_owned();
        state.format_picker.selected_row = Some(0);

        return Some("picker.subtitles_will_not_be_downloaded");
    }

    if source_options.is_empty() {
        state.format_picker.selected_row = None;
        return Some("picker.no_subtitles_are_available_for_this_video");
    }

    let page_sources: Vec<_> = source_options
        .iter()
        .filter(|option| {
            matches!(
                (active_page, option.source),
                (SubtitlePickerTab::Original, SubtitleSource::Original)
                    | (SubtitlePickerTab::Automatic, SubtitleSource::Automatic)
            )
        })
        .cloned()
        .collect();

    if page_sources.is_empty() {
        state.format_picker.selected_row = None;
        return Some("picker.no_subtitles_are_available_in_this_tab");
    }

    if state.format_picker.subtitle_source_key == SubtitleSource::None.key() {
        if let Some(first) = page_sources.first() {
            state.format_picker.subtitle_source_key = first.source_key();
            state.format_picker.selected_row = None;
        }
    }

    if !page_sources
        .iter()
        .any(|option| option.source_key() == state.format_picker.subtitle_source_key)
    {
        if let Some(first) = page_sources.first() {
            state.format_picker.subtitle_source_key = first.source_key();
            state.format_picker.selected_row = None;
        }
    }

    let count = subtitle_pending_options(state).len();
    if state.format_picker.selected_row.is_some_and(|i| i >= count) {
        state.format_picker.selected_row = None
    }
    None
}
