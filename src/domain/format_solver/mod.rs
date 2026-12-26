//! Shared native and WASM picker. The caller supplies formats in display order.
use serde::{Deserialize, Serialize};

mod option;
pub use option::{FormatOption, MediaKind};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum FormatPickerKind {
    Video,
    Audio,
    Subtitle,
    Section,
}

impl FormatPickerKind {
    pub fn label(self) -> &'static str {
        match self {
            Self::Video => "video",
            Self::Audio => "audio",
            Self::Subtitle => "subtitle",
            Self::Section => "section",
        }
    }
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
#[serde(default)]
pub struct FormatPickerFilters {
    // Identity only. Multiple format IDs can have identical visible fields.
    selected_id: Option<String>,
    pub resolution: Option<String>,
    pub dynamic_range: Option<String>,
    pub fps: Option<String>,
    pub ext: Option<String>,
    pub codec: Option<String>,
    pub sample_rate: Option<String>,
    pub language: Option<String>,
}

impl FormatPickerFilters {
    pub fn clear(&mut self) {
        *self = Self::default();
    }
}
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum FilterField {
    Resolution,
    DynamicRange,
    Fps,
    Codec,
    SampleRate,
    Language,
}
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FilterChainStage {
    pub field: FilterField,
    pub values: Vec<String>,
    pub compatible_values: Vec<String>,
    pub selected: Option<String>,
}

pub fn audio_locked(formats: &[FormatOption], video: &str) -> bool {
    formats
        .iter()
        .find(|option| option.id == video)
        .is_some_and(|option| option.kind == MediaKind::Muxed)
}

/// None keeps the current independent audio selection.
pub fn audio_for_video(
    formats: &[FormatOption],
    video: &str,
    current_audio: &str,
) -> Option<String> {
    if audio_locked(formats, video) {
        return Some(video.to_owned());
    }
    let audio = current_audio.trim();
    if !audio.is_empty() && audio != video && !audio_locked(formats, audio) {
        return None;
    }
    formats
        .iter()
        .find(|option| option.kind == MediaKind::Audio)
        .map(|option| option.id.clone())
}

pub fn toggle_filter(
    filters: &mut FormatPickerFilters,
    field: FilterField,
    value: String,
    kind: FormatPickerKind,
    options: &[FormatOption],
) -> Option<usize> {
    let value = if value == UNKNOWN_VALUE { String::new() } else { value };
    let previous = filters.selected_id.as_ref().and_then(|id| {
        options.iter().position(|option| &option.id == id)
    });
    if let Some(index) = previous {
        if value_for_field(&options[index], field) == value {
            return Some(index);
        }
    }
    let mut wanted = filters.clone();
    set_filter_value(&mut wanted, field, Some(value.clone()));
    let index = options
        .iter()
        .position(|option| option_matches_filters(option, &wanted))
        .or_else(|| {
            closest_option_for_forced_value(options, kind, field, &value, filters)
                .map(|(index, _)| index)
        })
        .or(previous)
        .or_else(|| (!options.is_empty()).then_some(0))?;
    apply_filters_from_option(filters, kind, &options[index]);
    Some(index)
}

pub fn apply_filters_from_option(
    filters: &mut FormatPickerFilters,
    kind: FormatPickerKind,
    option: &FormatOption,
) {
    filters.clear();
    filters.selected_id = Some(option.id.clone());
    for &field in filter_fields_for_kind(kind) {
        let value = value_for_field(option, field);
        // A missing field selects the unlabelled variant, never a wildcard.
        set_filter_value(filters, field, Some(value.to_owned()));
    }
}

pub fn filtered_rows(options: &[FormatOption], filters: &FormatPickerFilters) -> Vec<usize> {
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
pub fn selected_filter_value(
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
pub fn set_filter_value(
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
const UNKNOWN_VALUE: &str = "—";

fn display_value(value: &str) -> String {
    if value.is_empty() { UNKNOWN_VALUE } else { value }.to_owned()
}

pub fn stages(
    filters: &FormatPickerFilters,
    kind: FormatPickerKind,
    options: &[FormatOption],
) -> Vec<FilterChainStage> {
    filter_fields_for_kind(kind)
        .iter()
        .filter(|&&field| options.iter().any(|o| !value_for_field(o, field).is_empty()))
        .map(|&field| {
            let mut others = filters.clone();
            set_filter_value(&mut others, field, None);
            let value = |option: &FormatOption| display_value(value_for_field(option, field));
            FilterChainStage {
                field,
                values: distinct_values(options, value),
                compatible_values: available_filter_values(options, &others, value),
                selected: current_for_field(filters, field).map(|v| display_value(&v)),
            }
        })
        .collect()
}
