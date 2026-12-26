//! Chromium Native Messaging boundary for the browser extension.
//!
//! The browser process is intentionally short lived: it loads the current sparse
//! configuration, handles one analysis or download operation, streams framed
//! events, then exits. Analysis and download accept one follow-up cancellation frame. The
//! settings channel can serve multiple requests while watching for changes.
//! The regular GUI never needs to be running.

use serde::Serialize;
use serde_json::{Value, json};
use std::{
    io::{BufReader, Read, Write},
    path::{Path, PathBuf},
    process::Stdio,
    sync::{
        Arc,
        atomic::{AtomicBool, Ordering},
    },
    thread,
};

use super::{
    AppConfig, DownloadRequest, DownloadTargetKind, FINAL_OUTPUT_PATH_PREFIX, PostProcessMode,
    ToolPaths, open_output_folder, resolve_output_dir,
};
use crate::domain::DownloadTimeRange;
use super::download_workspace::{DownloadWorkspace, DELIVERY_CANCELLED};
use super::passive_native_maintenance::NativeUseOwner;
use super::passive_use_events::UseScope;

#[path = "browser_format_recovery.rs"]
mod browser_format_recovery;
#[path = "browser_gallery_zip.rs"]
mod browser_gallery_zip;
#[path = "browser_native_analysis_unified.rs"]
mod browser_native_analysis_unified;
pub(super) use browser_native_analysis_unified::stream_unified_analysis;
#[path = "browser_native_gallery_download.rs"]
mod browser_native_gallery_download;
#[path = "browser_native_track_export.rs"]
mod browser_native_track_export;
#[path = "browser_native_post_process.rs"]
mod browser_native_post_process;
#[path = "browser_native_music.rs"]
mod browser_native_music;
#[path = "browser_task_stream.rs"]
mod browser_task_stream;
#[cfg(windows)]
#[path = "browser_settings_channel.rs"]
mod browser_settings_channel;

pub const HOST_NAME: &str = "kannagi0303.yt_dlp_gui";

pub const EXTENSION_ID: &str = "jnhdidpednnfdphbcbeignbhceemminn";
pub(super) const EXTENSION_ORIGIN: &str = "chrome-extension://jnhdidpednnfdphbcbeignbhceemminn/";
const MAX_REQUEST_BYTES: usize = 512 * 1024;
const MAX_RESPONSE_BYTES: usize = 1024 * 1024;
const MAX_URL_BYTES: usize = 8192;
const DEFAULT_MULTI_ITEMS: usize = 32;
const MAX_MULTI_ITEMS: usize = 100;
const MAX_FORMATS_PER_ITEM: usize = 300;
const MAX_SUBTITLES_PER_ITEM: usize = 300;
const MAX_CHAPTERS_PER_ITEM: usize = 300;
const BROWSER_YOUTUBE_PLAYER_CLIENTS: &str = "player_client=default,android_vr";
const NATIVE_WIRE_VERSION: u32 = 1;
const NATIVE_CAPABILITIES: &[&str] = &[
    "gallery.timeline.v1",
    "fields.ignore-unknown.v1",
    "events.ignore-unknown.v1",
    "analysis.stream.v1",
    "tasks.stream.v1",
    "analysis.standard-add.v1",
    "analysis.cancel.v1",
    "analysis.playlist-limit.v1",
    "analysis.gallery-dl.v1",
    "analysis.gallery-relative-path.v1",
    "analysis.multi-backend.v1",
    "analysis.v2-owned-routing.v1",
    "analysis.unified-result.v1",
    "analysis.no-media.v1",
    "analysis.tool-selection.v1",
    "analysis.source-scope.v1",
    "analysis.suitability.v1",
    "download.stream.v1",
    "download.track-export.v1",
    "download.managed-postprocess.v1",
    "download.gallery-post.v1",
    "download.gallery-zip.v1",
    "download.cancel.v1",
    "download.custom-filename.v1",
    "download.time-range.v1",
    "download.chapter-range.v1",
    "download.aria2-choice.v1",
    "cookies.browser-transfer.v1",
    "cookies.browser-persist.v1",
    "cookies.browser-auto-update.v1",
    "cookies.shared-saved-source.v1",
    "formats.explicit-pair.v1",
    "postprocess.subtitle-chapter.v1",
    "postprocess.subtitle-mode.v1",
    "postprocess.thumbnail-mode.v1",
    "postprocess.chapter-mode.v1",
    "directory.choose.v1",
    "directory.open.v1",
    "output.file-action.v1",
    "settings.shared.v1",
    "settings.watch.v1",
    #[cfg(windows)]
    "settings.duplex.v1",
    "settings.postprocess.v1",
    "dependencies.manage.v1",
    "application.update.v1",
];

#[cfg(feature = "desktop")]
pub use super::native_host_registration::{browser_integration_status, synchronize_browser_integration};

#[derive(Serialize)]
struct NativeResponse<'a> {
    ok: bool,
    message: &'a str,
    #[serde(skip_serializing_if = "Option::is_none")]
    data: Option<Value>,
}

fn host_protocol_info() -> Value {
    json!({
        "wireVersion": NATIVE_WIRE_VERSION,
        "capabilities": NATIVE_CAPABILITIES,
        "limits": {
            "requestBytes": MAX_REQUEST_BYTES,
            "responseBytes": MAX_RESPONSE_BYTES,
            "urlBytes": MAX_URL_BYTES,
            "playlistItems": MAX_MULTI_ITEMS,
            "formatsPerItem": MAX_FORMATS_PER_ITEM,
            "subtitlesPerItem": MAX_SUBTITLES_PER_ITEM,
            "chaptersPerItem": MAX_CHAPTERS_PER_ITEM
        }
    })
}

pub(super) fn validated_url(value: &Value) -> Result<&str, String> {
    let url = value
        .as_str()
        .map(str::trim)
        .filter(|url| !url.is_empty())
        .ok_or_else(|| "The request has no URL.".to_owned())?;
    let authority = url
        .split_once("://")
        .map(|(_, rest)| rest.split(['/', '?', '#']).next().unwrap_or_default())
        .unwrap_or_default();
    if url.len() > MAX_URL_BYTES
        || !(url.starts_with("https://") || url.starts_with("http://"))
        || url.chars().any(|ch| ch.is_control() || ch.is_whitespace())
        || authority.is_empty()
        || authority.contains('@')
    {
        return Err("The request URL is invalid.".to_owned());
    }
    Ok(url)
}

pub(super) fn apply_browser_youtube_format_coverage(
    tools: &mut ToolPaths,
    url: &str,
    allow_anonymous_clients: bool,
    allow_supplemental_client: bool,
) {
    let authority = url
        .split_once("://")
        .map(|(_, rest)| rest.split(['/', '?', '#']).next().unwrap_or_default())
        .unwrap_or_default();
    let host = authority
        .split(':')
        .next()
        .unwrap_or_default()
        .trim_start_matches("www.")
        .to_ascii_lowercase();
    let is_youtube = host == "youtube.com" || host.ends_with(".youtube.com") || host == "youtu.be";
    if allow_supplemental_client
        && is_youtube
        && allow_anonymous_clients
        && tools.youtube_extractor_args.trim().is_empty()
    {
        tools.youtube_extractor_args = BROWSER_YOUTUBE_PLAYER_CLIENTS.to_owned();
    }
}

fn string_field(value: &Value, key: &str) -> String {
    value
        .get(key)
        .and_then(Value::as_str)
        .map(str::trim)
        .unwrap_or_default()
        .to_owned()
}


fn compact_formats(value: &Value) -> (Vec<Value>, String, String, bool, String) {
    use crate::domain::{MediaKind, standard_formats};

    // Resolve defaults in extractor order, before presentation sorting and the wire cap.
    let (options, sources): (Vec<_>, Vec<_>) = value.get("formats").and_then(Value::as_array)
        .into_iter().flatten().filter_map(|format| {
            let option = standard_formats::media_format(format)?;
            let kind = match option.kind {
                MediaKind::Video => "video",
                MediaKind::Muxed => "muxed",
                MediaKind::Audio => "audio",
                MediaKind::Subtitle | MediaKind::Other => return None,
            };
            Some((option, (format, kind)))
        }).unzip();
    let (video_id, audio_id) = standard_formats::default_format_ids(&options, value);
    let muxed = crate::domain::format_solver::audio_locked(&options, &video_id);
    let output = standard_formats::default_output(&options, &video_id, &audio_id);
    let mut rows: Vec<_> = options.iter().zip(sources).collect();
    if rows.len() > MAX_FORMATS_PER_ITEM {
        rows.sort_by_key(|(f, _)| f.id != video_id && f.id != audio_id);
        rows.truncate(MAX_FORMATS_PER_ITEM);
    }
    rows.sort_by(|(a, _), (b, _)| standard_formats::compare_display_options(a, b));
    let formats = rows.into_iter()
        .map(|(option, (format, kind))| {
            let audio_presence = standard_formats::format_audio_presence(format);
            let width = format.get("width").and_then(Value::as_u64);
            let height = format.get("height").and_then(Value::as_u64);
            let resolution = match (width, height) {
                (Some(width), Some(height)) => format!("{width}x{height}"),
                _ => string_field(format, "resolution"),
            };
            let ext = format
                .get(if kind == "audio" {
                    "audio_ext"
                } else {
                    "video_ext"
                })
                .or_else(|| format.get("ext"))
                .and_then(Value::as_str)
                .unwrap_or_default();
            let codec = format
                .get(if kind == "audio" { "acodec" } else { "vcodec" })
                .and_then(Value::as_str)
                .unwrap_or_default();
            let audio_codec = format
                .get("acodec")
                .and_then(Value::as_str)
                .filter(|codec| *codec != "none")
                .unwrap_or_default();
            let audio_ext = format
                .get("audio_ext")
                .and_then(Value::as_str)
                .filter(|ext| *ext != "none")
                .map(str::to_owned)
                .unwrap_or_else(|| {
                    if audio_codec.starts_with("mp4a") || audio_codec == "aac" {
                        "m4a".to_owned()
                    } else if audio_codec == "opus" {
                        "opus".to_owned()
                    } else if audio_codec == "vorbis" {
                        "ogg".to_owned()
                    } else if audio_codec == "mp3" {
                        "mp3".to_owned()
                    } else {
                        String::new()
                    }
                });
            let exact_filesize = format.get("filesize").and_then(json_number_as_u64);
            let approximate_filesize = format.get("filesize_approx").and_then(json_number_as_u64);
            let filesize = exact_filesize.or(approximate_filesize);
            let bitrate = if kind == "audio" {
                format.get("abr").and_then(Value::as_f64)
            } else {
                format
                    .get("vbr")
                    .and_then(Value::as_f64)
                    .or_else(|| format.get("tbr").and_then(Value::as_f64))
            };
            json!({
                "id": option.id, "label": option.label, "kind": kind, "resolution": resolution,
                "dynamicRange": format.get("dynamic_range").and_then(Value::as_str),
                "fps": format.get("fps").and_then(Value::as_f64),
                "ext": ext, "codec": codec, "audioCodec": audio_codec, "audioExt": audio_ext,
                "language": string_field(format, "language"),
                "audioPresence": audio_presence,
                "sampleRate": format.get("asr").and_then(Value::as_f64),
                "bitrate": bitrate,
                "filesize": filesize,
                "filesizeApproximate": exact_filesize.is_none() && approximate_filesize.is_some()
            })
        })
        .collect();
    (formats, video_id, audio_id, muxed, output)
}

fn json_number_as_u64(value: &Value) -> Option<u64> {
    value.as_u64().or_else(|| {
        value
            .as_f64()
            .filter(|number| number.is_finite() && *number > 0.0 && *number <= u64::MAX as f64)
            .map(|number| number.round() as u64)
    })
}

fn compact_subtitles(value: &Value) -> Vec<Value> {
    use crate::domain::SubtitleSource;
    super::subtitle_metadata::extract_subtitle_tracks(value)
        .into_iter()
        .filter(|track| !track.download_language_code.eq_ignore_ascii_case("live_chat"))
        .take(MAX_SUBTITLES_PER_ITEM)
        .map(|track| json!({
            "language": track.download_language_code,
            "label": track.target_language_label.as_deref().unwrap_or(&track.source_language_label),
            "automatic": track.source == SubtitleSource::Automatic,
            "autoTranslated": track.source == SubtitleSource::Automatic && track.target_language_code.is_some(),
            "sourceLanguage": track.source_language_code,
            "sourceLabel": track.source_language_label,
            "targetLanguage": track.target_language_code,
            "targetLabel": track.target_language_label,
            "ext": track.ext,
        }))
        .collect()
}

fn non_negative_seconds_as_millis(value: Option<&Value>) -> Option<u64> {
    value
        .and_then(Value::as_f64)
        .filter(|seconds| seconds.is_finite() && *seconds >= 0.0)
        .map(|seconds| (seconds * 1_000.0).round() as u64)
}

fn compact_chapters(value: &Value) -> Vec<Value> {
    let Some(raw_chapters) = value.get("chapters").and_then(Value::as_array) else {
        return Vec::new();
    };
    let media_end = non_negative_seconds_as_millis(value.get("duration"));
    raw_chapters
        .iter()
        .enumerate()
        .filter_map(|(index, chapter)| {
            let start_millis = non_negative_seconds_as_millis(chapter.get("start_time"))?;
            let next_start = raw_chapters
                .get(index + 1)
                .and_then(|next| non_negative_seconds_as_millis(next.get("start_time")));
            let end_millis = non_negative_seconds_as_millis(chapter.get("end_time"))
                .or(next_start)
                .or(media_end)
                .filter(|end| *end > start_millis)?;
            let title = string_field(chapter, "title")
                .chars()
                .take(300)
                .collect::<String>();
            Some(json!({
                "title": title,
                "startMillis": start_millis,
                "endMillis": end_millis
            }))
        })
        .take(MAX_CHAPTERS_PER_ITEM)
        .collect()
}

fn compact_metadata(value: &Value, fallback_url: &str) -> Value {
    let id = string_field(value, "id");
    let mut title = string_field(value, "title");
    if title.is_empty() {
        title = id.clone();
    }
    let millis = non_negative_seconds_as_millis(value.get("duration"));
    let mut duration = string_field(value, "duration_string");
    if duration.is_empty() {
        duration = crate::domain::queue_preview::duration_text(millis);
    }
    let mut thumbnail = string_field(value, "thumbnail");
    if thumbnail.is_empty() {
        thumbnail = value["thumbnails"].as_array().into_iter().flatten()
            .filter_map(|image| image["url"].as_str().filter(|url| !url.is_empty()))
            .next_back().unwrap_or_default().to_owned();
    }
    let creator = [
        string_field(value, "channel"),
        string_field(value, "uploader"),
        string_field(value, "creator"),
    ]
    .into_iter()
    .find(|text| !text.is_empty())
    .unwrap_or_default();
    json!({
        "id": id,
        "url": value.get("webpage_url").and_then(Value::as_str).unwrap_or(fallback_url),
        "title": title,
        "defaultFileName": crate::domain::standard_formats::default_file_name_from_title(&title),
        "creator": creator,
        "duration": duration,
        "durationMillis": millis,
        "uploadDate": string_field(value, "upload_date"),
        "thumbnail": thumbnail
    })
}

fn compact_playlist_item(value: &Value) -> Value {
    let mut item = compact_metadata(value, "");
    item["resolution"] = json!("basic");
    item["playlistIndex"] = value["playlist_index"].clone();
    item["playlistCount"] = value["playlist_count"].clone();
    item
}

pub(super) fn compact_item(value: &Value, fallback_url: &str) -> Value {
    let mut item = compact_metadata(value, fallback_url);
    let (formats, video, audio, muxed, output) = compact_formats(value);
    item["resolution"] = json!("resolved");
    item["defaultOutput"] = json!(output);
    item["formatsSorted"] = json!(true);
    item["formats"] = json!(formats);
    item["subtitles"] = json!(compact_subtitles(value));
    item["chapters"] = json!(compact_chapters(value));
    item["chapterCount"] = json!(value["chapters"].as_array().map_or(0, Vec::len));
    item["defaultVideo"] = json!(video);
    item["defaultAudio"] = json!(audio);
    item["videoIsMuxed"] = json!(muxed);
    item
}

fn browser_analysis_item_limit(request: &Value, playlist_scope: &str) -> Result<Option<usize>, String> {
    match request.get("itemLimit") {
        None | Some(Value::Null) => Ok(Some(DEFAULT_MULTI_ITEMS)),
        Some(value) if value.as_str() == Some("all") && playlist_scope == "playlist" => Ok(None),
        Some(value) => {
            let limit = value
                .as_u64()
                .and_then(|limit| usize::try_from(limit).ok())
                .ok_or_else(|| "The analysis item limit must be an integer.".to_owned())?;
            if !(1..=MAX_MULTI_ITEMS).contains(&limit) {
                return Err(format!(
                    "The analysis item limit must be between 1 and {MAX_MULTI_ITEMS}."
                ));
            }
            Ok(Some(limit))
        }
    }
}

fn playlist_analysis_is_truncated(value: &Value, playlist_scope: &str, item_limit: usize) -> bool {
    let reported_count = value
        .get("playlist_count")
        .and_then(Value::as_u64)
        .unwrap_or_default() as usize;
    let returned_count = value
        .get("entries")
        .and_then(Value::as_array)
        .map(|entries| entries.iter().filter(|entry| !entry.is_null()).count())
        .unwrap_or_default();
    playlist_scope == "playlist"
        && (value.get("analysisTruncated").and_then(Value::as_bool) == Some(true)
            || reported_count > item_limit
            || returned_count > item_limit)
}

/// Gallery images are compact media records, never yt-dlp format records.
/// Downloading whole posts is a separate native operation; the analysis stream
/// does not echo cookies back into individual media records.
fn stream_gallery_analysis(
    request: &Value,
    writer: &mut impl Write,
    cancelled: &AtomicBool,
) -> Result<Value, String> {
    use super::gallery_dl::GalleryDlBackend;
    let url = validated_url(request.get("url").unwrap_or(&Value::Null))?;
    let (config, tools) = AppConfig::load_runtime_with_cache()?;
    let use_cookies = config.use_browser_cookies;
    let output_directory = configured_output_directory_display(&config);
    write_response(
        &mut *writer,
        &NativeResponse {
            ok: true,
            message: "gallery-dl analysis started",
            data: Some(json!({
                "event": "started", "phase": "startingGalleryDl",
                "backend": "g",
                "outputDirectory": output_directory.as_str(),
                "protocol": host_protocol_info()
            })),
        },
    )?;
    if cancelled.load(Ordering::Acquire) {
        return Ok(json!({ "event": "stopped", "backend": "g" }));
    }
    let reading = request["action"] == "galleryRead";
    let backend = GalleryDlBackend::from_tool_paths(&tools);
    let recognition = if !reading && request["standardAdd"] == true {
        let name = super::extractor_index::matching_gallery_extractor(url)?.unwrap_or_default();
        let (_, metadata) = super::extractor_index::matching_extractor_metadata(url)?;
        super::browser_extractor::GalleryHint {
            name, key: metadata.map(|entry| entry.key), ..Default::default()
        }
    } else {
        super::browser_extractor::gallery_hint(request, url)?
    };
    let root_extractor = if recognition.approximate { "" } else { recognition.name.as_str() };
    let source_scope = match crate::domain::gallery_source_scope(root_extractor) {
        crate::domain::GallerySourceScope::Timeline => "timeline",
        crate::domain::GallerySourceScope::SinglePost => "single-post",
        crate::domain::GallerySourceScope::Unknown => "unknown",
    };
    let range = if reading {
        Some(super::browser_gallery_timeline::range(request, root_extractor)?)
    } else {
        None
    };
    let (start, end, page_size) = if let Some(range) = &range {
        let window = super::browser_gallery_timeline::window(request, range)?;
        (window.start, window.end, window.page_size)
    } else {
        (1, 2, 10)
    };
    if reading && !backend.supports_bounded_timeline_feed(url, &tools, use_cookies, recognition.delegated)? {
        return Err(
            "This source delegates multiple feeds; bounded timeline reading is unsupported.".into(),
        );
    }
    let mut streamed_delivered = 0;
    let gallery = backend.analyze_browser_window_stream(
        url, &tools, use_cookies, range.as_ref(), start, end, &recognition, |analysis, index| {
            if cancelled.load(Ordering::Acquire) { return Err("Gallery analysis was cancelled.".into()); }
            if reading {
                if index >= page_size as usize { return Ok(()); } // No metadata lookahead in UI.
                let items = analysis.media.iter().filter(|media| media.post_index == Some(index))
                    .map(|media| super::browser_gallery_media::browser_item(media, analysis.posts.get(index), url, index))
                    .collect::<Result<Vec<_>, _>>()?;
                streamed_delivered += items.len();
                return write_response(&mut *writer, &NativeResponse { ok: true, message: "gallery-dl post ready",
                    data: Some(json!({"event":"post", "backend":"g", "items":items,
                        "postIndex":index, "timelineRange":range, "nextStart":start + index as u32 + 1})) });
            }
            if source_scope == "timeline" && index >= 2 { return Ok(()); }
            // Flush only after gallery-dl's post-after marker. A later extractor
            // error must not discard media that are already complete and usable.
            for media in analysis.media.iter().filter(|media| media.post_index == Some(index)) {
                let item = super::browser_gallery_media::browser_analysis_item(
                    media, analysis.posts.get(index), url, source_scope, index + 1,
                )?;
                write_response(&mut *writer, &NativeResponse { ok: true, message: "gallery-dl media ready",
                    data: Some(json!({"event":"item", "backend":"g", "index":streamed_delivered, "item":item})) })?;
                streamed_delivered += 1;
            }
            Ok(())
        },
    )?
    .analysis;
    if cancelled.load(Ordering::Acquire) {
        return Ok(json!({ "event": "stopped", "backend": "g" }));
    }
    // Keep extractor totals separate from the UI's per-post grouping. If a
    // carousel looks incomplete, this distinguishes missing extractor URLs
    // from a browser-side delivery or grouping error without exposing media URLs.
    let extractor_media_count = gallery.media.len();
    let extractor_post_count = gallery.posts.len();
    let extractor_queued_count = gallery.queued_urls.len();
    let extractor_declared_count = gallery
        .posts
        .iter()
        .filter_map(|post| post.source_metadata.get("count").and_then(Value::as_u64))
        .max()
        .unwrap_or(0);
    let delivered = streamed_delivered;
    Ok(json!({
        "event": "complete", "backend": "g", "itemCount": delivered,
        "sourceScope": source_scope, "rootExtractor": gallery.root_extractor,
        "timelineRange": range, "nextStart": start + page_size,
        "hasMore": reading && gallery.posts.len() > page_size as usize,
        "extractorMediaCount": extractor_media_count,
        "extractorPostCount": extractor_post_count,
        "extractorQueuedCount": extractor_queued_count,
        "extractorDeclaredCount": extractor_declared_count,
        "outputDirectory": output_directory.as_str()
    }))
}

fn stream_analysis(
    request: &Value,
    writer: &mut impl Write,
    cancelled: &Arc<AtomicBool>,
    owner: &NativeUseOwner,
) -> Result<Value, String> {
    match request.get("backend").and_then(Value::as_str) {
        Some("g") => return stream_gallery_analysis(request, writer, cancelled),
        None | Some("y") => {} // Older installed extensions retain the yt-dlp route.
        Some(_) => return Err("Unknown analysis backend; expected y or g.".to_owned()),
    }
    // Do not collect single-failure evidence from a playlist with incremental
    // records. Gallery workers do not collect yt-dlp events at all.
    let single = request.get("playlistScope").and_then(Value::as_str) != Some("playlist");
    let mut scope = if single { UseScope::begin_analysis() } else { UseScope::begin() };
    let result = stream_analysis_inner(request, writer, cancelled, &mut scope);
    let active = !cancelled.load(Ordering::Acquire);
    let accepted = active && result.as_ref().is_ok_and(|data| data["event"] != "stopped");
    let failed = result.as_ref().err().is_some_and(|error| {
        request["standardAdd"] != true || !super::yt_dlp_source_analysis::should_retry_analyze_with_cookies(error)
    });
    owner.record(scope.complete_native(accepted, active && single && failed));
    result
}

fn stream_analysis_inner(
    request: &Value,
    writer: &mut impl Write,
    cancelled: &Arc<AtomicBool>,
    scope: &mut UseScope,
) -> Result<Value, String> {
    write_response(
        &mut *writer,
        &NativeResponse {
            ok: true,
            message: "Validating analysis request and tools",
            data: Some(json!({
                "event": "phase", "backend": "y",
                "phase": "validatingHost",
                "protocol": host_protocol_info()
            })),
        },
    )?;

    let url = validated_url(request.get("url").unwrap_or(&Value::Null))?;
    let playlist_scope = browser_playlist_scope(request)?;
    let (config, mut tools) = AppConfig::load_runtime_with_cache()?;
    let standard = request["standardAdd"] == true;
    let resolving_item = request["resolvePlaylistItem"] == true;
    if resolving_item && (!standard || playlist_scope != "current") {
        return Err("Playlist item resolution requires current scope.".into());
    }
    let window = if standard && playlist_scope == "playlist" {
        Some(super::yt_dlp_playlist_analysis::page::PlaylistWindow::from_request(url, request)?)
    } else {
        None
    };
    let item_limit = if let Some(window) = &window {
        Some(window.size())
    } else if standard {
        None
    } else if playlist_scope == "playlist" && request["usePlaylistSettings"] == true {
        config.batch_limit_enabled.then_some(config.batch_limit_count.max(1))
    } else {
        browser_analysis_item_limit(request, playlist_scope)?
    };
    if !standard {
        let allow_anonymous_clients =
            super::browser_native_cookies::shared_source_allows_anonymous_youtube_clients(
                &tools,
                config.use_browser_cookies,
                url,
            )?;
        apply_browser_youtube_format_coverage(
            &mut tools,
            url,
            allow_anonymous_clients,
            playlist_scope != "playlist",
        );
    }
    tools.validate_cookie_setup(config.use_browser_cookies)?;
    let output_directory = configured_output_directory_display(&config);

    write_response(
        &mut *writer,
        &NativeResponse {
            ok: true,
            message: "Analysis started",
            data: Some(json!({
                "event": "started", "backend": "y",
                "phase": "startingYtDlp",
                "itemLimit": item_limit,
                "unknownFilesizeFormatPolicy": config.unknown_filesize_format_policy,
                "outputDirectory": output_directory.as_str(),
                "thumbnailMode": config.thumbnail_mode,
                "subtitleMode": config.subtitle_mode,
                "chapterMode": config.chapter_mode,
                "alwaysShowDownloadRange": config.always_show_download_range,
                "useAria2": config.use_aria2,
                "aria2Available": tools.aria2_is_available()
            })),
        },
    )?;

    let reading = |total| {
        let mut frame = json!({
            "event": "phase", "backend": "y",
            "phase": if playlist_scope == "playlist" { "readingPlaylist" } else { "readingMedia" }
        });
        if let Some(window) = &window {
            window.describe(&mut frame, total);
        }
        NativeResponse {
            ok: true,
            message: "yt-dlp is reading media information",
            data: Some(frame),
        }
    };
    write_response(&mut *writer, &reading(None))?;

    let mut delivered = 0;
    let mut truncated = false;
    let mut next_playlist_start = None;
    let mut playlist_count = None;
    let mut warning = None;
    if let Some(window) = &window {
        let page = tools.discover_playlist_page(
            url, config.use_browser_cookies, window, cancelled,
            |entry| {
                if playlist_count.is_none() && let Some(total) = entry["playlist_count"].as_u64() {
                    playlist_count = usize::try_from(total).ok();
                    write_response(&mut *writer, &reading(playlist_count))?;
                }
                write_response(&mut *writer, &NativeResponse {
                    ok: true,
                    message: "Playlist item ready",
                    data: Some(json!({
                        "event": "item", "backend": "y", "index": delivered,
                        "item": compact_playlist_item(&entry)
                    })),
                })?;
                delivered += 1;
                Ok(())
            },
        );
        if cancelled.load(Ordering::Acquire) {
            return Ok(json!({ "event": "stopped", "backend": "y" }));
        }
        let page = page.map_err(|error| error.message)?;
        truncated = page.truncated;
        next_playlist_start = page.next_playlist_start;
        playlist_count = page.playlist_count;
        warning = page.warning;
    } else if playlist_scope == "playlist" {
        let summary = tools
            .analyze_playlist_url_streaming_detailed(
                url,
                config.use_browser_cookies,
                item_limit,
                cancelled,
                |item| {
                    delivered += 1;
                    write_response(
                        &mut *writer,
                        &NativeResponse {
                            ok: true,
                            message: "Analysis item ready",
                            data: Some(json!({
                                "event": "item", "backend": "y",
                                "index": delivered - 1,
                                "item": compact_item(&item, url)
                            })),
                        },
                    )
                },
            )
            .map_err(|error| error.message)?;
        delivered = summary.item_count;
        truncated = summary.truncated;
        if let Some(warning) = summary.warning {
            // Already delivered complete-format items remain available; this
            // backend's existing failed-only retry can retry the missing part.
            return Err(warning);
        }
    } else {
        let single = ((!standard || request["standardIgnorePlaylistMode"] != true)
            && super::youtube_url_has_video_and_playlist(url))
            .then(|| super::youtube_url_force_single_video(url))
            .flatten();
        let source = single.as_deref().unwrap_or(url);
        let output = if standard && !resolving_item {
            // Classify the canonical single URL exactly as Standard Add does,
            // even if the browser matcher saw the original playlist URL.
            let analysis = super::yt_dlp_source_analysis::analyze_standard_source(
                &tools, source, config.use_browser_cookies, scope, cancelled,
            );
            classify_current_source(analysis)?
        } else {
            // Only this unstreamed, current-source attempt can recover inline.
            // No item frame has been emitted yet; do not replay the request, the
            // playlist worker, the other backend, or any downloaded artifact.
            let analyze = || {
                use super::yt_dlp_source_analysis::{DesktopSourceAnalysis, YtSourceScope, analyze_source_with_scope};
                let analysis = if resolving_item {
                    // The row already has its own URL. Limit redirects to one
                    // child on both the first attempt and any inline retry.
                    tools.analyze_queue_item_detailed(source, config.use_browser_cookies, Some(1))
                        .map(DesktopSourceAnalysis::Single)
                } else {
                    let hint = super::browser_extractor::yt_scope(request, url)?;
                    let source_scope = if single.is_some() { YtSourceScope::Unknown } else { hint };
                    analyze_source_with_scope(&tools, source, config.use_browser_cookies, source_scope)
                };
                classify_current_source(analysis)
            };
            match analyze() {
                Ok(output) => output,
                Err(original_error) => {
                    if cancelled.load(Ordering::Acquire) {
                        return Ok(json!({ "event": "stopped", "backend": "y" }));
                    }
                    if resolving_item && super::yt_dlp_source_analysis::should_retry_analyze_with_cookies(&original_error) {
                        return Err(original_error);
                    }
                    use super::passive_use_events::{take_current_failed_analysis, recover_failed_command, record_failed_analysis};
                    let Some(event) = take_current_failed_analysis() else { return Err(original_error); };
                    let recovery = if tools.managed_download_config.is_none() {
                        recover_failed_command(event.clone(), Arc::clone(cancelled), analyze)
                    } else { None };
                    if cancelled.load(Ordering::Acquire) {
                        return Ok(json!({ "event": "stopped", "backend": "y" }));
                    }
                    match recovery {
                        Some(Ok(output)) => output,
                        Some(Err(retry_error)) => return Err(format!("{original_error}\nAfter updating yt-dlp, analysis retry failed: {retry_error}")),
                        None => {
                            // Preserve a deferred failure for a later accepted use;
                            // the ticket never contains the original command.
                            record_failed_analysis(event);
                            return Err(original_error);
                        }
                    }
                }
            }
        };
        if cancelled.load(Ordering::Acquire) {
            return Ok(json!({ "event": "stopped", "backend": "y" }));
        }
        let Some(output) = output else {
            // Absence is a successful empty enumeration, not an extractor
            // failure. The unified transaction derives notFound from count=0.
            return Ok(json!({ "event": "complete", "backend": "y", "sourceScope": "single",
                "itemCount": 0, "reason": "noMedia", "itemLimit": item_limit }));
        };
        let needs_playlist = || json!({
            "event": "complete", "backend": "y", "sourceScope": "playlist",
            "playlistRequired": true, "itemCount": 0, "itemLimit": item_limit
        });
        let output = match output {
            super::yt_dlp_source_analysis::DesktopSourceAnalysis::Single(output) => output,
            super::yt_dlp_source_analysis::DesktopSourceAnalysis::Playlist => return Ok(needs_playlist()),
        };
        if request["action"] == "resolveMusic" {
            return browser_native_music::resolve(&output.json);
        }
        let values = if let Some(entries) = output.json["entries"].as_array() {
            if standard {
                if resolving_item && entries.len() != 1 {
                    return Err("Expected one playlist item.".into());
                }
                let Some(playable) = super::yt_dlp_source_analysis::analyzed_playlist_entries(&output.json)
                    else { return Ok(needs_playlist()); };
                playable.into_iter().map(|(_, entry)| entry).collect::<Vec<_>>()
            } else {
                let items = entries.iter().filter(|entry| !entry.is_null())
                    .take(item_limit.unwrap_or(DEFAULT_MULTI_ITEMS)).collect::<Vec<_>>();
                if items.is_empty() { vec![&output.json] } else { items }
            }
        } else {
            vec![&output.json]
        };
        for item in values {
            if cancelled.load(Ordering::Acquire) {
                return Ok(json!({ "event": "stopped", "backend": "y" }));
            }
            write_response(
                &mut *writer,
                &NativeResponse {
                    ok: true,
                    message: "Analysis item ready",
                    data: Some(json!({
                        "event": "item", "backend": "y",
                        "index": delivered,
                        "item": compact_item(item, if standard { source } else { url })
                    })),
                },
            )?;
            delivered += 1;
        }
    }

    let mut complete = json!({
        "event": "complete", "backend": "y",
        "itemCount": delivered,
        "itemLimit": item_limit,
        "truncated": truncated,
        "nextPlaylistStart": next_playlist_start,
        "playlistCount": playlist_count,
        "warning": warning,
        "unknownFilesizeFormatPolicy": config.unknown_filesize_format_policy,
        "outputDirectory": output_directory.as_str(),
        "thumbnailMode": config.thumbnail_mode,
        "subtitleMode": config.subtitle_mode,
        "chapterMode": config.chapter_mode,
        "alwaysShowDownloadRange": config.always_show_download_range,
        "useAria2": config.use_aria2,
        "aria2Available": tools.aria2_is_available()
    });
    if let Some(window) = window {
        window.describe(&mut complete, playlist_count);
    }
    Ok(complete)
}

fn classify_current_source(
    output: Result<super::yt_dlp_source_analysis::DesktopSourceAnalysis, super::AnalyzeError>,
) -> Result<Option<super::yt_dlp_source_analysis::DesktopSourceAnalysis>, String> {
    output.map(Some).or_else(|error| {
        if browser_native_analysis_unified::explicit_yt_no_media(&error.message) {
            super::operation_diagnostics::record("analysis.no-media", json!({"backend": "y", "reason": "noVideo"}));
            Ok(None)
        } else {
            Err(error.message)
        }
    })
}

fn stream_combined_analysis(
    request: &Value,
    writer: &mut impl Write,
    cancelled: &Arc<AtomicBool>,
    owner: &NativeUseOwner,
) -> Result<Value, String> {
    let backends = request
        .get("backends")
        .and_then(Value::as_array)
        .ok_or_else(|| "The combined analysis requires a backend list.".to_owned())?;
    if backends.is_empty()
        || backends.len() > 2
        || backends
            .iter()
            .any(|backend| !matches!(backend.as_str(), Some("y" | "g")))
        || (backends.len() == 2 && backends[0] == backends[1])
    {
        return Err("Invalid combined analysis backends.".to_owned());
    }
    // Validate the unchanged page URL before starting either extractor.
    validated_url(request.get("url").unwrap_or(&Value::Null))?;
    for backend in backends {
        let name = backend.as_str().unwrap_or_default();
        if cancelled.load(Ordering::Acquire) {
            write_response(
                &mut *writer,
                &NativeResponse {
                    ok: true,
                    message: "Analysis stopped",
                    data: Some(json!({ "event": "stopped", "backend": name })),
                },
            )?;
            continue;
        }
        let mut per_backend = request.clone();
        per_backend["backend"] = json!(name);
        match stream_analysis(&per_backend, &mut *writer, cancelled, owner) {
            Ok(mut final_event) => {
                final_event["backend"] = json!(name);
                write_response(
                    &mut *writer,
                    &NativeResponse {
                        ok: true,
                        message: "Analysis backend complete",
                        data: Some(final_event),
                    },
                )?;
            }
            Err(error) => {
                // An extractor failure is a result for this backend, not a
                // connection-level failure: continue with the next backend.
                write_response(
                    &mut *writer,
                    &NativeResponse {
                        ok: true,
                        message: "Analysis backend failed",
                        data: Some(json!({ "event": "failed", "backend": name, "message": error })),
                    },
                )?;
            }
        }
    }
    Ok(json!({ "event": "allComplete" }))
}

fn sanitized_file_name(value: &str) -> String {
    value
        .chars()
        .map(|ch| {
            if ch.is_control() || matches!(ch, '<' | '>' | ':' | '"' | '/' | '\\' | '|' | '?' | '*')
            {
                '_'
            } else {
                ch
            }
        })
        .collect::<String>()
        .trim()
        .trim_start_matches(['.', ' '])
        .trim_end_matches(['.', ' '])
        .to_owned()
}

fn browser_download_file_name(request: &Value, output_format: Option<&str>) -> String {
    let requested = string_field(request, "fileName");
    let source = if requested.trim().is_empty() {
        string_field(request, "title")
    } else {
        requested
    };
    let mut sanitized = sanitized_file_name(&source)
        .chars()
        .take(200)
        .collect::<String>()
        .trim_end_matches(['.', ' '])
        .to_owned();
    if let Some(output_format) = output_format {
        let path = Path::new(&sanitized);
        let has_output_extension = path
            .extension()
            .and_then(|extension| extension.to_str())
            .is_some_and(|extension| extension.eq_ignore_ascii_case(output_format));
        if has_output_extension {
            sanitized = path
                .file_stem()
                .and_then(|stem| stem.to_str())
                .unwrap_or_default()
                .trim_end_matches(['.', ' '])
                .to_owned();
        }
    }
    if sanitized.is_empty() {
        "download".to_owned()
    } else {
        sanitized
    }
}

/// A direct whole-playlist request has one tool process, unlike the normal
/// extension batch of individual requests. yt-dlp increments video_autonumber
/// once per video, not per format or section; use it only as a local family ID.
fn browser_workspace_output_template(id: &str, whole_playlist: bool, section_count: usize) -> String {
    let stem = if whole_playlist { format!("{id} - %(video_autonumber)05d") } else { id.to_owned() };
    let stem = super::tools::output_base_name_with_section_number(&stem, section_count);
    format!("{stem}.%(ext)s")
}

fn browser_workspace_artifact_name(
    source: &Path, id: &str, destination_stem: &str, whole_playlist: bool,
) -> Result<std::ffi::OsString, String> {
    let name = source.file_name().and_then(|name| name.to_str())
        .ok_or("Invalid browser workspace artifact name.")?;
    let suffix = name.strip_prefix(id)
        .filter(|suffix| suffix.starts_with('.') || suffix.starts_with(" - "))
        .ok_or("Artifact is outside the browser media family.")?;
    if whole_playlist {
        let numbered = suffix.strip_prefix(" - ")
            .ok_or("Playlist artifact has no actual video number.")?;
        let digits = numbered.bytes().take_while(|b| b.is_ascii_digit()).count();
        let (entry, tail) = numbered.split_at(digits);
        if digits < 5 || !entry.bytes().any(|b| b != b'0')
            || !(tail.starts_with('.') || tail.starts_with(" - ")) {
            return Err("Invalid playlist artifact family number.".to_owned());
        }
    }
    // The browser name already excludes the explicitly requested container
    // suffix. Preserve the actual entry/section/sidecar suffix verbatim.
    Ok(format!("{destination_stem}{suffix}").into())
}

fn forward_process_lines(
    stream: impl Read,
    is_stderr: bool,
    tx: std::sync::mpsc::Sender<(bool, String)>,
) -> Result<(), String> {
    let mut reader = BufReader::new(stream);
    let mut bytes = Vec::new();
    let mut chunk = [0_u8; 4096];
    let send = |bytes: &[u8]| {
        tx.send((is_stderr, String::from_utf8_lossy(bytes).into_owned()))
            .map_err(|_| "Download event receiver disconnected.".to_owned())
    };
    loop {
        let size = match reader.read(&mut chunk) {
            Ok(0) => break,
            Ok(size) => size,
            Err(error) if error.kind() == std::io::ErrorKind::Interrupted => continue,
            Err(error) => return Err(format!("Could not read yt-dlp output: {error}")),
        };
        for &byte in &chunk[..size] {
            if matches!(byte, b'\r' | b'\n') {
                if !bytes.is_empty() {
                    send(&bytes)?;
                    bytes.clear();
                }
            } else {
                bytes.push(byte);
            }
        }
    }
    if !bytes.is_empty() { send(&bytes)?; }
    Ok(())
}
fn browser_transfer_progress_event(
    slot: super::download_transfer_progress::DownloadProgressSlot,
    percent: f32,
    detail: Option<super::download_transfer_progress::DownloadProgressDetail>,
) -> Option<Value> {
    use super::download_transfer_progress::DownloadProgressSlot;
    if !percent.is_finite() { return None; }
    let stream = match slot {
        DownloadProgressSlot::Video => "video",
        DownloadProgressSlot::Audio => "audio",
        DownloadProgressSlot::Both => "both",
        DownloadProgressSlot::Subtitle => "subtitle",
    };
    let percent = percent.clamp(0.0, 100.0);
    let detail = detail.unwrap_or_default();
    Some(json!({
        "event": "progress", "percent": percent.min(99.0),
        "stream": stream, "streamPercent": percent,
        "downloaded": detail.downloaded.unwrap_or_default(),
        "total": detail.total.unwrap_or_default(),
        "speed": detail.speed.unwrap_or_default(),
        "eta": detail.eta.or(detail.eta_display).unwrap_or_default(),
        "connections": detail.connections.unwrap_or_default(),
    }))
}

// Analysis and tool detection need no writable destination. Report the
// configured path without creating it or forcing the user to reselect it.
pub(super) fn configured_output_directory_display(config: &AppConfig) -> String {
    resolve_output_dir(&config.download_dir)
        .map(|path| path.display().to_string())
        .unwrap_or_else(|_| config.download_dir.clone())
}

fn configured_download_directory(config: &AppConfig) -> Result<PathBuf, String> {
    DownloadDestination::Configured.resolve(config)
}

#[derive(Clone, Copy)]
pub(super) enum DownloadDestination {
    Configured,
    Desktop,
}

impl DownloadDestination {
    pub(super) fn resolve(self, config: &AppConfig) -> Result<PathBuf, String> {
        let path = match self {
            Self::Configured => resolve_output_dir(&config.download_dir)?,
            Self::Desktop => super::tools::resolve_windows_special_dir("Desktop")
                .ok_or("Windows Desktop folder unavailable")?,
        };
        validate_download_directory(path)
    }
}

fn validate_download_directory(directory: PathBuf) -> Result<PathBuf, String> {
    let path = directory
        .components()
        .collect::<PathBuf>();
    if !path.is_absolute() || !path.is_dir() {
        return Err(
            "The v2 download folder does not exist. Choose another folder in Options or the extension."
                .to_owned(),
        );
    }
    Ok(path)
}

fn validated_subtitle_language(request: &Value) -> Result<Option<String>, String> {
    let language = string_field(request, "subtitleLanguage");
    if language.is_empty() {
        return Ok(None);
    }
    if language.len() > 128 || language.chars().any(char::is_control) {
        return Err("The subtitle language is invalid.".to_owned());
    }
    Ok(Some(language))
}

fn validated_browser_download_section_args(request: &Value) -> Result<Vec<String>, String> {
    const MAX_RANGE_MILLIS: u64 = 366 * 24 * 60 * 60 * 1_000;
    fn range_argument(start_millis: u64, end_millis: u64) -> Result<String, String> {
        if end_millis > MAX_RANGE_MILLIS {
            return Err("The download range exceeds the supported duration.".to_owned());
        }
        DownloadTimeRange::new(start_millis, end_millis)
            .map(|range| range.yt_dlp_argument())
            .ok_or_else(|| {
                "The download range end time must be later than its start time.".to_owned()
            })
    }

    let time_range = request
        .get("downloadTimeRange")
        .filter(|range| !range.is_null());
    let chapter_ranges = request
        .get("downloadChapterRanges")
        .and_then(Value::as_array)
        .filter(|ranges| !ranges.is_empty());
    if time_range.is_some() && chapter_ranges.is_some() {
        return Err("A custom time range and chapter ranges cannot be used together.".to_owned());
    }
    if let Some(range) = time_range {
        let start_seconds = range
            .get("startSeconds")
            .and_then(Value::as_u64)
            .ok_or_else(|| "The download range start time is invalid.".to_owned())?;
        let end_seconds = range
            .get("endSeconds")
            .and_then(Value::as_u64)
            .ok_or_else(|| "The download range end time is invalid.".to_owned())?;
        return Ok(vec![range_argument(
            start_seconds.saturating_mul(1_000),
            end_seconds.saturating_mul(1_000),
        )?]);
    }
    let Some(chapter_ranges) = chapter_ranges else {
        return Ok(Vec::new());
    };
    if chapter_ranges.len() > MAX_CHAPTERS_PER_ITEM {
        return Err("Too many download ranges were selected.".to_owned());
    }
    let mut result = Vec::with_capacity(chapter_ranges.len());
    let mut previous_start = 0;
    for range in chapter_ranges {
        let start_millis = range
            .get("startMillis")
            .and_then(Value::as_u64)
            .ok_or_else(|| "A chapter range start time is invalid.".to_owned())?;
        let end_millis = range
            .get("endMillis")
            .and_then(Value::as_u64)
            .ok_or_else(|| "A chapter range end time is invalid.".to_owned())?;
        // Desktop permits overlapping custom ranges as separate outputs.
        // The existing chapter-range wire field now carries all resolved sections.
        if !result.is_empty() && start_millis < previous_start {
            return Err("Download ranges must be ordered by start time.".to_owned());
        }
        let argument = range_argument(start_millis, end_millis)?;
        if !result.contains(&argument) { result.push(argument); }
        previous_start = start_millis;
    }
    Ok(result)
}

fn browser_output_format(
    request: &Value,
    target_kind: DownloadTargetKind,
) -> Result<Option<String>, String> {
    let format = string_field(request, "outputFormat")
        .trim()
        .trim_start_matches('.')
        .to_ascii_lowercase();
    if format.is_empty() {
        return Ok(None);
    }
    let allowed = match target_kind {
        DownloadTargetKind::Normal => matches!(format.as_str(), "mkv" | "mp4" | "webm"),
        DownloadTargetKind::Audio => matches!(
            format.as_str(),
            "mp3" | "m4a" | "flac" | "opus" | "aac" | "vorbis" | "alac"
        ),
        _ => false,
    };
    if allowed {
        Ok(Some(format))
    } else {
        Err("The browser output format is invalid for this item.".to_owned())
    }
}

fn apply_browser_post_process_choices(
    command: &mut std::process::Command,
    subtitle_language: Option<&str>,
    subtitle_automatic: bool,
    subtitle_mode: PostProcessMode,
    chapter_mode: PostProcessMode,
    chapter_mode_is_explicit: bool,
) {
    command
        .arg("--no-write-subs")
        .arg("--no-write-auto-subs")
        .arg("--no-embed-subs");
    if let Some(language) = subtitle_language.filter(|_| subtitle_mode.writes()) {
        command.arg("--sub-langs").arg(language);
        if subtitle_automatic {
            command.arg("--write-auto-subs");
        } else if !subtitle_mode.embeds() {
            command.arg("--write-subs");
        }
        if subtitle_mode.embeds() {
            command.arg("--embed-subs");
        } else {
            command.arg("--convert-subs").arg("srt");
        }
    }

    if chapter_mode_is_explicit || chapter_mode.writes() {
        super::yt_dlp_chapters::apply_chapter_choices(
            command,
            chapter_mode.writes(),
            chapter_mode.embeds(),
        );
    }
}

fn browser_subtitle_mode(
    request: &Value,
    has_subtitle_language: bool,
) -> Result<PostProcessMode, String> {
    let mode = match request.get("subtitleMode") {
        None | Some(Value::Null) => {
            if has_subtitle_language {
                PostProcessMode::Download
            } else {
                PostProcessMode::Off
            }
        }
        Some(Value::String(value)) => match value.as_str() {
            "off" => PostProcessMode::Off,
            "download" => PostProcessMode::Download,
            "embed" => PostProcessMode::Embed,
            _ => return Err("The browser subtitle mode is invalid.".to_owned()),
        },
        _ => return Err("The browser subtitle mode is invalid.".to_owned()),
    };
    if mode.writes() && !has_subtitle_language {
        return Err("Select a subtitle track before enabling subtitle handling.".to_owned());
    }
    Ok(mode)
}

fn browser_chapter_mode(request: &Value) -> Result<PostProcessMode, String> {
    match request.get("chapterMode") {
        None | Some(Value::Null) => Ok(
            if request
                .get("splitChapters")
                .and_then(Value::as_bool)
                .unwrap_or(false)
            {
                PostProcessMode::Download
            } else {
                PostProcessMode::Off
            },
        ),
        Some(Value::String(value)) => match value.as_str() {
            "off" => Ok(PostProcessMode::Off),
            "download" => Ok(PostProcessMode::Download),
            "embed" => Ok(PostProcessMode::Embed),
            _ => Err("The browser chapter mode is invalid.".to_owned()),
        },
        _ => Err("The browser chapter mode is invalid.".to_owned()),
    }
}

fn browser_thumbnail_mode(
    request: &Value,
    fallback: PostProcessMode,
) -> Result<PostProcessMode, String> {
    match request.get("thumbnailMode") {
        None | Some(Value::Null) => Ok(fallback),
        Some(Value::String(value)) => match value.as_str() {
            "off" => Ok(PostProcessMode::Off),
            "download" => Ok(PostProcessMode::Download),
            "embed" => Ok(PostProcessMode::Embed),
            _ => Err("The browser thumbnail mode is invalid.".to_owned()),
        },
        _ => Err("The browser thumbnail mode is invalid.".to_owned()),
    }
}

fn browser_use_aria2(request: &Value, fallback: bool) -> Result<(bool, bool), String> {
    match request.get("useAria2") {
        None | Some(Value::Null) => Ok((fallback, false)),
        Some(Value::Bool(value)) => Ok((*value, true)),
        _ => Err("The browser Aria2 choice is invalid.".to_owned()),
    }
}

fn apply_browser_thumbnail_mode(command: &mut std::process::Command, mode: PostProcessMode) {
    command
        .arg("--no-write-thumbnail")
        .arg("--no-embed-thumbnail");
    match mode {
        PostProcessMode::Off => {}
        PostProcessMode::Download => {
            command
                .arg("--write-thumbnail")
                .arg("--convert-thumbnails")
                .arg("jpg");
        }
        PostProcessMode::Embed => {
            command
                .arg("--embed-thumbnail")
                .arg("--convert-thumbnails")
                .arg("jpg");
        }
    }
}

fn apply_browser_audio_extraction(
    command: &mut std::process::Command,
    audio_extension: &str,
) -> Result<(), String> {
    let extension = audio_extension.trim();
    if extension.len() > 16 || extension.chars().any(|ch| !ch.is_ascii_alphanumeric()) {
        return Err("The audio output format is invalid.".to_owned());
    }
    command.arg("--extract-audio");
    if !extension.is_empty() {
        command.arg("--audio-format").arg(extension);
    }
    Ok(())
}

fn browser_playlist_scope(request: &Value) -> Result<&'static str, String> {
    match request
        .get("playlistScope")
        .and_then(Value::as_str)
        .unwrap_or("current")
    {
        "current" => Ok("current"),
        "playlist" => Ok("playlist"),
        _ => Err("The playlist scope is invalid.".to_owned()),
    }
}

fn apply_browser_playlist_scope(
    command: &mut std::process::Command,
    request: &Value,
) -> Result<(), String> {
    command.arg(match browser_playlist_scope(request)? {
        "current" => "--no-playlist",
        "playlist" => "--yes-playlist",
        _ => unreachable!("validated browser playlist scope"),
    });
    Ok(())
}

fn browser_format_selector(request: &Value) -> Result<String, String> {
    let video_id = string_field(request, "videoFormatId");
    let audio_id = string_field(request, "audioFormatId");
    let video_muxed = request
        .get("videoIsMuxed")
        .and_then(Value::as_bool)
        .unwrap_or(false);
    let content_kind = request
        .get("contentKind")
        .and_then(Value::as_str)
        .unwrap_or("video");
    if !matches!(content_kind, "video" | "audio") {
        return Err("The download content kind is invalid.".to_owned());
    }
    let use_recommended = request
        .get("useRecommendedFormat")
        .and_then(Value::as_bool)
        .unwrap_or(false);
    match (
        use_recommended,
        content_kind,
        video_id.is_empty(),
        audio_id.is_empty(),
        video_muxed,
    ) {
        (true, "video", _, _, _) => Ok("bestvideo*+bestaudio/best".to_owned()),
        (true, "audio", _, _, _) => Ok("bestaudio/best[acodec!=none]".to_owned()),
        (_, "audio", _, false, _) => Ok(audio_id),
        (_, "video", false, _, true) => Ok(video_id),
        (_, "video", false, false, false) => Ok(format!("{video_id}+{audio_id}")),
        (_, "video", false, true, false) => Ok(video_id),
        _ => Err("Select a format before downloading.".to_owned()),
    }
}

/// A popup item is one gallery post, not one CDN image. Use gallery-dl's
/// normal post download command so V2's configured directory, site cookies,
/// archive and metadata handling apply exactly as in the desktop GUI.
pub(super) fn stream_gallery_post_download(
    request: &Value,
    writer: &mut impl Write,
    cancelled: &AtomicBool,
    destination: DownloadDestination,
) -> Result<Value, String> {
    use super::gallery_dl::GalleryDlBackend;
    let url = validated_url(request.get("url").unwrap_or(&Value::Null))?;
    let recognition = super::browser_extractor::gallery_hint(request, url)?;
    let (config, tools) = AppConfig::load_runtime_with_cache()?;
    let destination = destination.resolve(&config)?;
    let archive_mode = request
        .get("archiveMode")
        .and_then(Value::as_str)
        .unwrap_or("files");
    if archive_mode != "files" && archive_mode != "zip" {
        return Err("The gallery download archive mode is invalid.".to_owned());
    }
    let staging = if archive_mode == "zip" {
        Some(browser_gallery_zip::GalleryZipWorkspace::new(&tools.effective_cache_root(), &destination)?)
    } else { None };
    let files_staging = if archive_mode == "files" {
        Some(super::gallery_workspace::GalleryFilesWorkspace::new(&tools.effective_cache_root(), &destination)?)
    } else { None };
    let download_destination = staging.as_ref().map(|workspace| workspace.path())
        .or_else(|| files_staging.as_ref().map(|workspace| workspace.path()))
        .ok_or("Missing gallery workspace.")?;
    let use_cookies = config.use_browser_cookies;
    let gallery = GalleryDlBackend::from_tool_paths(&tools);
    let mut prepared =
        gallery.prepare_item_download(url, download_destination, &tools, use_cookies)?;
    let is_timeline =
        crate::domain::gallery_source_scope(&recognition.name) == crate::domain::GallerySourceScope::Timeline;
    if is_timeline || request.get("timelineRange").is_some() {
        let root = if recognition.approximate { "" } else { recognition.name.as_str() };
        let range = super::browser_gallery_timeline::range(request, root)?;
        if !gallery.supports_bounded_timeline_feed(url, &tools, use_cookies, recognition.delegated)? {
            return Err(
                "This source delegates multiple feeds; bounded timeline download is unsupported."
                    .into(),
            );
        }
        super::gallery_dl::apply_timeline_download_range(&mut prepared, &range)?;
    }
    if cancelled.load(Ordering::Acquire) {
        return Ok(json!({ "event": "stopped" }));
    }
    write_response(
        &mut *writer,
        &NativeResponse {
            ok: true,
            message: "gallery-dl download started",
            data: Some(json!({
                "event": "started", "backend": "g", "protocol": host_protocol_info()
            })),
        },
    )?;
    // Wait for the actual process and completed/skipped image XMP work before
    // announcing completion or publishing a ZIP. Cancellation remains host-owned.
    let (reported, posts) = browser_native_gallery_download::stream_gallery_download(
        prepared, cancelled, download_destination, writer,
    )?;
    if cancelled.load(Ordering::Acquire) {
        return Ok(json!({ "event": "stopped" }));
    }
    if let Some(staging) = staging.as_ref() {
        write_response(
            &mut *writer,
            &NativeResponse {
                ok: true,
                message: "gallery-dl download finished; packing ZIP",
                data: Some(json!({"event": "progress", "backend": "g", "percent": 95})),
            },
        )?;
        let archive = match browser_gallery_zip::pack_gallery_directory(
            staging,
            &reported,
            &string_field(request, "title"),
            cancelled,
        ) {
            Ok(path) => path,
            Err(error) if error == DELIVERY_CANCELLED => return Ok(json!({ "event": "stopped" })),
            Err(error) => return Err(error),
        };
        // A committed ZIP remains completed even if cancellation arrives
        // before the Native Host sends the terminal message.
        return Ok(json!({
            "event": "complete", "backend": "g",
            "outputPath": archive.to_string_lossy(),
            "galleryFolder": archive.parent().map(|path| path.to_string_lossy().into_owned()),
            "galleryMediaCount": reported.len(),
            "galleryPostCount": posts,
        }));
    }
    let mut common_folder: Option<PathBuf> = None;
    let mut media_count = 0usize;
    let output = match files_staging.as_ref().ok_or("Missing gallery files workspace.")?
        .deliver(&reported, cancelled, |source, target| {
            if !reported.iter().any(|path| path == source) { return; }
            media_count += 1;
            if let Some(parent) = target.parent() {
                if let Some(folder) = common_folder.as_mut() {
                    while !parent.starts_with(&*folder) {
                        let Some(ancestor) = folder.parent() else { break; };
                        *folder = ancestor.to_path_buf();
                    }
                } else {
                    common_folder = Some(parent.to_path_buf());
                }
            }
        }) {
        Ok(path) => path,
        Err(error) if error == DELIVERY_CANCELLED => return Ok(json!({ "event": "stopped" })),
        Err(error) => return Err(error),
    };
    Ok(json!({ "event": "complete", "backend": "g", "outputPath": output,
        "galleryFolder": common_folder.map(|path| path.to_string_lossy().into_owned()),
        "galleryMediaCount": media_count, "galleryPostCount": posts }))
}

// yt-dlp normally reports only FFmpeg's last error line. Section attempts
// enable verbose capture so a failure can include a bounded, non-secret hint.
// Never publish the debug command, signed media URLs, or raw FFmpeg dump.
fn section_ffmpeg_failure_hint(line: &str) -> Option<&'static str> {
    if line.contains("Only VP8 or VP9 or AV1 video")
        || line.contains("codec not currently supported in container")
        || line.contains("not supported in the official specification")
    {
        Some("FFmpeg: incompatible codec and output container")
    } else if line.contains("Non-monotonous DTS") || line.contains("non monotonically increasing dts")
        || line.contains("Timestamps are unset in a packet")
    {
        Some("FFmpeg: invalid or missing packet timestamps")
    } else if line.contains("Invalid data found when processing input") {
        Some("FFmpeg: invalid input media data")
    } else if line.contains("No space left on device") {
        Some("FFmpeg: insufficient disk space")
    } else { None }
}

fn stream_download(
    request: &Value,
    writer: &mut impl Write,
    cancelled: &Arc<AtomicBool>,
) -> Result<Value, String> {
    if request.get("backend").and_then(Value::as_str) == Some("g") {
        return stream_gallery_post_download(request, writer, cancelled, DownloadDestination::Configured);
    }
    media_download(request, writer, cancelled, false, DownloadDestination::Configured, true)
}

pub(super) fn stream_media_download(
    request: &Value,
    writer: &mut impl Write,
    cancelled: &Arc<AtomicBool>,
    mcp_audio: bool,
    destination: DownloadDestination,
) -> Result<Value, String> {
    media_download(request, writer, cancelled, mcp_audio, destination, false)
}

fn media_download(
    request: &Value, writer: &mut impl Write, cancelled: &Arc<AtomicBool>,
    mcp_audio: bool, destination: DownloadDestination, browser: bool,
) -> Result<Value, String> {
    let url = validated_url(request.get("url").unwrap_or(&Value::Null))?;
    let (config, mut tools) = AppConfig::load_runtime_with_cache()?;
    let output_dir = destination.resolve(&config)?;
    let allow_anonymous_clients =
        super::browser_native_cookies::shared_source_allows_anonymous_youtube_clients(
            &tools, config.use_browser_cookies, url,
        )?;
    apply_browser_youtube_format_coverage(&mut tools, url, allow_anonymous_clients, true);
    tools.validate_cookie_setup(config.use_browser_cookies)?;
    tools.snapshot_managed_download_config()?;
    let context = MediaContext { config, tools, output_dir, mcp_audio };
    media_attempt(request, writer, cancelled, &context, browser)
}

struct MediaContext {
    config: AppConfig,
    tools: ToolPaths,
    output_dir: PathBuf,
    mcp_audio: bool,
}

fn media_attempt(
    request: &Value, writer: &mut impl Write, cancelled: &Arc<AtomicBool>,
    context: &MediaContext, allow_recovery: bool,
) -> Result<Value, String> {
    if cancelled.load(Ordering::Acquire) { return Ok(json!({ "event": "stopped" })); }
    let MediaContext { config, tools, output_dir, .. } = context;
    let mcp_audio = context.mcp_audio;
    let url = validated_url(request.get("url").unwrap_or(&Value::Null))?.to_owned();
    let video_id = string_field(request, "videoFormatId");
    let audio_id = string_field(request, "audioFormatId");
    let video_muxed = request
        .get("videoIsMuxed")
        .and_then(Value::as_bool)
        .unwrap_or(false);
    let content_kind = request
        .get("contentKind")
        .and_then(Value::as_str)
        .unwrap_or("video");
    let format_selector = browser_format_selector(request)?;
    let download_section_args = validated_browser_download_section_args(request)?;
    let conversion = (config.post_download_conversion_enabled
        && config.transcode_intent.requires_output_conversion()).then_some(&config.transcode_intent);
    if !download_section_args.is_empty() && tools.effective_config_owns_download_sections() {
        return Err(
            "The active yt-dlp config already controls download sections. Remove that option before selecting a browser time range."
                .to_owned(),
        );
    }
    let target_kind = if content_kind == "audio" {
        DownloadTargetKind::Audio
    } else {
        DownloadTargetKind::Normal
    };
    // The MCP audio schema additionally exposes PCM WAV and original audio.
    // Never infer this permission from a field in a browser request.
    let output_format = if mcp_audio && target_kind == DownloadTargetKind::Audio
        && request["outputFormat"] == "wav" {
        Some("wav".to_owned())
    } else {
        browser_output_format(request, target_kind)?
    };
    let thumbnail_mode_is_explicit =
        !matches!(request.get("thumbnailMode"), None | Some(Value::Null));
    let thumbnail_mode = browser_thumbnail_mode(request, config.thumbnail_mode)?;
    let (use_aria2, use_aria2_is_explicit) = browser_use_aria2(request, config.use_aria2)?;
    if use_aria2_is_explicit && use_aria2 && !tools.aria2_is_available()
        && (download_section_args.is_empty() || tools.has_explicit_config()) {
        return Err(
            "Aria2 is enabled for this browser item, but aria2c is not installed.".to_owned(),
        );
    }
    if thumbnail_mode_is_explicit
        && output_format.as_deref() == Some("webm")
        && thumbnail_mode == PostProcessMode::Embed
    {
        return Err(
            "WebM does not support embedded thumbnails. Select MKV or download the thumbnail separately."
                .to_owned(),
        );
    }
    let file_name = browser_download_file_name(request, output_format.as_deref());
    let subtitle_language = if target_kind == DownloadTargetKind::Audio {
        None
    } else {
        validated_subtitle_language(request)?
    };
    let subtitle_automatic = request
        .get("subtitleAutomatic")
        .and_then(Value::as_bool)
        .unwrap_or(false);
    let subtitle_mode = browser_subtitle_mode(request, subtitle_language.is_some())?;
    let chapter_mode_is_explicit = !matches!(request.get("chapterMode"), None | Some(Value::Null));
    let chapter_mode = browser_chapter_mode(request)?;
    // Browser output uses a dynamic suffix. Set the container at merge time
    // for both full downloads and ranges, including recommended A/V pairs.
    let video_container = (target_kind == DownloadTargetKind::Normal)
        .then_some(output_format.as_deref()).flatten();
    let explicit_pair = !video_muxed && !video_id.is_empty() && !audio_id.is_empty()
        && format_selector == format!("{video_id}+{audio_id}");
    let whole_playlist = browser_playlist_scope(request)? == "playlist";
    let download = DownloadRequest {
        target_kind,
        url,
        // A flat entry may redirect to another collection. --no-playlist
        // alone only protects URLs that also identify an individual video.
        playlist_index: (!whole_playlist && request["useRecommendedFormat"] == true).then_some(1),
        format_selector,
        video_selector: video_id,
        audio_selector: audio_id,
        is_muxed_video: video_muxed,
        video_ext: string_field(request, "videoExt"),
        audio_ext: if target_kind == DownloadTargetKind::Audio {
            output_format
                .clone()
                .unwrap_or_else(|| string_field(request, "audioExt"))
        } else {
            string_field(request, "audioExt")
        },
        merge_output_container: video_container.map(str::to_owned),
        output_extension_override: video_container.map(str::to_owned),
        upload_date: String::new(),
        subtitle_lang: subtitle_language.clone(),
        subtitle_ext: "srt".to_owned(),
        subtitle_source_ext: String::new(),
        subtitle_url: None,
        write_auto_subs: subtitle_automatic,
        subtitle_is_auto_translated: subtitle_automatic && request["subtitleAutoTranslated"].as_bool().unwrap_or(false),
        write_subtitles: subtitle_mode.writes(),
        embed_subtitles: subtitle_mode.embeds(),
        // The browser override below owns chapter arguments, avoiding duplicate print events.
        write_chapters: false,
        embed_chapters: false,
        write_thumbnail: thumbnail_mode.writes(),
        embed_thumbnail: thumbnail_mode.embeds(),
        use_cookies: config.use_browser_cookies,
        use_aria2: use_aria2 && !use_aria2_is_explicit,
        emit_json: false,
        output_path: None,
        output_dir: output_dir.to_string_lossy().into_owned(),
        file_name,
        download_section_args,
    };
    let managed_item_sections = tools.uses_managed_item_sections(&download);
    let precise_item_sections = tools.uses_precise_item_sections(&download);
    // All admitted downloads use the shared delivery path. Whole playlists
    // retain the per-video workspace stem for repeated titles and IDs.
    let workspace = DownloadWorkspace::create_media(&tools.effective_cache_root(), &output_dir)?;
    let mut prepared = tools.prepare_media_workspace_download(&download, &workspace, false)?;
    // Browser format choices still take precedence over config defaults.
    prepared.command.arg("--format").arg(&download.format_selector);
    // A muxed stream or recommended single-stream fallback skips the merger.
    // Remux only when needed (yt-dlp skips an already matching container).
    if let Some(container) = video_container.filter(|_| !explicit_pair) {
        prepared.command.arg("--remux-video").arg(container);
    }
    // Do not expand a user name as a yt-dlp template. The browser name
    // has already been sanitized; apply it only at final publication.
    prepared.command.arg("--output").arg(browser_workspace_output_template(
        workspace.id(), whole_playlist, download.download_section_args.len(),
    )).arg("--no-overwrites");
    if whole_playlist {
        // Browser choices describe per-video artifacts, not playlist metafiles.
        prepared.command.arg("--no-write-playlist-metafiles");
    }
    if target_kind == DownloadTargetKind::Audio {
        apply_browser_audio_extraction(&mut prepared.command, &download.audio_ext)?;
    }
    apply_browser_post_process_choices(
        &mut prepared.command,
        subtitle_language.as_deref(),
        subtitle_automatic,
        subtitle_mode,
        chapter_mode,
        chapter_mode_is_explicit,
    );
    if tools.has_explicit_config() && subtitle_mode.writes() && download.subtitle_is_auto_translated {
        prepared.command.arg("--sleep-subtitles").arg("1");
    }
    if thumbnail_mode_is_explicit {
        apply_browser_thumbnail_mode(&mut prepared.command, thumbnail_mode);
    }
    if use_aria2_is_explicit && !managed_item_sections {
        if use_aria2 {
            if !tools.append_aria2_downloader_args(&mut prepared.command) {
                return Err("Aria2 became unavailable before the download started.".to_owned());
            }
        } else {
            prepared.command.arg("--downloader").arg("native");
        }
    }
    apply_browser_playlist_scope(&mut prepared.command, request)?;
    let section_attempt = !download.download_section_args.is_empty();
    if section_attempt {
        // FFmpeg details from yt-dlp are debug-only on some failure paths.
        prepared.command.arg("--verbose");
    }
    prepared
        .command
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());
    let (mut child, use_access) = super::yt_dlp_use_access::ManagedYtDlpChildUse::spawn_for_task(&mut prepared.command, "yt-dlp browser download", Some(&workspace))
        .map_err(|error| format!("Could not start yt-dlp: {error}"))?;

    if cancelled.load(Ordering::Acquire) {
        super::force_cleanup_tracked_processes();
    }
    let (Some(stdout), Some(stderr)) = (child.stdout.take(), child.stderr.take()) else {
        let exited = super::yt_dlp_use_access::stop_and_reap_failed_child(&mut child);
        use_access.finish(exited);
        return Err("Could not capture yt-dlp output pipes.".to_owned());
    };
    let (line_tx, line_rx) = std::sync::mpsc::channel();
    let stdout_tx = line_tx.clone();
    let stdout_reader = match thread::Builder::new().spawn(move || forward_process_lines(stdout, false, stdout_tx)) {
        Ok(reader) => reader,
        Err(error) => {
            drop(stderr);
            let exited = super::yt_dlp_use_access::stop_and_reap_failed_child(&mut child);
            use_access.finish(exited);
            return Err(format!("Could not start yt-dlp stdout reader: {error}"));
        }
    };
    let stderr_reader = match thread::Builder::new().spawn(move || forward_process_lines(stderr, true, line_tx)) {
        Ok(reader) => reader,
        Err(error) => {
            // Drop the receiver so the first reader cannot remain blocked on
            // delivery. Reap the owned child, then join the first reader.
            drop(line_rx);
            let exited = super::yt_dlp_use_access::stop_and_reap_failed_child(&mut child);
            let _ = stdout_reader.join();
            use_access.finish(exited);
            return Err(format!("Could not start yt-dlp stderr reader: {error}"));
        }
    };

    let mut response_error = write_response(
        &mut *writer,
        &NativeResponse {
            ok: true,
            message: "Download started",
            data: Some(json!({
                "event": "started",
                "protocol": host_protocol_info()
            })),
        },
    ).err();
    if response_error.is_some() {
        super::force_cleanup_tracked_processes();
        crate::infrastructure::terminate_process_tree(child.id());
            let _ = child.kill();
    }

    let mut primary_lines = Vec::new();
    let mut removal_warnings = Vec::new();
    let mut last_error = String::new();
    let mut section_failure_hint = None;
    let progress_context = super::download_transfer_progress::DownloadProgressContext::new(&download);
    let mut current_slot = progress_context.initial_slot();
    let mut last_progress = None;
    let mut chapter_lines = Vec::new();
    for (is_stderr, line) in line_rx {
        if response_error.is_some() { continue; }
        if line.trim_start().starts_with("WARNING: Unable to delete file ") {
            removal_warnings.push(line.clone());
        }
        if !is_stderr
            && line
                .trim()
                .starts_with(super::yt_dlp_chapters::CHAPTER_OUTPUT_PREFIX)
        {
            chapter_lines.push(line);
            continue;
        }
        if is_stderr && !line.trim().is_empty() {
            if section_attempt {
                // Verbose output includes a traceback and private command
                // arguments. Keep the user-facing error and static hints only.
                if line.trim_start().starts_with("ERROR:") {
                    last_error = line.clone();
                }
                if let Some(hint) = section_ffmpeg_failure_hint(&line) {
                    section_failure_hint = Some(hint);
                }
            } else {
                last_error = line.clone();
            }
        }
        if !is_stderr && line.trim().starts_with(FINAL_OUTPUT_PATH_PREFIX) {
            primary_lines.push(line.clone());
        }
        // Use exactly the desktop parser, including destination lines and external downloaders.
        let mut events = Vec::new();
        progress_context.parse_line(line.trim(), &mut current_slot, |slot, percent, detail| {
            if let Some(event) = browser_transfer_progress_event(slot, percent, detail) {
                events.push(event);
            }
        });
        for event in events {
            let progress = (event["stream"].as_str().unwrap_or_default().to_owned(),
                event["streamPercent"].as_f64().map(|value| value.floor() as u8));
            if last_progress.as_ref() == Some(&progress) { continue; }
            last_progress = Some(progress);
            if let Err(error) = write_response(
                &mut *writer,
                &NativeResponse {
                    ok: true,
                    message: "Downloading",
                    data: Some(event),
                },
            ) {
                response_error = Some(error);
                super::force_cleanup_tracked_processes();
                crate::infrastructure::terminate_process_tree(child.id());
                let _ = child.kill();
                break;
            }
        }
    }
    // The channel closes only after both reader senders have been dropped.
    // Join both, even if one fails, and reap the actual child before delivery.
    let stdout_result = stdout_reader.join();
    let stderr_result = stderr_reader.join();
    let status = crate::infrastructure::process_guard::wait_tracked_child(&mut child).map_err(|error| format!("Could not wait for yt-dlp: {error}"));
    let exit_confirmed = if status.is_err() {
        super::yt_dlp_use_access::stop_and_reap_failed_child(&mut child)
    } else {
        true
    };
    let tree_complete = use_access.finish_successful(
        exit_confirmed,
        matches!(&stdout_result, Ok(Ok(()))) && matches!(&stderr_result, Ok(Ok(())))
            && status.as_ref().is_ok_and(|status| status.success()) && response_error.is_none()
            && !cancelled.load(Ordering::Acquire),
    );
    if !tree_complete && !cancelled.load(Ordering::Acquire) { return Err("Could not confirm yt-dlp browser producer tree completion".into()); }
    let status = status?;
    if let Some(error) = response_error { return Err(error); }
    if cancelled.load(Ordering::Acquire) {
        return Ok(json!({ "event": "stopped" }));
    }
    stdout_result.map_err(|_| "yt-dlp stdout reader panicked.".to_owned())??;
    stderr_result.map_err(|_| "yt-dlp stderr reader panicked.".to_owned())??;
    if !status.success() {
        let detail = if last_error.is_empty() {
            "yt-dlp exited without an error message".to_owned()
        } else {
            last_error.chars().take(4096).collect()
        };
        super::operation_diagnostics::download_failure("yt-dlp browser download", &detail, status.code());
        if section_attempt {
            super::operation_diagnostics::record("download.section.failed", json!({
                "sectionCount": download.download_section_args.len(),
                "outputContainer": download.output_extension_override.as_deref(),
                "mergeContainer": download.merge_output_container.as_deref(),
                "managedSections": managed_item_sections,
                "preciseCut": precise_item_sections,
                "ffmpegHint": section_failure_hint,
            }));
            if let Some(hint) = section_failure_hint {
                return Err(format!("yt-dlp download failed: {detail} ({hint})"));
            }
        }
        if allow_recovery && !whole_playlist && primary_lines.is_empty() && last_progress.is_none()
            && browser_format_recovery::eligible(request, &detail)
        {
            drop(prepared);
            drop(workspace);
            return browser_format_recovery::recover(request, writer, cancelled, context, &detail);
        }
        return Err(format!("yt-dlp download failed: {detail}"));
    }
    primary_lines.extend(chapter_lines);
    let result = (|| {
        let primaries = workspace.confirm_yt_dlp_media_outputs(&primary_lines, &removal_warnings)?;
        let sections = download.download_section_args.len() > 1;
        let (primaries, actual) = browser_native_post_process::prepare_browser_media_delivery(
            &tools, conversion, &workspace, primaries, sections, writer, cancelled,
        )?;
        workspace.deliver_media_artifacts_keep_both(&primaries, &actual, sections, cancelled, |source| {
            browser_workspace_artifact_name(source, workspace.id(), &download.file_name, whole_playlist)
        })
    })();
    let final_path = match result {
        Ok(path) => path, // A late cancel cannot undo a committed group.
        Err(error) if error == DELIVERY_CANCELLED => return Ok(json!({ "event": "stopped" })),
        Err(error) => return Err(format!("{error} Workspace retained at {}", workspace.path().display())),
    };
    Ok(json!({ "event": "complete", "outputPath": final_path }))
}
// The extension background resolves this path from a committed normal item,
// never from an editable filename or a page-supplied path. Use the same shell
// helpers and current shared output-action mode as the desktop.
fn browser_output_file_action(request: &Value) -> Result<Value, String> {
    use super::{OutputFileActionMode, open_output_file, output_file_exists, output_parent_folder_exists};
    let path = string_field(request, "outputPath");
    if path.is_empty() || path.contains('\0') || !Path::new(&path).is_absolute() {
        return Err("Invalid committed output path.".to_owned());
    }
    let operation = string_field(request, "operation");
    let mode = match operation.as_str() {
        "prepare" => AppConfig::load_runtime()?.0.output_file_action_mode,
        "file" => OutputFileActionMode::OpenFile,
        "folder" => OutputFileActionMode::OpenFolder,
        _ => return Err("Invalid output action.".to_owned()),
    };
    match mode {
        OutputFileActionMode::Menu => Ok(json!({"menu": true,
            "fileExists": output_file_exists(&path), "folderExists": output_parent_folder_exists(&path)})),
        OutputFileActionMode::OpenFolder => {
            open_output_folder(&path)?;
            Ok(json!({"openedFolder": true}))
        }
        OutputFileActionMode::OpenFile => {
            // Normal queue outputs are media, not executables or shell links.
            // Check the actual path, including symlink targets, before shell open.
            if output_file_exists(&path) {
                let canonical = std::fs::canonicalize(&path).map_err(|error| error.to_string())?;
                let ext = canonical.extension().and_then(|value| value.to_str()).unwrap_or("").to_ascii_lowercase();
                if !matches!(ext.as_str(), "mp4" | "mkv" | "webm" | "m4a" | "mp3" | "flac" | "opus" | "aac" | "ogg" | "vorbis" | "alac" | "wav" | "mka" | "weba" | "aiff" | "mov" | "avi" | "flv" | "ts" | "m4v" | "3gp" | "wma" | "wmv" | "mpg" | "mpeg" | "m4b" | "oga" | "ac3" | "eac3" | "dts" | "aif" | "m2ts") {
                    return Err("Unsupported media file type. Open its folder instead.".to_owned());
                }
            }
            match open_output_file(&path) {
                Ok(()) => Ok(json!({"openedFile": true})),
                Err(file_error) => {
                    open_output_folder(&path).map_err(|folder_error| format!("{file_error}; {folder_error}"))?;
                    Ok(json!({"openedFolder": true}))
                }
            }
        }
    }
}

fn handle_request(request: &Value) -> Result<(&'static str, Value), String> {
    match request.get("action").and_then(Value::as_str) {
        Some("musicImportCapability") => Ok(("Music import capability", json!({"available": cfg!(feature = "desktop")}))),
        #[cfg(feature = "desktop")]
        Some("readGuiMusic") => Ok(("GUI music playlist", browser_native_music::read_gui_playlist()?)),
        Some("outputFileAction") => Ok(("Output action", browser_output_file_action(request)?)),
        Some("chooseDirectory") => {
            let (mut config, _) = AppConfig::load_runtime()?;
            let mut dialog = rfd::FileDialog::new();
            if let Ok(current) = configured_download_directory(&config) {
                dialog = dialog.set_directory(current);
            }
            let directory = dialog
                .pick_folder()
                .map(|path| path.to_string_lossy().into_owned());
            if let Some(directory) = directory.as_deref() {
                config.save_selected_download_dir(directory)?;
            }
            Ok((
                "Folder selection complete",
                json!({ "directory": directory }),
            ))
        }
        Some("openDirectory") => {
            let (config, _) = AppConfig::load_runtime()?;
            let directory = configured_download_directory(&config)?;
            open_output_folder(&directory.to_string_lossy())?;
            Ok((
                "Download folder opened",
                json!({ "directory": directory.to_string_lossy() }),
            ))
        }
        Some("status") => {
            let (config, tools) = AppConfig::load_runtime()?;
            let output_directory = configured_output_directory_display(&config);
            Ok((
                "Connected",
                json!({
                    "host": HOST_NAME,
                    "version": env!("YT_DLP_GUI_BUILD_DATE"),
                    "ytDlpAvailable": tools.validate_yt_dlp_available().is_ok(),
                    "galleryDlAvailable": super::gallery_dl::GalleryDlBackend::from_tool_paths(&tools).is_available(),
                    "defaultDownloadType": if config.app_mode == "audio" { "audio" } else { "settings" },
                    "cookiesEnabled": config.use_browser_cookies,
                    "youtubeVideoPlaylistMode": config.youtube_video_playlist_mode,
                    "youtubeHighRiskPlaylistPrompt": config.youtube_high_risk_playlist_prompt,
                    "forceAnalysis": config.force_analysis,
                    "alwaysShowDownloadRange": config.always_show_download_range,
                    "unknownFilesizeFormatPolicy": config.unknown_filesize_format_policy,
                    "outputDirectory": output_directory.as_str(),
                    "thumbnailMode": config.thumbnail_mode,
                    "subtitleMode": config.subtitle_mode,
                    "chapterMode": config.chapter_mode,
                    "useAria2": config.use_aria2,
                    "aria2Available": tools.aria2_is_available(),
                    "protocol": host_protocol_info()
                }),
            ))
        }
        Some("getSharedSettings") => Ok((
            "Shared settings loaded",
            shared_settings_with_protocol(super::browser_shared_settings::read()?),
        )),
        Some("getAppUpdateStatus") => Ok(("Application update status", super::browser_app_update::status())),
        Some("applyAppUpdate") => {
            super::component_update::launch_pending_app_update(false)?;
            Ok(("Application update scheduled", json!({})))
        }
        Some("selectDependencyToolPath") => Ok((
            "Dependency tool selection complete",
            super::browser_dependency_tools::select_path(request)?,
        )),
        Some("updateSharedSettings") => Ok((
            "Shared settings saved",
            super::browser_shared_settings::update(request)?,
        )),
        Some("chooseSharedCacheDirectory") => Ok((
            "Cache folder selection complete",
            super::browser_shared_settings::choose_cache_directory()?,
        )),
        Some("clearSharedCache") => {
            let (config, tools) = AppConfig::load_runtime()?;
            let entries = super::portable_cleanup::clear_regenerable_cache(&config, &tools)?;
            Ok(("Application cache cleared", json!({"entries": entries})))
        }
        Some("saveBrowserCookies") => {
            let saved = super::browser_cookie_persistence::save_and_enable(request)?;
            Ok((
                "Website cookies saved",
                json!({
                    "siteId": saved.site_id,
                    "displayName": saved.display_name,
                    "cookieCount": saved.cookie_count,
                    "autoUpdateEnabled": true
                }),
            ))
        }
        Some(_) => Err("The Native Messaging action is not supported.".to_owned()),
        None => Err("The Native Messaging request has no action.".to_owned()),
    }
}

fn read_message(mut reader: impl Read) -> Result<String, String> {
    let mut length = [0u8; 4];
    reader
        .read_exact(&mut length)
        .map_err(|error| format!("Could not read the message length: {error}"))?;
    let length = u32::from_le_bytes(length) as usize;
    if length == 0 || length > MAX_REQUEST_BYTES {
        return Err("The Native Messaging request size is invalid.".to_owned());
    }
    let mut bytes = vec![0; length];
    reader
        .read_exact(&mut bytes)
        .map_err(|error| format!("Could not read the message: {error}"))?;
    String::from_utf8(bytes).map_err(|_| "The Native Messaging request is not UTF-8.".to_owned())
}

fn shared_settings_with_protocol(mut settings: Value) -> Value {
    settings["protocol"] = host_protocol_info();
    settings["applicationVersion"] = json!(env!("YT_DLP_GUI_BUILD_DATE"));
    settings
}

fn write_response(writer: impl Write, response: &NativeResponse<'_>) -> Result<(), String> {
    write_native_frame(writer, response, false)
}

fn write_terminal(writer: impl Write, response: &NativeResponse<'_>) -> Result<(), String> {
    write_native_frame(writer, response, true)
}

fn write_native_frame(mut writer: impl Write, response: &NativeResponse<'_>, terminal: bool) -> Result<(), String> {
    let mut envelope = serde_json::to_value(response)
        .map_err(|error| format!("Could not serialize the response: {error}"))?;
    envelope["traceId"] = json!(super::operation_diagnostics::current_trace());
    browser_task_stream::wrap(&mut envelope, terminal);
    let body = serde_json::to_vec(&envelope)
        .map_err(|error| format!("Could not serialize the response: {error}"))?;
    if body.len() > MAX_RESPONSE_BYTES {
        return Err("The Native Messaging response is too large.".to_owned());
    }
    writer
        .write_all(&(body.len() as u32).to_le_bytes())
        .and_then(|_| writer.write_all(&body))
        .and_then(|_| writer.flush())
        .map_err(|error| format!("Could not write the Native Messaging response: {error}"))
}

#[cfg(windows)]
pub(super) fn configure_binary_stdio() -> Result<(), String> {
    use std::os::windows::io::AsRawHandle;
    use windows_sys::Win32::Foundation::{
        HANDLE_FLAG_INHERIT, INVALID_HANDLE_VALUE, SetHandleInformation,
    };

    unsafe extern "C" {
        fn _setmode(file_descriptor: i32, mode: i32) -> i32;
    }
    const BINARY: i32 = 0x8000;
    if unsafe { _setmode(0, BINARY) } == -1 || unsafe { _setmode(1, BINARY) } == -1 {
        return Err("Could not configure binary Native Messaging I/O.".to_owned());
    }
    // Even with null stdio, a child can inherit the original Windows pipe
    // handles. Keep only the Host responsible for the browser's pipe lifetime.
    for handle in [
        std::io::stdin().as_raw_handle(),
        std::io::stdout().as_raw_handle(),
        std::io::stderr().as_raw_handle(),
    ] {
        if !handle.is_null() && handle != INVALID_HANDLE_VALUE
            && unsafe { SetHandleInformation(handle, HANDLE_FLAG_INHERIT, 0) } == 0
        {
            return Err(format!(
                "Could not protect Native Messaging pipe handles: {}",
                std::io::Error::last_os_error()
            ));
        }
    }
    Ok(())
}

#[cfg(not(windows))]
fn configure_binary_stdio() -> Result<(), String> {
    Ok(())
}

/// The follow-up stream may contain an unknown action from a newer client.
/// Never abandon disconnect monitoring because of an unrecognized frame.
fn listen_for_native_cancellation(action: &'static str, cancellation: Arc<AtomicBool>, terminal: Arc<AtomicBool>) {
    loop {
        let message = read_message(std::io::stdin().lock())
            .and_then(|raw| serde_json::from_str::<Value>(&raw).map_err(|e| e.to_string()));
        match message {
            Ok(request) if !browser_task_stream::is_cancel(action, &request) => {
                if terminal.load(Ordering::Acquire) { return; }
                continue;
            }
            _ => break,
        }
    }
    if super::passive_use_events::cancel_native_request_before_terminal(&cancellation, &terminal) {
        super::force_cleanup_tracked_processes();
    }
}

struct DownloadMaintenanceOnExit;
impl Drop for DownloadMaintenanceOnExit {
    fn drop(&mut self) {
        if let Ok((config, tools)) = AppConfig::load_runtime() {
            super::run_startup_transient_cleanup(&config, &tools);
        }
    }
}

pub fn run_native_host_if_requested() -> bool {
    if super::passive_gallery_maintenance::run_worker_if_requested() { return true; }
    if super::passive_native_maintenance::run_worker_if_requested() { return true; }
    let origin = std::env::args()
        .skip(1)
        .find(|argument| argument.starts_with("chrome-extension://"));
    let Some(origin) = origin else {
        return false;
    };
    let mut writer = std::io::stdout().lock();
    let started = std::time::Instant::now();
    let mut request_trace = None;
    // Direct-analysis terminal errors may be sent here before handoff. Avoid
    // emitting a duplicate error in the outer handler, but keep diagnostics.
    let mut terminal_error_sent = false;
    let result = (|| -> Result<(), String> {
        configure_binary_stdio()?;
        if origin != EXTENSION_ORIGIN {
            return Err("This extension is not allowed to connect.".to_owned());
        }
        super::runtime_paths::set_application_current_dir()?;
        let raw = read_message(std::io::stdin().lock())?;
        let mut request: Value = serde_json::from_str(&raw)
            .map_err(|error| format!("The Native Messaging request is not valid JSON: {error}"))?;
        let action_name = request
            .get("action")
            .and_then(Value::as_str)
            .map(str::to_owned);
        let action = action_name.as_deref();
        browser_task_stream::bind(action, &request)?;
        #[cfg(windows)]
        if action == Some("watchSharedSettings") {
            let _instance = super::app_instance_registry::register_settings_watch()
                .map_err(|error| format!("Could not register settings watcher: {error}"))?;
            return browser_settings_channel::serve(&mut writer);
        }
        let _instance_guard = super::register_app_instance()
            .map_err(|error| format!("Could not register Native Messaging instance: {error}"))?;
        let _maintenance = (matches!(action, Some("download" | "exportTrack"))).then(|| DownloadMaintenanceOnExit);
        let trace = request
            .get("traceId")
            .and_then(Value::as_str)
            .map(str::to_owned)
            .unwrap_or_else(super::operation_diagnostics::new_trace);
        let _trace = super::operation_diagnostics::enter(&trace);
        request_trace = Some(super::operation_diagnostics::current_trace());
        super::operation_diagnostics::record(
            "host.request",
            json!({"cookieCount": request["browserCookies"].as_array().map(Vec::len).unwrap_or(0), "analysis": matches!(action, Some("analyze" | "analyzeSelected" | "analyzeSources" | "analyzeIndexedSources")), "timeline": action == Some("galleryRead"), "download": matches!(action, Some("download" | "exportTrack"))}),
        );
        // Save once, then remove live credentials before any analyzer/download
        // worker can override the shared v2-configured Cookie source.
        if let Err(error) =
            super::browser_cookie_persistence::prepare_shared_source_request(&mut request)
        {
            super::operation_diagnostics::record("cookies.save.failed", json!({"automatic": true}));
            return Err(format!("Could not refresh saved website Cookies: {error}"));
        }
        if matches!(action, Some("download" | "exportTrack")) {
            let cancelled = Arc::new(AtomicBool::new(false));
            let cancellation = Arc::clone(&cancelled);
            let terminal = Arc::new(AtomicBool::new(false));
            let terminal_for_listener = Arc::clone(&terminal);
            thread::spawn(move || listen_for_native_cancellation("cancelDownload", cancellation, terminal_for_listener));
            let owner = NativeUseOwner::default();
            let scope = UseScope::begin();
            let data = if action == Some("exportTrack") {
                browser_native_track_export::stream_track_export(&request, &mut writer, &cancelled, &owner)?
            } else {
                stream_download(&request, &mut writer, &cancelled)?
            };
            owner.record(scope.complete_native(data["event"] == "complete"
                && !cancelled.load(Ordering::Acquire), false));
            super::passive_use_events::begin_native_terminal(&terminal);
            write_terminal(
                &mut writer,
                &NativeResponse {
                    ok: true,
                    message: "Download complete",
                    data: Some(data),
                },
            )?;
            owner.handoff(&cancelled);
            Ok(())
        } else if matches!(
            action,
            Some(
                "analyze"
                    | "resolveMusic"
                    | "analyzeSelected"
                    | "analyzeSources"
                    | "analyzeIndexedSources"
                    | "galleryRead"
            )
        ) {
            let cancelled = Arc::new(AtomicBool::new(false));
            let cancellation = Arc::clone(&cancelled);
            let terminal = Arc::new(AtomicBool::new(false));
            let terminal_for_listener = Arc::clone(&terminal);
            thread::spawn(move || listen_for_native_cancellation("cancelAnalysis", cancellation, terminal_for_listener));
            let owner = NativeUseOwner::default();
            let data = if action == Some("resolveMusic") {
                let music = json!({"action": "resolveMusic", "backend": "y", "url": request["url"]});
                stream_analysis(&music, &mut writer, &cancelled, &owner)
                    .unwrap_or_else(|_| json!({"event": "musicFailed"}))
            } else if action == Some("galleryRead") {
                stream_gallery_analysis(&request, &mut writer, &cancelled)?
            } else if matches!(
                action,
                Some("analyzeSelected" | "analyzeSources" | "analyzeIndexedSources")
            ) || request.get("backend").is_none()
            {
                browser_native_analysis_unified::stream_unified_analysis(
                    &request,
                    &mut writer,
                    &cancelled,
                    &owner,
                )?
            } else if request.get("backend").and_then(Value::as_str) == Some("both") {
                stream_combined_analysis(&request, &mut writer, &cancelled, &owner)?
            } else {
                // Only the direct single-analysis path can return a typed,
                // empty-output failure before its terminal error response.
                match stream_analysis(&request, &mut writer, &cancelled, &owner) {
                    Ok(data) => data,
                    Err(error) => {
                        super::passive_use_events::begin_native_terminal(&terminal);
                        if write_terminal(&mut writer, &NativeResponse {
                            ok: false, message: &error, data: Some(json!({ "event": "error" })),
                        }).is_ok() {
                            terminal_error_sent = true;
                            owner.handoff(&cancelled);
                        }
                        return Err(error);
                    }
                }
            };
            super::passive_use_events::begin_native_terminal(&terminal);
            write_terminal(
                &mut writer,
                &NativeResponse {
                    ok: true,
                    message: "Analysis complete",
                    data: Some(data),
                },
            )?;
            owner.handoff(&cancelled);
            Ok(())
        } else if matches!(action, Some("checkAppUpdate" | "stageAppUpdate")) {
            let mut output_error = None;
            let status = super::browser_app_update::run(action == Some("checkAppUpdate"), |progress| {
                if output_error.is_none() {
                    output_error = write_response(&mut writer, &NativeResponse {
                        ok: true, message: "Application update progress",
                        data: Some(json!({"event": "appUpdateProgress", "progress": progress})),
                    }).err();
                }
            })?;
            if let Some(error) = output_error { return Err(error); }
            write_response(&mut writer, &NativeResponse {
                ok: true, message: "Application update operation complete",
                data: Some(json!({"event": "appUpdateComplete", "status": status})),
            })
        } else if matches!(action, Some("checkDependencyTools" | "installDependencyTool" | "updateDependencyTool")) {
            let mut output_error = None;
            let mut data = super::browser_dependency_tools::run(&request, |progress| {
                if output_error.is_none() {
                    output_error = write_response(&mut writer, &NativeResponse {
                        ok: true, message: "Dependency tool progress",
                        data: Some(json!({"event":"dependencyProgress", "progress":progress})),
                    }).err();
                }
            })?;
            if let Some(error) = output_error { return Err(error); }
            data["event"] = json!("dependencyComplete");
            write_response(&mut writer, &NativeResponse {
                ok: true, message: "Dependency tool operation complete", data: Some(data),
            })
        } else {
            let (message, data) = handle_request(&request)?;
            write_response(
                &mut writer,
                &NativeResponse {
                    ok: true,
                    message,
                    data: Some(data),
                },
            )
        }
    })();
    let _trace = request_trace
        .as_deref()
        .map(super::operation_diagnostics::enter);
    if request_trace.is_some() {
        super::operation_diagnostics::record(
            "host.request.finish",
            json!({"elapsedMs": started.elapsed().as_millis(), "success": result.is_ok()}),
        );
    }
    if let Err(error) = result && !terminal_error_sent {
        let _ = write_terminal(
            &mut writer,
            &NativeResponse {
                ok: false,
                message: &error,
                data: Some(json!({ "event": "error" })),
            },
        );
    }
    true
}
