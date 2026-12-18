//! Shared export dialog filters and target validation; no desktop UI dependency.
use std::path::{PathBuf};
use super::DownloadTargetKind;

pub(crate) fn add_export_filters(dialog: rfd::FileDialog, kind: DownloadTargetKind, preferred_extension: Option<&str>) -> rfd::FileDialog {
    match kind {
        DownloadTargetKind::Video => dialog
            .add_filter(".mp4", &["mp4"])
            .add_filter(".mkv", &["mkv"])
            .add_filter(".webm", &["webm"])
            .add_filter(".mov", &["mov"])
            .add_filter(".flv", &["flv"]),
        DownloadTargetKind::Audio => {
            add_audio_export_filters(dialog, preferred_extension)
        }
        DownloadTargetKind::Subtitle if preferred_extension == Some("json") => {
            dialog.add_filter(".json", &["json"])
        }
        DownloadTargetKind::Subtitle => dialog
            .add_filter(".srt", &["srt"])
            .add_filter(".vtt", &["vtt"])
            .add_filter(".ass", &["ass"])
            .add_filter(".ssa", &["ssa"])
            .add_filter(".lrc", &["lrc"])
            .add_filter(".ttml", &["ttml"])
            .add_filter(".dfxp", &["dfxp"])
            .add_filter(".json3", &["json3"])
            .add_filter(".srv3", &["srv3"])
            .add_filter(".srv2", &["srv2"])
            .add_filter(".srv1", &["srv1"]),
        DownloadTargetKind::Normal => dialog,
    }

}

const AUDIO_EXPORT_EXTENSIONS: [&str; 8] =
    ["mp3", "m4a", "flac", "wav", "opus", "aac", "vorbis", "alac"];

fn ordered_audio_export_extensions(preferred_extension: Option<&str>) -> Vec<&'static str> {
    let preferred = preferred_extension
        .map(str::trim)
        .filter(|value| !value.is_empty());
    let mut extensions = Vec::with_capacity(AUDIO_EXPORT_EXTENSIONS.len());
    if let Some(preferred) = preferred {
        if let Some(extension) = AUDIO_EXPORT_EXTENSIONS
            .iter()
            .copied()
            .find(|extension| extension.eq_ignore_ascii_case(preferred))
        {
            extensions.push(extension);
        }
    }
    for extension in AUDIO_EXPORT_EXTENSIONS {
        if !extensions
            .iter()
            .any(|existing| existing.eq_ignore_ascii_case(extension))
        {
            extensions.push(extension);
        }
    }
    extensions
}

fn add_audio_export_filters(
    mut dialog: rfd::FileDialog,
    preferred_extension: Option<&str>,
) -> rfd::FileDialog {
    for extension in ordered_audio_export_extensions(preferred_extension) {
        dialog = dialog.add_filter(format!(".{extension}"), &[extension]);
    }
    dialog
}

pub(crate) fn normalize_export_target_path(path: &str, default_extension: Option<&str>) -> String {
    let trimmed = path.trim();
    let mut target = PathBuf::from(trimmed);
    let has_extension = target
        .extension()
        .and_then(|value| value.to_str())
        .is_some_and(|value| !value.trim().is_empty());
    if !has_extension {
        if let Some(extension) = default_extension.filter(|value| !value.trim().is_empty()) {
            target.set_extension(extension);
        }
    }
    target.display().to_string()
}

pub(crate) fn normalized_export_extension(value: &str) -> Option<String> {
    let trimmed = value.trim().trim_start_matches('.').to_ascii_lowercase();
    if trimmed.is_empty() {
        None
    } else {
        Some(trimmed)
    }
}

// Chat replay is a JSON stream, never a convertible caption track.
pub(crate) fn subtitle_default_extension(language: &str) -> &'static str {
    if language.eq_ignore_ascii_case("live_chat") { "json" } else { "srt" }
}

pub(crate) fn validate_subtitle_extension(language: Option<&str>, extension: &str) -> Result<(), String> {
    if language.map(subtitle_default_extension) == Some("json") {
        return if extension == "json" {
            Ok(())
        } else {
            Err("Live chat requires a .json file.".to_owned())
        };
    }
    validate_export_extension(DownloadTargetKind::Subtitle, extension)
}

pub(crate) fn validate_export_extension(
    kind: DownloadTargetKind,
    extension: &str,
) -> Result<(), String> {
    let valid = match kind {
        DownloadTargetKind::Video => matches!(extension, "mkv" | "mp4" | "webm" | "mov" | "flv"),
        DownloadTargetKind::Audio => {
            matches!(
                extension,
                "opus" | "aac" | "m4a" | "mp3" | "vorbis" | "alac" | "flac" | "wav"
            )
        }
        DownloadTargetKind::Subtitle => {
            matches!(
                extension,
                "srt"
                    | "vtt"
                    | "ass"
                    | "ssa"
                    | "lrc"
                    | "ttml"
                    | "dfxp"
                    | "srv1"
                    | "srv2"
                    | "srv3"
                    | "json3"
            )
        }
        DownloadTargetKind::Normal => true,
    };
    if valid {
        Ok(())
    } else {
        Err(match kind {
            DownloadTargetKind::Video => "Could not determine the video file extension.".to_owned(),
            DownloadTargetKind::Audio => "Could not determine the audio file extension.".to_owned(),
            DownloadTargetKind::Subtitle => {
                "Could not determine the subtitle file extension.".to_owned()
            }
            DownloadTargetKind::Normal => String::new(),
        })
    }
}
