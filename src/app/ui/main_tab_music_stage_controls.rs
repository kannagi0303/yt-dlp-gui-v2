use crate::app::state::AppState;

pub(super) fn music_stage_bpm_display(state: &mut AppState) -> (String, bool) {
    let Some(manifest) = state.music_current_analysis_manifest() else {
        return ("-- BPM".to_owned(), false);
    };
    state.music_stage_segment_bpm_display_text(
        &manifest,
        state.music_current_playback_seconds(),
        state.music_chorus_current_display_highlight_range(),
    )
}
