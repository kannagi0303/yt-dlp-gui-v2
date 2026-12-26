//! Page defaults only. The picker and download request still use concrete IDs.
use crate::format_solver::{FormatOption, MediaKind};

pub(super) const DEFAULT: &str = "bv*+ba/b";

/// Interpret the fixed selector over a worst-to-best ranking. Leave other
/// expressions unsupported until there is a UI for configuring them.
pub(super) fn select<'a>(
    formats: &'a [FormatOption],
    ranking: &[usize],
    selector: &str,
) -> Option<(&'a FormatOption, &'a FormatOption)> {
    match selector {
        DEFAULT => {
            let best = ranking.iter().rev().map(|&i| &formats[i]);
            let video = best
                .clone()
                .find(|f| matches!(f.kind, MediaKind::Video | MediaKind::Muxed))?;
            if let Some(audio) = best.clone().find(|f| f.kind == MediaKind::Audio) {
                // yt-dlp's single-audio merge retains the first audio stream.
                return Some((video, if video.is_muxed { video } else { audio }));
            }
            // /b. Incomplete single-stream pages use the existing Host fallback.
            let muxed = best.into_iter().find(|f| f.is_muxed)?;
            Some((muxed, muxed))
        }
        _ => None,
    }
}
