use serde_json::Value;

use crate::domain::{ChapterOption, FormatOption, MediaKind};
use crate::infrastructure::playlist_entry_url;

#[derive(Clone)]
pub(super) struct PlaylistEntrySeed {
    pub source_url: String,
    pub title: String,
    pub album_title: String,
    pub thumbnail_url: String,
    pub thumbnail_hint: String,
    pub duration_text: String,
}

pub(super) fn infer_title(url: &str, untitled: &str, imported_template: &str) -> String {
    let tail = url.rsplit('/').next().unwrap_or(url);
    if tail.is_empty() {
        untitled.to_owned()
    } else {
        imported_template.replace("{tail}", tail)
    }
}

pub(super) fn extract_chapters(
    json: &Value,
    fallback_title: impl Fn(usize) -> String,
) -> Vec<ChapterOption> {
    let Some(chapters) = json.get("chapters").and_then(Value::as_array) else {
        return Vec::new();
    };

    chapters
        .iter()
        .enumerate()
        .filter_map(|(index, chapter)| {
            let start = chapter.get("start_time").and_then(Value::as_f64)?;
            if !start.is_finite() || start < 0.0 {
                return None;
            }

            let end = chapter
                .get("end_time")
                .and_then(Value::as_f64)
                .filter(|value| value.is_finite() && *value > start);
            let start_text = format_section_timestamp(start);
            let end_text = end.map(format_section_timestamp);
            let start_millis = seconds_to_millis(start);
            let end_millis = end.map(seconds_to_millis);
            let title = chapter
                .get("title")
                .and_then(Value::as_str)
                .map(str::trim)
                .filter(|value| !value.is_empty())
                .map(ToOwned::to_owned)
                .unwrap_or_else(|| fallback_title(index));

            Some(ChapterOption::new(
                format!("chapter:{index}"),
                title,
                start_text,
                end_text,
                start_millis,
                end_millis,
            ))
        })
        .collect()
}

fn format_section_timestamp(seconds: f64) -> String {
    let total_millis = seconds_to_millis(seconds);
    let millis = total_millis % 1000;
    let total_seconds = total_millis / 1000;
    let hours = total_seconds / 3600;
    let minutes = (total_seconds % 3600) / 60;
    let seconds = total_seconds % 60;

    if millis == 0 {
        format!("{hours:02}:{minutes:02}:{seconds:02}")
    } else {
        format!("{hours:02}:{minutes:02}:{seconds:02}.{millis:03}")
    }
}

fn seconds_to_millis(seconds: f64) -> u64 {
    (seconds.max(0.0) * 1000.0).round() as u64
}

pub(super) fn extract_formats(json: &Value) -> Vec<FormatOption> {
    let mut items: Vec<_> = json.get("formats").and_then(Value::as_array)
        .into_iter().flatten().filter_map(crate::domain::standard_formats::media_format).collect();

    if let Some(subtitles) = json.get("subtitles").and_then(Value::as_object) {
        items.push(FormatOption::new("ignore", "[Ignore]", MediaKind::Subtitle));
        for key in subtitles.keys() {
            items.push(FormatOption::new(key, key, MediaKind::Subtitle));
        }
    }

    items
}

pub use crate::domain::standard_formats::sanitize_file_name_for_windows;
pub(super) use crate::domain::standard_formats::default_file_name_from_title;

pub(super) use crate::infrastructure::subtitle_metadata::extract_subtitle_tracks;

pub(super) fn select_best_thumbnail_url(json: &Value) -> Option<String> {
    thumbnail_candidate_urls(json).into_iter().next()
}

pub(super) fn thumbnail_candidate_urls(json: &Value) -> Vec<String> {
    let mut ranked = json
        .get("thumbnails")
        .and_then(Value::as_array)
        .map(|items| {
            items
                .iter()
                .filter_map(|item| {
                    let url = item.get("url").and_then(Value::as_str)?.trim();
                    if url.is_empty() {
                        return None;
                    }

                    let width = item.get("width").and_then(Value::as_u64).unwrap_or(0);
                    let height = item.get("height").and_then(Value::as_u64).unwrap_or(0);
                    let preference = item
                        .get("preference")
                        .and_then(Value::as_i64)
                        .unwrap_or(i64::MIN);
                    let area = width.saturating_mul(height);

                    Some((preference, area, url.to_owned()))
                })
                .collect::<Vec<_>>()
        })
        .unwrap_or_default();
    ranked.sort_by(|left, right| right.cmp(left));

    let raw_thumbnail = json
        .get("thumbnail")
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|url| !url.is_empty())
        .map(ToOwned::to_owned);

    let mut candidates = Vec::new();
    for url in ranked
        .into_iter()
        .map(|(_, _, url)| url)
        .chain(youtube_thumbnail_fallbacks(json))
        .chain(raw_thumbnail)
    {
        if !candidates.contains(&url) {
            candidates.push(url);
        }
    }
    candidates
}

pub(super) fn select_largest_thumbnail_url(json: &Value) -> Option<String> {
    let largest_from_list = json
        .get("thumbnails")
        .and_then(Value::as_array)
        .and_then(|items| {
            items
                .iter()
                .filter_map(|item| {
                    let url = item.get("url").and_then(Value::as_str)?.trim();
                    if url.is_empty() {
                        return None;
                    }

                    let width = item.get("width").and_then(Value::as_u64).unwrap_or(0);
                    let height = item.get("height").and_then(Value::as_u64).unwrap_or(0);
                    let preference = item
                        .get("preference")
                        .and_then(Value::as_i64)
                        .unwrap_or(i64::MIN);
                    let area = width.saturating_mul(height);

                    Some((area, preference, url.to_owned()))
                })
                .max_by(|left, right| {
                    left.0
                        .cmp(&right.0)
                        .then_with(|| left.1.cmp(&right.1))
                        .then_with(|| left.2.cmp(&right.2))
                })
                .map(|(_, _, url)| url)
        });

    let raw_thumbnail = json
        .get("thumbnail")
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|url| !url.is_empty())
        .map(ToOwned::to_owned);

    largest_from_list
        .or_else(|| youtube_thumbnail_fallbacks(json).into_iter().next())
        .or(raw_thumbnail)
}

fn youtube_thumbnail_fallbacks(json: &Value) -> Vec<String> {
    let Some(video_id) = json
        .get("id")
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|value| !value.is_empty())
    else {
        return Vec::new();
    };

    let Some(extractor) = json
        .get("extractor_key")
        .or_else(|| json.get("extractor"))
        .and_then(Value::as_str)
        .map(|value| value.to_ascii_lowercase())
    else {
        return Vec::new();
    };

    if !extractor.contains("youtube") {
        return Vec::new();
    }

    [
        "maxresdefault.jpg",
        "sddefault.jpg",
        "hqdefault.jpg",
        "mqdefault.jpg",
        "default.jpg",
    ]
    .into_iter()
    .map(|file_name| format!("https://i.ytimg.com/vi/{video_id}/{file_name}"))
    .collect()
}

pub(super) fn playlist_entry_seed_from_json(
    entry: &Value,
    untitled: &str,
    imported_template: &str,
) -> Option<PlaylistEntrySeed> {
    let source_url = playlist_entry_url(entry)?;
    let inferred_title = infer_title(&source_url, untitled, imported_template);
    let title = entry
        .get("title")
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .unwrap_or(inferred_title.as_str())
        .to_owned();
    let album_title = music_album_title_from_json(entry);
    let thumbnail_url = select_best_thumbnail_url(entry).unwrap_or_default();
    let thumbnail_hint = if thumbnail_url.is_empty() {
        "item.thumbnail".to_owned()
    } else {
        "Thumbnail preview".to_owned()
    };
    let duration_text = entry
        .get("duration_string")
        .and_then(Value::as_str)
        .map(normalize_duration_badge_text)
        .or_else(|| {
            entry
                .get("duration")
                .and_then(Value::as_f64)
                .map(|value| format_duration_badge(value.round() as u64))
        })
        .unwrap_or_default();

    Some(PlaylistEntrySeed {
        source_url,
        title,
        album_title,
        thumbnail_url,
        thumbnail_hint,
        duration_text,
    })
}

fn music_album_title_from_json(entry: &Value) -> String {
    trimmed_json_str_field(entry, "album")
        .or_else(|| trimmed_json_str_field(entry, "playlist_title"))
        .or_else(|| trimmed_json_str_field(entry, "playlist"))
        .unwrap_or_default()
}

fn trimmed_json_str_field(entry: &Value, key: &str) -> Option<String> {
    entry
        .get(key)
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .map(ToOwned::to_owned)
}

fn format_duration_badge(total_seconds: u64) -> String {
    let days = total_seconds / 86_400;
    let hours = (total_seconds % 86_400) / 3_600;
    let minutes = (total_seconds % 3_600) / 60;
    let seconds = total_seconds % 60;

    if days > 0 {
        format!("{days}:{hours:02}:{minutes:02}:{seconds:02}")
    } else if hours > 0 {
        format!("{hours}:{minutes:02}:{seconds:02}")
    } else {
        format!("{minutes}:{seconds:02}")
    }
}

pub(super) fn normalize_duration_badge_text(text: &str) -> String {
    let trimmed = text.trim();
    if trimmed.is_empty() {
        return String::new();
    }

    let parts = trimmed.split(':').collect::<Vec<_>>();
    match parts.as_slice() {
        [seconds] => seconds
            .parse::<u64>()
            .map(format_duration_badge)
            .unwrap_or_else(|_| trimmed.to_owned()),
        [minutes, seconds] => {
            if minutes.trim().is_empty() {
                format!("0:{}", seconds.trim())
            } else {
                trimmed.to_owned()
            }
        }
        _ => trimmed.to_owned(),
    }
}
