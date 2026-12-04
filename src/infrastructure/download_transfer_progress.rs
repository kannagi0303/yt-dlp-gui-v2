//! Shared yt-dlp transfer parsing and stream routing for desktop and Native Host.
use super::{DownloadRequest, DownloadTargetKind};
use super::download_progress_format::{normalize_progress_bytes, normalize_progress_speed};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) enum DownloadProgressSlot {
    Video,
    Audio,
    Subtitle,
    Both,
}

#[derive(Clone, Debug, Default)]
pub(crate) struct DownloadProgressDetail {
    pub downloaded: Option<String>,
    pub total: Option<String>,
    pub speed: Option<String>,
    pub elapsed: Option<String>,
    pub eta: Option<String>,
    // Keep the original formatted template ETA for Native without changing desktop detail text.
    pub eta_display: Option<String>,
    pub connections: Option<String>,
    pub frame: Option<String>,
    pub fps: Option<String>,
    pub time: Option<String>,
}

#[derive(Clone)]
pub(crate) struct DownloadProgressContext {
    target_kind: DownloadTargetKind,
    video_selector: String,
    audio_selector: String,
    shared_av_progress: bool,
    format_selector: String,
    section_duration_seconds: Option<f32>,
}

impl DownloadProgressContext {
    pub(crate) fn new(request: &DownloadRequest) -> Self {
        Self {
            target_kind: request.target_kind,
            video_selector: request.video_selector.clone(),
            audio_selector: request.audio_selector.clone(),
            shared_av_progress: request.target_kind == DownloadTargetKind::Normal
                && request.is_muxed_video,
            format_selector: request.format_selector.clone(),
            section_duration_seconds: parse_section_duration_seconds(
                &request.download_section_args,
            ),
        }
    }

    pub(crate) fn initial_slot(&self) -> DownloadProgressSlot {
        match self.target_kind {
            DownloadTargetKind::Normal => {
                if self.shared_av_progress {
                    DownloadProgressSlot::Both
                } else {
                    DownloadProgressSlot::Video
                }
            }
            DownloadTargetKind::Video => DownloadProgressSlot::Video,
            DownloadTargetKind::Audio => DownloadProgressSlot::Audio,
            DownloadTargetKind::Subtitle => DownloadProgressSlot::Subtitle,
        }
    }
}

impl DownloadProgressContext {
    /// Both output pipes must use the same current slot for one child process.
    pub(crate) fn parse_line(
        &self,
        line: &str,
        current_slot: &mut DownloadProgressSlot,
        mut emit: impl FnMut(DownloadProgressSlot, f32, Option<DownloadProgressDetail>),
    ) {
        if let Some(slot) = detect_download_slot(line, self) {
            *current_slot = slot;
            emit(slot, 1.0, None);
        }

        if let Some(progress) = parse_yt_dlp_progress_detail(line) {
            let slot = if progress.format_id.is_some() {
                match download_slot_for_format_id(progress.format_id.as_deref(), self) {
                    Some(slot) => {
                        *current_slot = slot;
                        slot
                    }
                    None if self.target_kind == DownloadTargetKind::Subtitle => {
                        DownloadProgressSlot::Subtitle
                    }
                    None => {
                        // yt-dlp may report auxiliary downloads such as subtitles or thumbnails
                        // with format_id=NA. Those tiny files can hit 100% before the real
                        // video/audio streams start, so never let them advance the media rows.
                        return;
                    }
                }
            } else {
                *current_slot
            };
            emit(slot, progress.percent, progress.detail);
            return;
        }

        if let Some(progress) = crate::infrastructure::aria2_progress::parse_aria2_progress(line) {
            emit(*current_slot,
                progress.percent,
                Some(DownloadProgressDetail {
                    downloaded: Some(progress.downloaded),
                    total: Some(progress.total),
                    speed: Some(progress.speed),
                    eta: progress.eta,
                    connections: Some(progress.connections),
                    ..Default::default()
                }));
            return;
        }

        let progress = parse_default_yt_dlp_progress_percent(line)
            .map(|percent| (percent, None))
            .or_else(|| parse_ffmpeg_section_progress_detail(line, self.section_duration_seconds));

        if let Some((percent, detail)) = progress {
            emit(*current_slot, percent, detail);
        }
    }
}

fn download_slot_for_format_id(
    format_id: Option<&str>,
    context: &DownloadProgressContext,
) -> Option<DownloadProgressSlot> {
    let format_id = format_id
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .filter(|value| !matches!(*value, "NA" | "N/A" | "None" | "none" | "null"))?;

    let video_selector = context.video_selector.trim();
    let audio_selector = context.audio_selector.trim();

    if context.shared_av_progress
        && (!video_selector.is_empty() && format_id == video_selector
            || !audio_selector.is_empty() && format_id == audio_selector
            || format_selector_contains_id(&context.format_selector, format_id))
    {
        return Some(DownloadProgressSlot::Both);
    }
    if context.target_kind == DownloadTargetKind::Normal
        && split_explicit_av_format_selector(&context.format_selector).is_some()
        && format_id == context.format_selector.trim()
    {
        return Some(DownloadProgressSlot::Both);
    }
    if !video_selector.is_empty() && format_id == video_selector {
        return Some(DownloadProgressSlot::Video);
    }
    if !audio_selector.is_empty() && format_id == audio_selector {
        return Some(DownloadProgressSlot::Audio);
    }

    if video_selector.is_empty() && audio_selector.is_empty() {
        return fallback_slot_for_generic_selector(context.target_kind);
    }

    // Keep progress routing resilient even if the display selectors and the exact
    // yt-dlp format selector drift apart. The command may still be an explicit
    // split selector such as "313+251", and yt-dlp reports those concrete ids in
    // the progress template. In that case, the first selector is the video side
    // and the second selector is the audio side.
    if let Some((video_id, audio_id)) = split_explicit_av_format_selector(&context.format_selector)
    {
        if format_id == video_id {
            return Some(DownloadProgressSlot::Video);
        }
        if format_id == audio_id {
            return Some(DownloadProgressSlot::Audio);
        }
    }

    None
}

fn fallback_slot_for_generic_selector(
    target_kind: DownloadTargetKind,
) -> Option<DownloadProgressSlot> {
    match target_kind {
        DownloadTargetKind::Normal => Some(DownloadProgressSlot::Both),
        DownloadTargetKind::Video => Some(DownloadProgressSlot::Video),
        DownloadTargetKind::Audio => Some(DownloadProgressSlot::Audio),
        DownloadTargetKind::Subtitle => None,
    }
}

fn split_explicit_av_format_selector(selector: &str) -> Option<(&str, &str)> {
    let mut parts = selector
        .split('+')
        .map(str::trim)
        .filter(|part| !part.is_empty())
        .map(primary_format_selector_token);
    let video = parts.next()?;
    let audio = parts.next()?;
    if parts.next().is_some() || video.is_empty() || audio.is_empty() {
        return None;
    }
    Some((video, audio))
}

fn format_selector_contains_id(selector: &str, format_id: &str) -> bool {
    selector
        .split('+')
        .map(str::trim)
        .map(primary_format_selector_token)
        .any(|part| part == format_id)
}

fn primary_format_selector_token(selector: &str) -> &str {
    selector.split('/').next().unwrap_or(selector).trim()
}

fn detect_download_slot(
    line: &str,
    context: &DownloadProgressContext,
) -> Option<DownloadProgressSlot> {
    if !line.starts_with("[download] Destination:") {
        return None;
    }
    if context.shared_av_progress {
        return Some(DownloadProgressSlot::Both);
    }
    if context.target_kind == DownloadTargetKind::Audio {
        return Some(DownloadProgressSlot::Audio);
    }
    if context.target_kind == DownloadTargetKind::Video {
        return Some(DownloadProgressSlot::Video);
    }
    if context.target_kind == DownloadTargetKind::Subtitle {
        return Some(DownloadProgressSlot::Subtitle);
    }

    if line.contains(&format!(".f{}.", context.video_selector)) {
        return Some(DownloadProgressSlot::Video);
    }
    if line.contains(&format!(".f{}.", context.audio_selector)) {
        return Some(DownloadProgressSlot::Audio);
    }
    if context.target_kind == DownloadTargetKind::Normal {
        return Some(DownloadProgressSlot::Both);
    }
    None
}

struct ParsedYtDlpProgress {
    format_id: Option<String>,
    percent: f32,
    detail: Option<DownloadProgressDetail>,
}

fn parse_yt_dlp_progress_detail(line: &str) -> Option<ParsedYtDlpProgress> {
    if !line.starts_with("[yt-dlp],") && !line.starts_with("[direct-subtitle],") {
        return None;
    }

    let fields = line.split(',').skip(1).map(str::trim).collect::<Vec<_>>();
    let (format_id, percent_index) = parse_progress_template_format_field(&fields)?;

    let percent_text = fields.get(percent_index).copied().unwrap_or_default();
    let eta_text = fields.get(percent_index + 1).copied().unwrap_or_default();
    let downloaded_text = fields.get(percent_index + 2).copied().unwrap_or_default();
    let total_text = fields.get(percent_index + 3).copied().unwrap_or_default();
    let speed_text = fields.get(percent_index + 4).copied().unwrap_or_default();
    let elapsed_text = fields.get(percent_index + 5).copied().unwrap_or_default();

    let percent = parse_progress_percent_text(percent_text)?;
    let elapsed =
        normalize_progress_text(elapsed_text).or_else(|| normalize_progress_text(eta_text));
    let detail = DownloadProgressDetail {
        downloaded: normalize_progress_bytes(downloaded_text),
        total: normalize_progress_bytes(total_text),
        speed: normalize_progress_speed(speed_text),
        elapsed,
        eta_display: normalize_progress_text(eta_text),
        ..Default::default()
    };

    Some(ParsedYtDlpProgress {
        format_id,
        percent,
        detail: Some(detail),
    })
}

fn parse_progress_template_format_field(fields: &[&str]) -> Option<(Option<String>, usize)> {
    let first = fields.first().copied()?;

    // Normal video downloads include an explicit format-id field:
    // [yt-dlp],%(info.format_id)s,%(progress._percent_str)s,...
    // Format ids are often numeric (313, 251, ...), so do not detect the
    // presence of the field by checking whether the first token parses as a
    // number. That misreads format id 313 as 313% and immediately fills the UI
    // progress bar. The older audio-only template has one fewer field and starts
    // directly with the percent text.
    if fields.len() >= 7 {
        return Some((Some(first.to_owned()), 1));
    }

    Some((None, 0))
}

fn parse_progress_percent_text(value: &str) -> Option<f32> {
    value.trim().trim_end_matches('%').parse::<f32>().ok()
}

fn parse_default_yt_dlp_progress_percent(line: &str) -> Option<f32> {
    let body = line.strip_prefix("[download]")?.trim_start();
    if body.starts_with("Destination:") {
        return None;
    }

    body.split_whitespace()
        .find_map(|part| part.trim().strip_suffix('%'))
        .and_then(|value| value.parse::<f32>().ok())
}

fn parse_ffmpeg_section_progress_detail(
    line: &str,
    duration_seconds: Option<f32>,
) -> Option<(f32, Option<DownloadProgressDetail>)> {
    let time_text = line
        .split_whitespace()
        .find_map(|part| part.strip_prefix("time="))?;
    let elapsed = parse_progress_timestamp_seconds(time_text)?;
    let duration = duration_seconds?;
    if duration <= 0.0 {
        return None;
    }

    let detail = DownloadProgressDetail {
        downloaded: extract_ffmpeg_value(line, "size=").map(str::to_owned),
        speed: extract_ffmpeg_value(line, "bitrate=").map(str::to_owned),
        frame: extract_ffmpeg_value(line, "frame=").map(str::to_owned),
        fps: extract_ffmpeg_value(line, "fps=").map(str::to_owned),
        time: Some(time_text.to_owned()),
        ..Default::default()
    };

    Some((
        ((elapsed / duration) * 100.0).clamp(1.0, 99.0),
        Some(detail),
    ))
}

fn extract_ffmpeg_value<'a>(line: &'a str, prefix: &str) -> Option<&'a str> {
    line.split_whitespace()
        .find_map(|part| part.trim().strip_prefix(prefix))
        .filter(|value| !value.trim().is_empty() && *value != "N/A")
}

fn normalize_progress_text(value: &str) -> Option<String> {
    let value = value.trim();
    if value.is_empty() || matches!(value, "NA" | "N/A" | "Unknown" | "unknown") {
        None
    } else {
        Some(value.to_owned())
    }
}

fn parse_section_duration_seconds(download_sections: &[String]) -> Option<f32> {
    if download_sections.is_empty() {
        return None;
    }

    download_sections.iter().try_fold(0.0, |total, section| {
        let section = section.trim().strip_prefix('*')?;
        let (start, end) = section.split_once('-')?;
        let start = parse_progress_timestamp_seconds(start.trim())?;
        let end = parse_progress_timestamp_seconds(end.trim())?;
        (end > start).then_some(total + end - start)
    })
}

fn parse_progress_timestamp_seconds(value: &str) -> Option<f32> {
    let mut parts = value.split(':').collect::<Vec<_>>();
    if parts.len() > 3 || parts.is_empty() {
        return None;
    }
    while parts.len() < 3 {
        parts.insert(0, "0");
    }

    let hours = parts[0].parse::<f32>().ok()?;
    let minutes = parts[1].parse::<f32>().ok()?;
    let seconds = parts[2].parse::<f32>().ok()?;
    Some(hours * 3600.0 + minutes * 60.0 + seconds)
}
