//! yt-dlp 2026.12.12: youtube/_video.py quality and _format_sort_fields,
//! then utils/_utils.py FormatSorter. Only direct HTTPS page tracks reach here.
use crate::defaults::PageFormat;

/// Ascending preference. Preserve the original order on ties, independent of the UI sort.
pub(crate) fn rank(formats: &[PageFormat]) -> Vec<usize> {
    let mut indices: Vec<_> = (0..formats.len()).collect();
    indices.sort_by_cached_key(|&i| preference(&formats[i]));
    indices
}

// Field order is significant. Hidden, aud_or_vid and protocol are constant for
// the validated page subset. An extension belongs to either video or audio.
#[derive(PartialEq, Eq, PartialOrd, Ord)]
struct Preference<'a> {
    has_video: bool,
    extractor: i8,
    quality: i8,
    short_edge: u32,
    fps: u64,
    hdr: bool,
    source: i8,
    video_codec: u8,
    channels: u64,
    audio_codec: u8,
    language: i8,
    size: u64,
    bitrate: u64,
    sample_rate: u64,
    extension: u8,
    has_audio: bool,
    id: &'a str,
}

// Positive finite IEEE 754 numbers have the same ordering as their unsigned bits.
fn numeric(value: Option<f64>) -> u64 {
    value
        .filter(|n| n.is_finite() && *n > 0.0)
        .map_or(0, f64::to_bits)
}

fn preference(f: &PageFormat) -> Preference<'_> {
    let has_video = f.kind != "audio";
    let (video_codec, hdr) = if has_video {
        video_profile(&f.codec)
    } else {
        (0, false)
    };
    let damaged = matches!((f.approx_duration_ms, f.duration_ms),
        (Some(track), Some(total)) if track < (total / 2000.0).floor() * 1000.0);
    let name = f.track_name.to_ascii_lowercase();
    let source = if f.id == "22" { -5 } else { -1 };
    Preference {
        has_video,
        extractor: if damaged {
            -10
        } else if f.id == "17" {
            -2
        } else {
            -1
        },
        quality: quality(f),
        short_edge: f
            .resolution
            .split('x')
            .filter_map(|v| v.parse::<u32>().ok())
            .min()
            .unwrap_or(0),
        fps: numeric(f.fps.filter(|&fps| fps > 1.0)),
        hdr,
        source: source
            + if f.quality_label.contains("Premium") {
                100
            } else {
                0
            },
        video_codec,
        channels: numeric(f.audio_channels),
        audio_codec: match f.audio_codec.to_ascii_lowercase().as_str() {
            "opus" => 4,
            "vorbis" => 3,
            "" => 0,
            codec if codec.starts_with("mp4a") => 2,
            _ => 1,
        },
        language: if name.contains("descriptive") {
            -10
        } else if name.contains("original") {
            10
        } else if f.audio_default {
            5
        } else {
            -1
        },
        size: f
            .filesize
            .unwrap_or_else(|| match (f.bitrate, f.approx_duration_ms) {
                (Some(kbps), Some(ms)) => (kbps * ms / 8.0) as u64,
                _ => 0,
            }),
        bitrate: numeric(f.bitrate),
        sample_rate: numeric(f.sample_rate),
        extension: match f.ext.as_str() {
            "mp4" | "m4a" => 2,
            "webm" => 1,
            _ => 0,
        },
        has_audio: f.kind != "video",
        id: &f.id,
    }
}

// For direct YouTube formats, yt-dlp parse_codecs infers HDR10 from the
// profile. Other supported profiles are treated as SDR.
fn video_profile(codec: &str) -> (u8, bool) {
    let codec = codec.to_ascii_lowercase();
    let mut fields = codec.split('.');
    match fields.next() {
        Some("av01") => (6, fields.nth(2) == Some("10")),
        Some("vp9" | "vp09") => match fields.next() {
            Some("2" | "02") => (5, true),
            _ => (4, false),
        },
        Some("hev1" | "hvc1") => (3, false),
        Some("avc1") => (2, false),
        _ => (1, false),
    }
}

fn quality(f: &PageFormat) -> i8 {
    if f.id == "17" {
        return 0;
    }
    let audio = f.audio_quality.to_ascii_lowercase();
    let label = if matches!(f.quality.as_str(), "" | "tiny") && !audio.is_empty() {
        audio.as_str()
    } else {
        f.quality.as_str()
    };
    [
        "tiny",
        "audio_quality_ultralow",
        "audio_quality_low",
        "audio_quality_medium",
        "audio_quality_high",
        "small",
        "medium",
        "large",
        "hd720",
        "hd1080",
        "hd1440",
        "hd2160",
        "hd2880",
        "highres",
    ]
    .iter()
    .position(|&value| value == label)
    .map_or(-1, |i| i as i8)
}
