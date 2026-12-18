use super::common::UiText;
use crate::app::state::{AppState, FormatPickerFilters, FormatPickerKind, FormatPickerViewMode};
use crate::domain::FormatOption;
#[derive(Clone, Copy, PartialEq, Eq)]
pub(super) enum FilterField {
    Resolution,
    DynamicRange,
    Fps,
    Codec,
    SampleRate,
    Language,
}
pub(super) struct FilterChainStage {
    pub(super) label: String,
    pub(super) field: FilterField,
    pub(super) values: Vec<String>,
    pub(super) compatible_values: Vec<String>,
    pub(super) selected: Option<String>,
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
pub(super) fn apply_filters_from_option(
    filters: &mut FormatPickerFilters,
    kind: FormatPickerKind,
    option: &FormatOption,
) {
    filters.clear();
    match kind {
        FormatPickerKind::Video => {
            if !option.resolution.is_empty() {
                filters.resolution = Some(option.resolution.clone());
            }
            if !option.dynamic_range.is_empty() {
                filters.dynamic_range = Some(option.dynamic_range.clone());
            }
            if !option.fps.is_empty() {
                filters.fps = Some(option.fps.clone());
            }
            if !option.codec.is_empty() {
                filters.codec = Some(option.codec.clone());
            }
        }
        FormatPickerKind::Audio => {
            if !option.language.is_empty() {
                filters.language = Some(option.language.clone());
            }
            if !option.sample_rate.is_empty() {
                filters.sample_rate = Some(option.sample_rate.clone());
            }
            if !option.codec.is_empty() {
                filters.codec = Some(option.codec.clone());
            }
        }
        FormatPickerKind::Subtitle | FormatPickerKind::Section => {}
    }
}
pub(super) fn filtered_rows(options: &[FormatOption], filters: &FormatPickerFilters) -> Vec<usize> {
    options
        .iter()
        .enumerate()
        .filter_map(|(index, option)| option_matches_filters(option, filters).then_some(index))
        .collect()
}
fn option_matches_filters(option: &FormatOption, filters: &FormatPickerFilters) -> bool {
    if let Some(resolution) = &filters.resolution {
        if &option.resolution != resolution {
            return false;
        }
    }
    if let Some(dynamic_range) = &filters.dynamic_range {
        if &option.dynamic_range != dynamic_range {
            return false;
        }
    }
    if let Some(fps) = &filters.fps {
        if &option.fps != fps {
            return false;
        }
    }
    if let Some(codec) = &filters.codec {
        if &option.codec != codec {
            return false;
        }
    }
    if let Some(sample_rate) = &filters.sample_rate {
        if &option.sample_rate != sample_rate {
            return false;
        }
    }
    if let Some(language) = &filters.language {
        if &option.language != language {
            return false;
        }
    }

    true
}
fn available_filter_values(
    options: &[FormatOption],
    filters: &FormatPickerFilters,
    value_fn: impl Fn(&FormatOption) -> String,
) -> Vec<String> {
    let mut values = Vec::new();
    for option in options {
        if !option_matches_filters(option, filters) {
            continue;
        }
        let value = value_fn(option);
        if value.is_empty() || values.iter().any(|existing| existing == &value) {
            continue;
        }
        values.push(value);
    }
    values
}
fn distinct_values(
    options: &[FormatOption],
    value_fn: impl Fn(&FormatOption) -> String,
) -> Vec<String> {
    let mut values = Vec::new();
    for option in options {
        let value = value_fn(option);
        if value.is_empty() || values.iter().any(|existing| existing == &value) {
            continue;
        }
        values.push(value);
    }
    values
}
fn all_resolution_values(options: &[FormatOption]) -> Vec<String> {
    distinct_values(options, |option| option.resolution.clone())
}
fn compatible_resolution_values(
    options: &[FormatOption],
    filters: &FormatPickerFilters,
) -> Vec<String> {
    let mut filters = filters.clone();
    filters.resolution = None;
    available_filter_values(options, &filters, |option| option.resolution.clone())
}
fn all_range_values(options: &[FormatOption]) -> Vec<String> {
    distinct_values(options, |option| option.dynamic_range.clone())
}
fn compatible_range_values(options: &[FormatOption], filters: &FormatPickerFilters) -> Vec<String> {
    let mut filters = filters.clone();
    filters.dynamic_range = None;
    available_filter_values(options, &filters, |option| option.dynamic_range.clone())
}
fn all_fps_values(options: &[FormatOption]) -> Vec<String> {
    distinct_values(options, |option| option.fps.clone())
}
fn compatible_fps_values(options: &[FormatOption], filters: &FormatPickerFilters) -> Vec<String> {
    let mut filters = filters.clone();
    filters.fps = None;
    available_filter_values(options, &filters, |option| option.fps.clone())
}
fn all_codec_values(options: &[FormatOption]) -> Vec<String> {
    distinct_values(options, |option| option.codec.clone())
}
fn compatible_codec_values(options: &[FormatOption], filters: &FormatPickerFilters) -> Vec<String> {
    let mut filters = filters.clone();
    filters.codec = None;
    available_filter_values(options, &filters, |option| option.codec.clone())
}
fn all_sample_rate_values(options: &[FormatOption]) -> Vec<String> {
    distinct_values(options, |option| option.sample_rate.clone())
}
fn compatible_sample_rate_values(
    options: &[FormatOption],
    filters: &FormatPickerFilters,
) -> Vec<String> {
    let mut filters = filters.clone();
    filters.sample_rate = None;
    available_filter_values(options, &filters, |option| option.sample_rate.clone())
}
fn all_language_values(options: &[FormatOption]) -> Vec<String> {
    distinct_values(options, |option| option.language.clone())
}
fn compatible_language_values(
    options: &[FormatOption],
    filters: &FormatPickerFilters,
) -> Vec<String> {
    let mut filters = filters.clone();
    filters.language = None;
    available_filter_values(options, &filters, |option| option.language.clone())
}
pub(super) fn selected_filter_value(
    selected_option: Option<&FormatOption>,
    stage: &FilterChainStage,
) -> Option<String> {
    if let Some(option) = selected_option {
        let value = value_for_field(option, stage.field);
        if !value.is_empty() {
            return Some(value.to_owned());
        }
    }
    stage.selected.clone()
}
pub(super) fn set_filter_value(
    filters: &mut FormatPickerFilters,
    field: FilterField,
    value: Option<String>,
) {
    match field {
        FilterField::Resolution => filters.resolution = value,
        FilterField::DynamicRange => filters.dynamic_range = value,
        FilterField::Fps => filters.fps = value,
        FilterField::Codec => filters.codec = value,
        FilterField::SampleRate => filters.sample_rate = value,
        FilterField::Language => filters.language = value,
    }
}
pub(super) fn force_pick_filter_value(
    filters: &mut FormatPickerFilters,
    field: FilterField,
    value: String,
    kind: FormatPickerKind,
    options: &[FormatOption],
) -> Option<usize> {
    let previous_filters = filters.clone();
    set_filter_value(filters, field, Some(value.clone()));

    if !filtered_rows(options, filters).is_empty() {
        maybe_snap_filters_to_single(filters, kind, options);
        return selected_row_for_filters(options, filters);
    }

    if let Some((index, option)) =
        closest_option_for_forced_value(options, kind, field, &value, &previous_filters)
    {
        apply_filters_from_option(filters, kind, option);
        return Some(index);
    }

    filters.clear();
    set_filter_value(filters, field, Some(value));
    selected_row_for_filters(options, filters)
}
fn current_for_field(filters: &FormatPickerFilters, field: FilterField) -> Option<String> {
    match field {
        FilterField::Resolution => filters.resolution.clone(),
        FilterField::DynamicRange => filters.dynamic_range.clone(),
        FilterField::Fps => filters.fps.clone(),
        FilterField::Codec => filters.codec.clone(),
        FilterField::SampleRate => filters.sample_rate.clone(),
        FilterField::Language => filters.language.clone(),
    }
}
pub(super) fn selected_row_for_filters(
    options: &[FormatOption],
    filters: &FormatPickerFilters,
) -> Option<usize> {
    filtered_rows(options, filters).into_iter().next()
}
fn closest_option_for_forced_value<'a>(
    options: &'a [FormatOption],
    kind: FormatPickerKind,
    field: FilterField,
    value: &str,
    previous_filters: &FormatPickerFilters,
) -> Option<(usize, &'a FormatOption)> {
    let fields = filter_fields_for_kind(kind);
    options
        .iter()
        .enumerate()
        .filter(|(_, option)| value_for_field(option, field) == value)
        .max_by_key(|(_, option)| filter_proximity_score(option, field, fields, previous_filters))
}
fn filter_fields_for_kind(kind: FormatPickerKind) -> &'static [FilterField] {
    match kind {
        FormatPickerKind::Video => &[
            FilterField::Resolution,
            FilterField::Fps,
            FilterField::Codec,
            FilterField::DynamicRange,
        ],
        FormatPickerKind::Audio => &[
            FilterField::Language,
            FilterField::SampleRate,
            FilterField::Codec,
        ],
        FormatPickerKind::Subtitle | FormatPickerKind::Section => &[],
    }
}
fn filter_proximity_score(
    option: &FormatOption,
    forced_field: FilterField,
    fields: &[FilterField],
    previous_filters: &FormatPickerFilters,
) -> i64 {
    fields
        .iter()
        .filter(|&&field| field != forced_field)
        .map(|&field| {
            let Some(previous_value) = current_for_field(previous_filters, field) else {
                return 0;
            };
            score_field_value(field, &previous_value, value_for_field(option, field))
        })
        .sum()
}
fn score_field_value(field: FilterField, previous_value: &str, candidate_value: &str) -> i64 {
    if previous_value == candidate_value {
        return 10_000;
    }

    match field {
        FilterField::Resolution => numeric_closeness_score(
            resolution_area_text(previous_value),
            resolution_area_text(candidate_value),
        ),
        FilterField::Fps | FilterField::SampleRate => numeric_closeness_score(
            number_from_text(previous_value),
            number_from_text(candidate_value),
        ),
        FilterField::DynamicRange | FilterField::Codec | FilterField::Language => 0,
    }
}
fn numeric_closeness_score(previous: Option<i64>, candidate: Option<i64>) -> i64 {
    let (Some(previous), Some(candidate)) = (previous, candidate) else {
        return 0;
    };
    5_000 - previous.abs_diff(candidate) as i64
}
fn resolution_area_text(value: &str) -> Option<i64> {
    let (width, height) = value.split_once('x')?;
    let width = width.trim().parse::<i64>().ok()?;
    let height = height.trim().parse::<i64>().ok()?;
    Some(width.saturating_mul(height))
}
fn number_from_text(value: &str) -> Option<i64> {
    let digits: String = value.chars().filter(|ch| ch.is_ascii_digit()).collect();
    digits.parse::<i64>().ok()
}
fn value_for_field(option: &FormatOption, field: FilterField) -> &str {
    match field {
        FilterField::Resolution => &option.resolution,
        FilterField::DynamicRange => &option.dynamic_range,
        FilterField::Fps => &option.fps,
        FilterField::Codec => &option.codec,
        FilterField::SampleRate => &option.sample_rate,
        FilterField::Language => &option.language,
    }
}
fn maybe_snap_filters_to_single(
    filters: &mut FormatPickerFilters,
    kind: FormatPickerKind,
    options: &[FormatOption],
) {
    let rows = filtered_rows(options, filters);
    if rows.len() == 1 {
        if let Some(option) = rows.first().and_then(|&index| options.get(index)) {
            apply_filters_from_option(filters, kind, option);
        }
    }
}
pub(super) fn stages(
    state: &AppState,
    kind: FormatPickerKind,
    options: &[FormatOption],
) -> Vec<FilterChainStage> {
    let filters_snapshot = state.format_picker.filters.clone();
    let stages = match kind {
        FormatPickerKind::Video => vec![
            FilterChainStage {
                label: state
                    .ui_i18n_text_for_key(UiText::FILTER_RESOLUTION)
                    .to_owned(),
                field: FilterField::Resolution,
                values: all_resolution_values(options),
                compatible_values: compatible_resolution_values(options, &filters_snapshot),
                selected: filters_snapshot.resolution.clone(),
            },
            FilterChainStage {
                label: state.ui_i18n_text_for_key(UiText::FILTER_FPS).to_owned(),
                field: FilterField::Fps,
                values: all_fps_values(options),
                compatible_values: compatible_fps_values(options, &filters_snapshot),
                selected: filters_snapshot.fps.clone(),
            },
            FilterChainStage {
                label: state.ui_i18n_text_for_key(UiText::FILTER_CODEC).to_owned(),
                field: FilterField::Codec,
                values: all_codec_values(options),
                compatible_values: compatible_codec_values(options, &filters_snapshot),
                selected: filters_snapshot.codec.clone(),
            },
            FilterChainStage {
                label: state.ui_i18n_text_for_key(UiText::FILTER_RANGE).to_owned(),
                field: FilterField::DynamicRange,
                values: all_range_values(options),
                compatible_values: compatible_range_values(options, &filters_snapshot),
                selected: filters_snapshot.dynamic_range.clone(),
            },
        ],
        FormatPickerKind::Audio => vec![
            FilterChainStage {
                label: state
                    .ui_i18n_text_for_key(UiText::FILTER_LANGUAGE)
                    .to_owned(),
                field: FilterField::Language,
                values: all_language_values(options),
                compatible_values: compatible_language_values(options, &filters_snapshot),
                selected: filters_snapshot.language.clone(),
            },
            FilterChainStage {
                label: state
                    .ui_i18n_text_for_key(UiText::FILTER_SAMPLE_RATE)
                    .to_owned(),
                field: FilterField::SampleRate,
                values: all_sample_rate_values(options),
                compatible_values: compatible_sample_rate_values(options, &filters_snapshot),
                selected: filters_snapshot.sample_rate.clone(),
            },
            FilterChainStage {
                label: state.ui_i18n_text_for_key(UiText::FILTER_CODEC).to_owned(),
                field: FilterField::Codec,
                values: all_codec_values(options),
                compatible_values: compatible_codec_values(options, &filters_snapshot),
                selected: filters_snapshot.codec.clone(),
            },
        ],
        FormatPickerKind::Subtitle | FormatPickerKind::Section => Vec::new(),
    };

    stages
}
