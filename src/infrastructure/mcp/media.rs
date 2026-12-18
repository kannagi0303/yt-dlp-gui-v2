use super::registry::Command;
use crate::infrastructure::browser_native_messaging as native;
use serde_json::{Value, json};
use std::{
    io::{self, Write},
    sync::{
        Arc,
        atomic::{AtomicBool, Ordering},
    },
};

pub(super) fn validate(a: &Value) -> Result<(), String> {
    let has = |k: &str| a.get(k).is_some();
    if has("url") == has("analysis_id") {
        return Err("Supply exactly one of url and analysis_id".into());
    }
    if has("url") {
        native::validated_url(&a["url"])?;
    }
    if has("resolution") && has("video_id") {
        return Err("Choose resolution or video_id, not both".into());
    }
    if has("subtitle_mode") && !has("subtitle") {
        return Err("subtitle_mode requires subtitle".into());
    }
    if a["type"] == "audio" {
        if ["video_id", "resolution", "container", "subtitle"]
            .into_iter()
            .any(has)
        {
            return Err("Video options cannot be used with type=audio".into());
        }
    } else if has("audio_format") {
        return Err("audio_format requires type=audio".into());
    }
    Ok(())
}

mod analysis;

fn safe_error(stage: &str, detail: &str) -> String {
    let reason = [
        "HTTP Error 403",
        "HTTP Error 404",
        "HTTP Error 429",
        "Unsupported URL",
        "Requested format is not available",
        "Private video",
        "Sign in",
        "timed out",
        "No space left",
        "Unsupported managed configuration",
        "not installed",
    ]
    .into_iter()
    .find(|reason| detail.contains(reason))
    .unwrap_or("check URL, configured tools, cookies and destination");
    format!("{stage} failed: {reason}")
}

fn request(a: &Value, item: &Value) -> Result<Value, String> {
    let formats = item["formats"].as_array().ok_or("Missing formats")?;
    let audio_only = a["type"] == "audio";
    let separate = |f: &&Value| f["kind"] == "audio";
    // A generic direct URL often has no codec metadata. Allow yt-dlp to
    // probe it, but never treat an explicitly silent stream as audio.
    let can_extract =
        |f: &&Value| audio_only && (f["kind"] == "muxed" || f["audioPresence"] == "unknown");
    let video = if audio_only {
        None
    } else if let Some(id) = a["video_id"].as_str() {
        Some(
            formats
                .iter()
                .find(|f| f["id"] == id && f["kind"] != "audio")
                .ok_or("Unknown video_id")?,
        )
    } else if let Some(limit) = a["resolution"].as_u64() {
        Some(
            formats
                .iter()
                .filter(|f| {
                    f["kind"] != "audio" && (a["audio_id"].is_null() || f["kind"] != "muxed")
                })
                .filter_map(|f| {
                    let (_, h) = f["resolution"].as_str()?.split_once('x')?;
                    let height = h.parse::<u64>().ok()?;
                    (height <= limit).then_some((height, f))
                })
                .max_by_key(|(h, _)| *h)
                .ok_or("No video within resolution limit")?
                .1,
        )
    } else {
        Some(
            formats
                .iter()
                .rev()
                .find(|f| {
                    f["id"] == item["defaultVideo"]
                        && f["kind"] != "audio"
                        && (a["audio_id"].is_null() || f["kind"] != "muxed")
                })
                .or_else(|| formats.iter().rev().find(|f| f["kind"] == "video"))
                .ok_or("No matching video; use type=audio for audio sources")?,
        )
    };
    let muxed = video.is_some_and(|f| f["kind"] == "muxed");
    let audio = if let Some(id) = a["audio_id"].as_str() {
        if muxed {
            return Err("A muxed video already contains audio".into());
        }
        Some(
            formats
                .iter()
                .find(|f| f["id"] == id && (separate(f) || can_extract(f)))
                .ok_or("Unknown audio_id")?,
        )
    } else if muxed {
        None
    } else {
        formats
            .iter()
            .find(|f| separate(f) && f["id"] == item["defaultAudio"])
            .or_else(|| formats.iter().rev().find(separate))
            .or_else(|| formats.iter().rev().find(can_extract))
    };
    if audio_only && audio.is_none() {
        return Err("No audio available".into());
    }
    let mut r = json!({"url":a["url"],"title":item["title"],"contentKind":if audio_only{"audio"}else{"video"},
        "videoIsMuxed":muxed,"outputFormat":if audio_only{&a["audio_format"]}else{&a["container"]}});
    for (kind, stream) in [("video", video), ("audio", audio)] {
        if let Some(f) = stream {
            let id = f["id"].as_str().ok_or("Missing format ID")?;
            if id.is_empty()
                || !id
                    .bytes()
                    .all(|c| c.is_ascii_alphanumeric() || b".-_".contains(&c))
            {
                return Err("Unsupported format ID".into());
            }
            r[format!("{kind}FormatId")] = json!(id);
            r[format!("{kind}Ext")] = if audio_only {
                json!("best")
            } else {
                f["ext"].clone()
            };
        }
    }
    if let Some(lang) = a["subtitle"].as_str() {
        let track = item["subtitles"]
            .as_array()
            .into_iter()
            .flatten()
            .filter(|f| f["language"] == lang)
            .min_by_key(|f| f["automatic"] == true)
            .ok_or("Subtitle language unavailable")?;
        r["subtitleLanguage"] = json!(lang);
        r["subtitleAutomatic"] = track["automatic"].clone();
        r["subtitleAutoTranslated"] = track["autoTranslated"].clone();
        r["subtitleMode"] = a["subtitle_mode"].clone();
    }
    Ok(r)
}

// Native writes exactly one length-prefixed frame per flush. This private
// adapter observes progress in memory; no browser frame reaches MCP stdout.
struct Frames<F>(Vec<u8>, F);
impl<F: FnMut(Value)> Write for Frames<F> {
    fn write(&mut self, b: &[u8]) -> io::Result<usize> {
        self.0.extend_from_slice(b);
        Ok(b.len())
    }
    fn flush(&mut self) -> io::Result<()> {
        if let Some(body) = self.0.get(4..) {
            let mut v: Value = serde_json::from_slice(body)?;
            if v["data"].is_object() {
                (self.1)(v["data"].take())
            }
        }
        self.0.clear();
        Ok(())
    }
}

pub(super) fn execute(
    command: Command,
    a: &Value,
    cached: Option<Value>,
    cancel: &Arc<AtomicBool>,
    mut progress: impl FnMut(Value),
) -> Result<Value, String> {
    let item = match cached {
        Some(v) => v,
        None => analysis::inspect(native::validated_url(&a["url"])?, cancel)?,
    };
    if command == Command::Analyze {
        return Ok(item);
    }
    if cancel.load(Ordering::Acquire) {
        return Ok(json!({"event":"stopped"}));
    }
    let mut frames = Frames(Vec::new(), |event: Value| {
        if event["event"] == "progress" {
            progress(event);
        }
    });
    let destination = match a["destination"].as_str() {
        Some("desktop") => native::DownloadDestination::Desktop,
        _ => native::DownloadDestination::Configured,
    };
    let explicit_format = a
        .as_object()
        .unwrap()
        .keys()
        .any(|k| !matches!(k.as_str(), "url" | "analysis_id" | "destination"));
    if item["backend"] == "g" {
        if !explicit_format {
            let req = analysis::source(native::validated_url(&a["url"])?)?;
            return native::stream_gallery_post_download(&req, &mut frames, cancel, destination)
                .map_err(|e| safe_error("Gallery download", &e));
        }
        if item["formats"].as_array().is_none_or(Vec::is_empty) {
            return Err(
                "No matching video or audio. Omit format options to download the gallery post."
                    .into(),
            );
        }
    }
    let r = request(a, &item)?;
    native::stream_media_download(&r, &mut frames, cancel, a["type"] == "audio", destination)
        .map_err(|e| safe_error("Download", &e))
}
