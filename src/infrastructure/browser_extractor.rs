//! Per-URL routing hints from the extension. Never use them as command arguments.
use serde::Deserialize;
use serde_json::Value;

use super::yt_dlp_source_analysis::YtSourceScope;

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub(super) struct BrowserRecognition {
    url: String,
    pub yt: Option<YtHint>,
    pub gallery: Option<GalleryHint>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub(super) struct YtHint {
    pub source_scope: YtSourceScope,
    pub working: Option<bool>,
    pub approximate: bool,
}

#[derive(Default, Deserialize)]
#[serde(deny_unknown_fields)]
pub(super) struct GalleryHint {
    pub name: String,
    pub key: Option<String>,
    pub delegated: bool,
    pub approximate: bool,
}

impl BrowserRecognition {
    pub fn read(request: &Value, url: &str) -> Result<Option<Self>, String> {
        let Some(value) = request.get("extractorRecognition") else {
            return Ok(None);
        };
        let result: Self = serde_json::from_value(value.clone())
            .map_err(|_| "Invalid browser extractor recognition.".to_owned())?;
        if result.url != url
            || result.gallery.as_ref().is_some_and(|hint| {
                invalid_identity(&hint.name) || hint.key.as_deref().is_some_and(invalid_identity)
            })
        {
            return Err(
                "Browser extractor recognition does not match the requested URL or identity."
                    .into(),
            );
        }
        Ok(Some(result))
    }
}

fn invalid_identity(value: &str) -> bool {
    value.trim().is_empty() || value.len() > 256 || value.chars().any(char::is_control)
}

pub(super) fn yt_scope(request: &Value, url: &str) -> Result<YtSourceScope, String> {
    match BrowserRecognition::read(request, url)? {
        Some(match_result) => Ok(match_result
            .yt
            .filter(|hint| !hint.approximate)
            .map_or(YtSourceScope::Unknown, |hint| hint.source_scope)),
        None => super::yt_dlp_source_analysis::local_source_scope(url),
    }
}

pub(super) fn gallery_hint(request: &Value, url: &str) -> Result<GalleryHint, String> {
    if let Some(match_result) = BrowserRecognition::read(request, url)? {
        return Ok(match_result.gallery.unwrap_or_default());
    }
    #[cfg(feature = "desktop")]
    {
        let name = super::extractor_index::matching_gallery_extractor(url)?.unwrap_or_default();
        let (_, metadata) = super::extractor_index::matching_extractor_metadata(url)?;
        let delegated = metadata.as_ref().is_some_and(|meta| {
            meta.details.get("basis").and_then(Value::as_str) == Some("upstream-dispatch")
                && meta.details.get("postRange").and_then(Value::as_str) == Some("delegated")
        });
        Ok(GalleryHint {
            name,
            key: metadata.map(|meta| meta.key),
            delegated,
            approximate: false,
        })
    }
    #[cfg(not(feature = "desktop"))]
    Err("Update the browser extension to supply gallery extractor recognition.".into())
}
