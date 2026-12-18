use super::{Frames, native, safe_error};
use crate::infrastructure::{AppConfig, extractor_index as index};
use serde_json::{Value, json};
use std::sync::{
    Arc,
    atomic::{AtomicBool, Ordering},
};

// Native Messaging gets these hints from Chromium. MCP derives them only from
// the local index, never from tool arguments or untrusted extractor output.
pub(super) fn source(url: &str) -> Result<Value, String> {
    let build = || -> Result<Value, String> {
        let gallery = index::matching_gallery_extractor(url)?;
        let (y, g) = index::matching_extractor_metadata(url)?;
        let yt = if gallery.is_none() || index::match_embedded_yt_dlp_url(url)? {
            Some(
                json!({"sourceScope":index::matching_yt_source_scope(url)?,"working":y.and_then(|m|m.working),"approximate":false}),
            )
        } else {
            None
        };
        let gallery=gallery.map(|name|json!({"name":name,"key":g.as_ref().map(|m|&m.key),
            "delegated":g.as_ref().is_some_and(|m| m.details.get("delegateTargets").and_then(Value::as_array).is_some_and(|v|!v.is_empty())),"approximate":false}));
        Ok(json!({"url":url,"extractorRecognition":{"url":url,"yt":yt,"gallery":gallery}}))
    };
    build().map_err(|_| "Cannot read local extractor index".into())
}

pub(super) fn inspect(url: &str, cancel: &Arc<AtomicBool>) -> Result<Value, String> {
    let req = source(url)?;
    let (_, mut tools) =
        AppConfig::load_runtime_with_cache().map_err(|_| "Cannot load v2 settings")?;
    tools
        .snapshot_managed_download_config()
        .map_err(|e| safe_error("Configuration", &e))?;
    let mut video = None;
    let mut gallery = Vec::new();
    let mut frames = Frames(Vec::new(), |mut frame: Value| {
        if frame["event"] != "item" {
            return;
        }
        let mut item = frame["item"].take();
        if frame["backend"] == "y" {
            if let Some(obj) = item.as_object_mut() {
                obj.remove("url");
                obj.remove("thumbnail");
            }
            video = Some(item);
        } else if frame["backend"] == "g" {
            // Whitelist descriptive fields. Never expose signed URLs or source metadata.
            gallery.push(json!({"mediaType":item["mediaType"],"extension":item["extension"],"width":item["width"],"height":item["height"],"title":item["title"],"creator":item["creator"]}));
        }
    });
    let reply = native::stream_unified_analysis(&req, &mut frames, cancel, &Default::default())
        .map_err(|e| safe_error("Analysis", &e))?;
    if cancel.load(Ordering::Acquire) {
        return Err("Analysis cancelled".into());
    }
    let y = &reply["result"]["yt-dlp"];
    let g = &reply["result"]["gallery-dl"];
    if y["status"] != "found" || y["info"]["itemCount"] != 1 {
        video = None;
    }
    if g["status"] != "found"
        || g["info"]["sourceScope"] != "single-post"
        || g["info"]["extractorPostCount"] != 1
    {
        gallery.clear();
    }
    if gallery.is_empty() && video.is_none() {
        if y["status"] == "collection" || g["status"] == "found" || y["status"] == "found" {
            return Err("Supply an individual media or single-post URL".into());
        }
        let mut errors = Vec::new();
        for (name, tool) in [("yt-dlp", y), ("gallery-dl", g)] {
            if tool["status"] == "unavailable" {
                errors.push(format!("{name} not installed or unavailable"))
            } else if let Some(msg) = tool["info"]["message"].as_str() {
                errors.push(safe_error(name, msg))
            } else if tool["status"] == "notFound" {
                errors.push(format!("{name}: no media"))
            }
        }
        return Err(if errors.is_empty() {
            "No supported media found".into()
        } else {
            errors.join(". ")
        });
    }
    let use_gallery = video.is_none()
        || gallery.len() > 1
        || gallery
            .iter()
            .any(|m| matches!(m["mediaType"].as_str(), Some("photo" | "image")));
    let mut result=video.unwrap_or_else(||json!({"title":gallery[0]["title"],"creator":gallery[0]["creator"],"formats":[],"subtitles":[],"chapters":[]}));
    result["backend"] = json!(if use_gallery { "g" } else { "y" });
    if !gallery.is_empty() {
        result["galleryMediaCount"] = json!(gallery.len());
        result["galleryItems"] = Value::Array(gallery);
    }
    Ok(result)
}
