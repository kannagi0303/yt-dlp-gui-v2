use super::common::UiText;
use crate::app::state::{AppState, FormatPickerViewMode};
use crate::domain::format_solver::FilterField;
pub(super) use crate::domain::format_solver::{
    apply_filters_from_option, filtered_rows, selected_filter_value, toggle_filter,
};

pub(super) fn label(field: FilterField) -> &'static str {
    match field {
        FilterField::Resolution => UiText::FILTER_RESOLUTION,
        FilterField::Fps => UiText::FILTER_FPS,
        FilterField::DynamicRange => UiText::FILTER_RANGE,
        FilterField::Codec => UiText::FILTER_CODEC,
        FilterField::SampleRate => UiText::FILTER_SAMPLE_RATE,
        FilterField::Language => UiText::FILTER_LANGUAGE,
    }
}

pub(super) fn sync_picker_mode(state: &mut AppState) {
    match state.format_picker.view_mode {
        FormatPickerViewMode::Filter => {
            if let Some(selected_row) = state.format_picker.selected_row {
                let kind = match state.format_picker.kind {
                    Some(kind) => kind,
                    None => return,
                };
                let options = state.format_picker_options(kind);
                if let Some(option) = options.get(selected_row) {
                    apply_filters_from_option(&mut state.format_picker.filters, kind, option);
                }
            }
        }
        FormatPickerViewMode::Table => {
            let kind = match state.format_picker.kind {
                Some(kind) => kind,
                None => return,
            };
            let options = state.format_picker_options(kind);
            let filtered = filtered_rows(&options, &state.format_picker.filters);
            if filtered.len() == 1 {
                state.format_picker.selected_row = filtered.first().copied();
            }
        }
    }
}
