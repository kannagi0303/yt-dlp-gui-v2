//! Format labels and selection policy shared by Standard Mode, Native Messaging and WASM.
use super::download_container::default_download_container_extension;
use super::format_solver::{FormatOption, MediaKind, audio_locked};
use serde_json::Value;

pub(crate) fn media_format(format: &Value) -> Option<FormatOption> {
    let id = format.get("format_id")?.as_str()?;
    let kind = detect_media_kind(format);
    (kind != MediaKind::Other).then(|| build_format_option(id, format, kind))
}

pub(crate) fn format_audio_presence(format: &Value) -> &'static str {
    match format
        .get("acodec")
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|codec| !codec.is_empty())
    {
        Some("none") => "absent",
        Some(_) => "present",
        None => {
            let has_audio_metadata = format
                .get("audio_ext")
                .and_then(Value::as_str)
                .is_some_and(|ext| !ext.is_empty() && ext != "none")
                || format
                    .get("asr")
                    .and_then(Value::as_f64)
                    .is_some_and(|rate| rate > 0.0)
                || format
                    .get("audio_channels")
                    .and_then(Value::as_u64)
                    .is_some_and(|channels| channels > 0);
            if has_audio_metadata {
                "present"
            } else {
                "unknown"
            }
        }
    }
}

fn detect_media_kind(format: &Value) -> MediaKind {
    let video = format
        .get("vcodec")
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|codec| !codec.is_empty())
        .map(|codec| codec != "none")
        .unwrap_or_else(|| {
            format
                .get("video_ext")
                .and_then(Value::as_str)
                .is_some_and(|ext| !ext.is_empty() && ext != "none")
                || format.get("width").and_then(Value::as_u64).is_some()
                || format.get("height").and_then(Value::as_u64).is_some()
        });
    let audio = format_audio_presence(format) == "present";
    match (video, audio) {
        (true, true) => MediaKind::Muxed,
        (true, false) => MediaKind::Video,
        (false, true) => MediaKind::Audio,
        _ => MediaKind::Other,
    }
}

fn build_format_label(format: &Value, kind: MediaKind) -> String {
    match kind {
        MediaKind::Video | MediaKind::Muxed => build_video_label(format),
        MediaKind::Audio => build_audio_label(format),
        MediaKind::Subtitle => format
            .get("name")
            .and_then(Value::as_str)
            .unwrap_or_default()
            .to_owned(),
        MediaKind::Other => format
            .get("format")
            .or_else(|| format.get("format_note"))
            .and_then(Value::as_str)
            .unwrap_or_default()
            .to_owned(),
    }
}

fn build_format_option(format_id: &str, format: &Value, kind: MediaKind) -> FormatOption {
    let language = format
        .get("language")
        .and_then(Value::as_str)
        .map(str::trim)
        .unwrap_or_default();
    match kind {
        MediaKind::Video | MediaKind::Muxed => {
            let resolution = video_resolution_text(format);
            let dynamic_range = format
                .get("dynamic_range")
                .and_then(Value::as_str)
                .unwrap_or_default()
                .to_owned();
            let fps = format
                .get("fps")
                .and_then(value_as_number_text)
                .map(|value| format!("{value}fps"))
                .unwrap_or_default();
            let ext = format
                .get("video_ext")
                .or_else(|| format.get("ext"))
                .and_then(Value::as_str)
                .unwrap_or_default()
                .to_owned();
            let codec = normalize_video_codec(
                format
                    .get("vcodec")
                    .and_then(Value::as_str)
                    .unwrap_or_default(),
            );
            let filesize = format_filesize(format);
            let label =
                join_label_parts(&[&resolution, &dynamic_range, &fps, &ext, &codec, &filesize]);

            FormatOption::video(
                format_id,
                &label,
                kind,
                &resolution,
                &dynamic_range,
                &fps,
                &ext,
                &codec,
                &filesize,
            )
            .with_language(language)
        }
        MediaKind::Audio => {
            let sample_rate = format
                .get("asr")
                .and_then(Value::as_i64)
                .map(|value| format!("{value}Hz"))
                .unwrap_or_else(|| "Unknow".to_owned());
            let ext = format
                .get("audio_ext")
                .or_else(|| format.get("ext"))
                .and_then(Value::as_str)
                .unwrap_or_default()
                .to_owned();
            let codec = normalize_audio_codec(
                format
                    .get("acodec")
                    .and_then(Value::as_str)
                    .unwrap_or_default(),
            );
            let filesize = format_filesize(format);
            let label = join_label_parts(&[language, &sample_rate, &ext, &codec, &filesize]);

            FormatOption::audio(
                format_id,
                &label,
                kind,
                &sample_rate,
                &ext,
                &codec,
                &filesize,
            )
            .with_language(language)
        }
        MediaKind::Subtitle | MediaKind::Other => {
            let label = build_format_label(format, kind);
            FormatOption::new(format_id, &label, kind)
        }
    }
}

fn build_video_label(format: &Value) -> String {
    let resolution = video_resolution_text(format);
    let dynamic_range = format
        .get("dynamic_range")
        .and_then(Value::as_str)
        .unwrap_or_default();
    let fps = format
        .get("fps")
        .and_then(value_as_number_text)
        .map(|value| format!("{value}fps"))
        .unwrap_or_default();
    let video_ext = format
        .get("video_ext")
        .or_else(|| format.get("ext"))
        .and_then(Value::as_str)
        .unwrap_or_default();
    let vcodec = normalize_video_codec(
        format
            .get("vcodec")
            .and_then(Value::as_str)
            .unwrap_or_default(),
    );
    let filesize = format_filesize(format);

    join_label_parts(&[
        &resolution,
        dynamic_range,
        &fps,
        video_ext,
        &vcodec,
        &filesize,
    ])
}

fn video_resolution_text(format: &Value) -> String {
    if let (Some(width), Some(height)) = (
        format.get("width").and_then(Value::as_i64),
        format.get("height").and_then(Value::as_i64),
    ) {
        format!("{width}x{height}")
    } else {
        format
            .get("resolution")
            .and_then(Value::as_str)
            .unwrap_or_default()
            .to_owned()
    }
}

fn build_audio_label(format: &Value) -> String {
    let asr = format
        .get("asr")
        .and_then(Value::as_i64)
        .map(|value| format!("{value}Hz"))
        .unwrap_or_else(|| "Unknow".to_owned());
    let audio_ext = format
        .get("audio_ext")
        .or_else(|| format.get("ext"))
        .and_then(Value::as_str)
        .unwrap_or_default();
    let acodec = normalize_audio_codec(
        format
            .get("acodec")
            .and_then(Value::as_str)
            .unwrap_or_default(),
    );
    let filesize = format_filesize(format);

    join_label_parts(&[&asr, audio_ext, &acodec, &filesize])
}

fn value_as_number_text(value: &Value) -> Option<String> {
    match value {
        Value::Number(number) => {
            if let Some(int) = number.as_i64() {
                Some(int.to_string())
            } else {
                let text = number.to_string();
                Some(text.trim_end_matches('0').trim_end_matches('.').to_owned())
            }
        }
        _ => None,
    }
}

fn normalize_video_codec(value: &str) -> String {
    let normalized = value.to_ascii_lowercase();
    if normalized.starts_with("vp9") || normalized.starts_with("vp09") {
        "VP9".to_owned()
    } else if normalized.starts_with("av01") {
        "AV1".to_owned()
    } else if normalized.starts_with("avc") {
        "H.264".to_owned()
    } else {
        value.to_owned()
    }
}

fn normalize_audio_codec(value: &str) -> String {
    if value.starts_with("mp4a") {
        "AAC".to_owned()
    } else if value.starts_with("opus") {
        "OPUS".to_owned()
    } else {
        value.to_owned()
    }
}

fn format_filesize(format: &Value) -> String {
    let bytes = format
        .get("filesize")
        .and_then(Value::as_u64)
        .or_else(|| format.get("filesize_approx").and_then(Value::as_u64));

    bytes.map(human_size).unwrap_or_default()
}

pub(crate) fn human_size(bytes: u64) -> String {
    const UNITS: [&str; 5] = ["B", "KB", "MB", "GB", "TB"];
    let mut size = bytes as f64;
    let mut unit = 0;

    while size >= 1024.0 && unit < UNITS.len() - 1 {
        size /= 1024.0;
        unit += 1;
    }

    if unit == 0 {
        format!("{bytes} {}", UNITS[unit])
    } else {
        format!("{size:.2} {}", UNITS[unit])
    }
}

fn join_label_parts(parts: &[&str]) -> String {
    parts
        .iter()
        .copied()
        .filter(|part| !part.is_empty() && *part != "none")
        .collect::<Vec<_>>()
        .join("  ")
}

fn default_format_id(formats: &[FormatOption], preferred_kinds: &[MediaKind]) -> String {
    for kind in preferred_kinds {
        if let Some(format) = formats
            .iter()
            .filter(|item| item.kind == *kind)
            .max_by(|left, right| compare_default_format_quality(left, right, *kind))
        {
            return format.id.clone();
        }
    }
    String::new()
}

fn compare_default_format_quality(
    left: &FormatOption,
    right: &FormatOption,
    kind: MediaKind,
) -> std::cmp::Ordering {
    match kind {
        MediaKind::Video | MediaKind::Muxed => video_resolution_area(left)
            .cmp(&video_resolution_area(right))
            .then_with(|| human_size_bytes(&left.filesize).cmp(&human_size_bytes(&right.filesize))),
        MediaKind::Audio => {
            human_size_bytes(&left.filesize).cmp(&human_size_bytes(&right.filesize))
        }
        _ => std::cmp::Ordering::Equal,
    }
}

fn extract_requested_ids(json: &Value) -> Vec<String> {
    json.get("requested_downloads")
        .and_then(Value::as_array)
        .or_else(|| json.get("requested_formats").and_then(Value::as_array))
        .map(|items| {
            items
                .iter()
                .filter_map(|item| item.get("format_id").and_then(Value::as_str))
                .map(ToOwned::to_owned)
                .collect()
        })
        .unwrap_or_default()
}

pub fn sanitize_file_name_for_windows(file_name: &str) -> String {
    file_name
        .trim_start_matches(['.', ' '])
        .chars()
        .map(|ch| {
            if is_forbidden_file_name_char(ch) || ch.is_control() {
                '_'
            } else {
                ch
            }
        })
        .collect()
}

pub(crate) fn default_file_name_from_title(title: &str) -> String {
    sanitize_file_name_for_windows(title.trim())
}

fn is_forbidden_file_name_char(ch: char) -> bool {
    matches!(ch, '<' | '>' | ':' | '"' | '/' | '\\' | '|' | '?' | '*')
}

fn requested_or_default_format_id(
    formats: &[FormatOption],
    requested_ids: &[String],
    preferred_kinds: &[MediaKind],
) -> String {
    for kind in preferred_kinds {
        if let Some(format) = formats
            .iter()
            .find(|item| item.kind == *kind && requested_ids.iter().any(|id| id == &item.id))
        {
            return format.id.clone();
        }
    }

    default_format_id(formats, preferred_kinds)
}

fn video_resolution_area(option: &FormatOption) -> u64 {
    let Some((width, height)) = option.resolution.split_once('x') else {
        return 0;
    };
    let Ok(width) = width.parse::<u64>() else {
        return 0;
    };
    let Ok(height) = height.parse::<u64>() else {
        return 0;
    };
    width.saturating_mul(height)
}

fn human_size_bytes(text: &str) -> u64 {
    let mut parts = text.split_whitespace();
    let Some(value_text) = parts.next() else {
        return 0;
    };
    let Some(unit) = parts.next() else {
        return 0;
    };
    let Ok(value) = value_text.parse::<f64>() else {
        return 0;
    };
    let multiplier = match unit {
        "B" => 1.0,
        "KB" => 1024.0,
        "MB" => 1024.0 * 1024.0,
        "GB" => 1024.0 * 1024.0 * 1024.0,
        "TB" => 1024.0 * 1024.0 * 1024.0 * 1024.0,
        _ => 0.0,
    };
    (value * multiplier) as u64
}

pub(crate) fn compare_video_options(left: &FormatOption, right: &FormatOption) -> std::cmp::Ordering {
    compare_default_format_quality(right, left, MediaKind::Video)
        .then_with(|| left.id.cmp(&right.id))
}

/// Use a stable sort so audio tracks retain the extractor's language order.
pub(crate) fn compare_display_options(left: &FormatOption, right: &FormatOption) -> std::cmp::Ordering {
    match (left.kind, right.kind) {
        (MediaKind::Audio, MediaKind::Audio) => std::cmp::Ordering::Equal,
        (MediaKind::Audio, _) => std::cmp::Ordering::Greater,
        (_, MediaKind::Audio) => std::cmp::Ordering::Less,
        _ => compare_video_options(left, right),
    }
}

pub(crate) fn default_output(formats: &[FormatOption], video_id: &str, audio_id: &str) -> String {
    let video = formats.iter().find(|f| f.id == video_id);
    let audio = formats.iter().find(|f| f.id == audio_id);
    default_download_container_extension(
        None,
        video.is_some_and(|f| f.is_muxed),
        video.map_or("", |f| f.ext.as_str()),
        audio.map_or("", |f| f.ext.as_str()),
    )
}

/// Native analysis resolves yt-dlp's requested IDs before presentation sorting.
pub(crate) fn default_format_ids(formats: &[FormatOption], json: &Value) -> (String, String) {
    let requested_ids = extract_requested_ids(json);
    let default_video = requested_or_default_format_id(
        formats,
        &requested_ids,
        &[MediaKind::Video, MediaKind::Muxed],
    );
    let default_audio = if audio_locked(formats, &default_video) {
        default_video.clone()
    } else {
        requested_or_default_format_id(formats, &requested_ids, &[MediaKind::Audio])
    };
    (default_video, default_audio)
}
