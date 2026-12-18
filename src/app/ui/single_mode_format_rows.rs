use crate::app::state::AppState;

pub(super) fn single_mode_format_row_count(state: &AppState) -> usize {
    let Some(_) = state.queue_items.first() else {
        // Match normal mode empty-state behavior: show only video/audio rows
        // until a loaded item actually exposes subtitle choices.
        return 2;
    };

    let index = 0;
    let mut rows = 1usize + usize::from(state.item_shows_audio_format_row(index));
    if state.item_shows_subtitle_row(index) {
        rows += 1;
    }
    if state.item_shows_download_section_row(index) {
        rows += 1;
    }
    rows
}
