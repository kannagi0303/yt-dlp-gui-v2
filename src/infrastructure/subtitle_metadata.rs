//! Shared yt-dlp subtitle metadata parsing for desktop and Native Host.
use serde_json::Value;
use crate::domain::{SubtitleOption, SubtitleSource};

pub(crate) fn extract_subtitle_tracks(json: &Value) -> Vec<SubtitleOption> {
    let mut items = Vec::new();
    items.extend(extract_subtitle_group(
        json.get("subtitles"),
        SubtitleSource::Original,
    ));
    items.extend(extract_subtitle_group(
        json.get("automatic_captions"),
        SubtitleSource::Automatic,
    ));
    items
}

fn extract_subtitle_group(value: Option<&Value>, source: SubtitleSource) -> Vec<SubtitleOption> {
    let Some(object) = value.and_then(Value::as_object) else {
        return Vec::new();
    };

    let mut tracks = Vec::new();
    for (language_code, entries) in object {
        let Some(entry) = preferred_subtitle_entry(entries) else {
            continue;
        };
        let ext = entry
            .get("ext")
            .and_then(Value::as_str)
            .unwrap_or_default()
            .to_owned();
        let url = entry
            .get("url")
            .and_then(Value::as_str)
            .unwrap_or_default()
            .to_owned();
        if url.is_empty() {
            continue;
        }

        let fallback_label = entry
            .get("name")
            .and_then(Value::as_str)
            .unwrap_or(language_code);
        let source_language_code =
            extract_url_query_param(&url, "lang").unwrap_or_else(|| language_code.to_owned());
        let target_language_code = extract_url_query_param(&url, "tlang");
        let source_language_label = if source == SubtitleSource::Original {
            fallback_label.to_owned()
        } else if target_language_code.is_some() {
            language_name_from_tracks(object, &source_language_code)
                .unwrap_or_else(|| source_language_code.clone())
        } else {
            fallback_label.to_owned()
        };
        let target_language_label = match &target_language_code {
            Some(_) => Some(fallback_label.to_owned()),
            None => None,
        };

        tracks.push(SubtitleOption::new(
            format!(
                "{}:{}:{}",
                source.key(),
                source_language_code,
                target_language_code.as_deref().unwrap_or("none")
            ),
            source,
            language_code.clone(),
            source_language_code,
            source_language_label,
            target_language_code,
            target_language_label,
            ext,
            url,
        ));
    }

    tracks.sort_by(|left, right| {
        left.source_label()
            .cmp(&right.source_label())
            .then_with(|| left.target_label().cmp(&right.target_label()))
    });
    tracks
}

fn preferred_subtitle_entry(entries: &Value) -> Option<&Value> {
    let values = entries.as_array()?;
    for preferred_ext in ["vtt", "srt", "ttml", "srv3", "srv2", "srv1", "json3"] {
        if let Some(entry) = values.iter().find(|item| {
            item.get("ext")
                .and_then(Value::as_str)
                .map(|ext| ext == preferred_ext)
                .unwrap_or(false)
        }) {
            return Some(entry);
        }
    }
    values.first()
}

fn extract_url_query_param(url: &str, key: &str) -> Option<String> {
    let query = url.split('?').nth(1)?;
    for pair in query.split('&') {
        let (current_key, current_value) = pair.split_once('=')?;
        if current_key == key && !current_value.is_empty() {
            return Some(current_value.to_owned());
        }
    }
    None
}

fn language_name_from_tracks(
    object: &serde_json::Map<String, Value>,
    language_code: &str,
) -> Option<String> {
    let entries = object.get(language_code)?.as_array()?;
    let cloned_entries = Value::Array(entries.clone());
    let entry = preferred_subtitle_entry(&cloned_entries)?;
    entry
        .get("name")
        .and_then(Value::as_str)
        .map(ToOwned::to_owned)
}
