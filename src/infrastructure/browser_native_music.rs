//! Compact audio-only projection for the extension's in-memory player.

use serde_json::{Value, json};

pub(super) fn resolve(item: &Value) -> Result<Value, String> {
    let formats = item["formats"].as_array().into_iter().flatten();
    let mut candidates = Vec::new();
    for format in formats {
        let Some(codec) = format["acodec"].as_str().filter(|codec| *codec != "none" && !codec.is_empty()) else {
            continue;
        };
        let Some(video_codec) = format["vcodec"].as_str().filter(|codec| !codec.is_empty()) else { continue };
        if (video_codec != "none" && !matches!(format["ext"].as_str(), Some("mp4" | "webm")))
            || !matches!(format["protocol"].as_str(), Some("https" | "http"))
            || format.get("fragments").is_some_and(|value| !value.is_null())
            || format.get("manifest_url").is_some_and(|value| !value.is_null())
            || format["has_drm"] == true
        {
            continue;
        }
        let Ok(url) = super::validated_url(&format["url"]) else { continue };
        let bitrate = format["abr"].as_f64().or_else(|| format["tbr"].as_f64()).unwrap_or_default();
        // Header values can contain credentials. The direct player only needs
        // to know which common request constraints were reported.
        let headers = ["Cookie", "Referer", "Origin", "User-Agent", "Authorization"]
            .into_iter()
            .filter(|name| [&format["http_headers"], &item["http_headers"]].into_iter().any(|headers| {
                headers.as_object().is_some_and(|headers| {
                    headers.keys().any(|key| key.eq_ignore_ascii_case(name))
                })
            }))
            .collect::<Vec<_>>();
        let combined = video_codec != "none";
        let size = format["filesize"].as_u64().or_else(|| format["filesize_approx"].as_u64()).unwrap_or(u64::MAX);
        candidates.push((combined, bitrate, size, json!({
            "url": url, "codec": codec, "videoCodec": video_codec, "ext": format["ext"], "headers": headers,
        })));
    }
    candidates.sort_by(|a, b| a.0.cmp(&b.0).then_with(|| {
        if a.0 { a.2.cmp(&b.2) } else { b.1.total_cmp(&a.1) }
    }));
    let mut seen = std::collections::HashSet::new();
    let mut streams = Vec::new();
    for combined in [false, true] {
        streams.extend(candidates.iter().filter(|entry| entry.0 == combined).map(|entry| &entry.3).filter(|stream| {
            seen.insert((stream["ext"].to_string(), stream["codec"].to_string(), stream["videoCodec"].to_string()))
        }).take(8).cloned());
    }
    Ok(json!({
        "event": "musicResolved",
        "title": item["title"].as_str().unwrap_or_default().chars().take(300).collect::<String>(),
        "duration": item["duration"], "artist": item["artist"].as_str().or(item["uploader"].as_str()),
        "thumbnail": item["thumbnail"], "streams": streams,
    }))
}

#[cfg(feature = "desktop")]
pub(super) fn read_gui_playlist() -> Result<Value, String> {
    use crate::{domain::queue_snapshot::QueueSnapshot, infrastructure::queue_store};
    let snapshot = queue_store::read_queue_snapshot::<QueueSnapshot>(&queue_store::queue_snapshot_path())?;
    let tracks = snapshot.into_iter().flat_map(|snapshot| snapshot.audio).map(|entry| json!({
        "url": entry.source_url,
        "title": entry.title,
        "thumbnail": entry.thumbnail_url,
        "duration": entry.duration_millis.map(|value| value as f64 / 1000.0),
    })).collect::<Vec<_>>();
    Ok(json!({"tracks": tracks}))
}
