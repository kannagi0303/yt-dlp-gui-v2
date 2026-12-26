//! A page itag is a hint until the downloader confirms it. Only retry before transfer.
use super::{MediaContext, NativeResponse, compact_item, media_attempt, write_response};
use crate::download_resilience::{DownloadErrorKind, classify_download_error};
use serde_json::{Value, json};
use std::{
    io::Write,
    sync::{
        Arc,
        atomic::{AtomicBool, Ordering},
    },
};

pub(super) fn eligible(request: &Value, error: &str) -> bool {
    let Some(id) = request["pageSelection"]["id"].as_str() else {
        return false;
    };
    id.len() == 11
        && id
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b == b'_' || b == b'-')
        && request["url"] == format!("https://www.youtube.com/watch?v={id}")
        && request["contentKind"] == "video"
        && request["playlistScope"] == "current"
        && request["useRecommendedFormat"] != true
        && classify_download_error(&[], &[], error) == DownloadErrorKind::FormatUnavailable
}

fn same_spec(old: &Value, new: &Value) -> bool {
    if old["kind"] != new["kind"] || old["ext"] != new["ext"] || old["codec"] != new["codec"] {
        return false;
    }
    if old["kind"] != "audio"
        && (old["resolution"] != new["resolution"]
            || old["dynamicRange"] != new["dynamicRange"]
            || old["fps"].as_f64() != new["fps"].as_f64())
    {
        return false;
    }
    old["kind"] == "video"
        || (old["audioCodec"] == new["audioCodec"]
            && old["sampleRate"].as_f64() == new["sampleRate"].as_f64()
            && old["language"] == new["language"])
}

fn manual_track<'a>(rows: &'a [Value], old: &Value) -> Option<&'a Value> {
    if let Some(row) = rows.iter().find(|r| r["id"] == old["id"]) {
        return same_spec(old, row).then_some(row);
    }
    // Do not substitute processed audio or guess between language variants.
    let mut candidates = rows.iter().filter(|r| {
        same_spec(old, r)
            && r["id"]
                .as_str()
                .is_some_and(|id| !id.is_empty() && id.bytes().all(|b| b.is_ascii_digit()))
    });
    let row = candidates.next()?;
    candidates.next().is_none().then_some(row)
}

fn replacement(request: &Value, item: &Value) -> Option<Value> {
    let rows = item["formats"].as_array()?;
    let page = &request["pageSelection"];
    let manual = page["manual"] == true;
    let find = |id: &Value| rows.iter().find(|row| row["id"] == *id);
    if find(&request["videoFormatId"]).is_some()
        && (request["videoIsMuxed"] == true
            || request["audioFormatId"] == ""
            || find(&request["audioFormatId"]).is_some())
    {
        return None;
    }
    let video = if manual {
        manual_track(rows, &page["video"])?
    } else {
        find(&item["defaultVideo"])?
    };
    let muxed = video["kind"] == "muxed";
    if !muxed && video["kind"] != "video" {
        return None;
    }
    let audio = if muxed {
        None
    } else {
        let row = if manual {
            manual_track(rows, &page["audio"])?
        } else {
            find(&item["defaultAudio"])?
        };
        if row["kind"] != "audio" {
            return None;
        }
        Some(row)
    };
    let audio_id = audio.map_or("", |row| row["id"].as_str().unwrap_or_default());
    if video["id"] == request["videoFormatId"] && request["audioFormatId"] == audio_id {
        return None;
    }
    let mut next = request.clone();
    next["videoFormatId"] = video["id"].clone();
    next["videoExt"] = video["ext"].clone();
    next["videoIsMuxed"] = json!(muxed);
    next["audioFormatId"] = json!(audio_id);
    next["audioExt"] = audio.map_or(json!(""), |row| row["ext"].clone());
    if !manual {
        if page["explicitOutput"] == true {
            if request["outputFormat"] != "mkv" && request["outputFormat"] != item["defaultOutput"]
            {
                return None;
            }
        } else {
            next["outputFormat"] = item["defaultOutput"].clone();
        }
    }
    Some(next)
}

pub(super) fn recover(
    request: &Value,
    writer: &mut impl Write,
    cancelled: &Arc<AtomicBool>,
    context: &MediaContext,
    original: &str,
) -> Result<Value, String> {
    let stopped = || Ok(json!({"event":"stopped"}));
    if cancelled.load(Ordering::Acquire) {
        return stopped();
    }
    let url = request["url"].as_str().ok_or("Missing video URL")?;
    let result =
        context
            .tools
            .analyze_queue_item_detailed(url, context.config.use_browser_cookies, None);
    if cancelled.load(Ordering::Acquire) {
        return stopped();
    }
    let output = result.map_err(|e| format!("{original} — {}", e.message))?;
    if output.json["id"] != request["pageSelection"]["id"] || output.json["entries"].is_array() {
        return Err(original.to_owned());
    }
    let mut item = compact_item(&output.json, url);
    if !item["formats"]
        .as_array()
        .is_some_and(|rows| !rows.is_empty())
    {
        return Err(original.to_owned());
    }
    item["url"] = json!(url);
    let retry = replacement(request, &item);
    let selection = retry.as_ref().map(|next| {
        json!({
            "videoFormat":next["videoFormatId"], "audioFormat":next["audioFormatId"],
            "outputFormat":next["outputFormat"], "videoIsMuxed":next["videoIsMuxed"]
        })
    });
    write_response(
        &mut *writer,
        &NativeResponse {
            ok: true,
            message: "Formats refreshed",
            data: Some(json!({"event":"formatsRefreshed","item":item,"selection":selection})),
        },
    )?;
    if cancelled.load(Ordering::Acquire) {
        return stopped();
    }
    let next = retry
        .ok_or_else(|| format!("{original} — Formats refreshed. Select a format and try again."))?;
    media_attempt(&next, writer, cancelled, context, false)
}
