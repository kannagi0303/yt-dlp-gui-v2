//! Native adapter for the desktop ExportMedia worker. The selected output
//! path comes only from the native Save As dialog, never from a web request.
use super::*;
use crate::download_worker::{DownloadEvent, run_download_worker};
use crate::domain::WorkflowKind;
use crate::infrastructure::{download_workspace::DeliveryConflictDecision, export_dialog};
use std::sync::{Mutex, mpsc};

pub(super) fn stream_track_export(
    request: &Value, writer: &mut impl Write, cancelled: &Arc<AtomicBool>, owner: &NativeUseOwner,
) -> Result<Value, String> {
    let kind = match request["exportKind"].as_str() {
        Some("video") => DownloadTargetKind::Video,
        Some("audio") => DownloadTargetKind::Audio,
        Some("subtitle") => DownloadTargetKind::Subtitle,
        _ => return Err("Invalid track export kind.".into()),
    };
    let url = validated_url(&request["url"])?.to_owned();
    let video_selector = string_field(request, "videoFormatId");
    let audio_selector = string_field(request, "audioFormatId");
    let recommended = request["useRecommendedFormat"] == true;
    let selector = match kind {
        DownloadTargetKind::Video if recommended => "bestvideo*[vcodec!=none]/bestvideo/best[vcodec!=none]/best".to_owned(),
        DownloadTargetKind::Audio if recommended => "bestaudio/best[acodec!=none]".to_owned(),
        DownloadTargetKind::Video => video_selector.clone(),
        DownloadTargetKind::Audio => audio_selector.clone(),
        _ => String::new(),
    };
    if kind != DownloadTargetKind::Subtitle && selector.trim().is_empty() {
        return Err("Select a format before exporting.".into());
    }
    // Bound input size and reject malformed control characters. Keep extractor
    // format IDs compatible with the desktop selection path.
    if [&video_selector, &audio_selector].iter().any(|id| id.len() > 512 || id.chars().any(|c| c.is_control())) {
        return Err("Invalid track format ID.".into());
    }
    let subtitle_lang = if kind == DownloadTargetKind::Subtitle {
        Some(validated_subtitle_language(request)?.ok_or("Choose subtitles before exporting.")?)
    } else { None };
    let sections = if kind == DownloadTargetKind::Subtitle { Vec::new() }
        else { validated_browser_download_section_args(request)? };
    let (config, mut tools) = AppConfig::load_runtime_with_cache()?;
    let language = config.language.resolve();
    let allow_anonymous = crate::infrastructure::browser_native_cookies::shared_source_allows_anonymous_youtube_clients(&tools, config.use_browser_cookies, &url)?;
    apply_browser_youtube_format_coverage(&mut tools, &url, allow_anonymous, true);
    tools.validate_yt_dlp_available()?;
    tools.validate_cookie_setup(config.use_browser_cookies)?;
    tools.snapshot_managed_download_config()?;
    if !sections.is_empty() && tools.effective_config_owns_download_sections() {
        return Err("The active yt-dlp config already controls download sections.".into());
    }
    let preferred = export_dialog::normalized_export_extension(&string_field(request, "preferredExtension"))
        .filter(|ext| export_dialog::validate_export_extension(kind, ext).is_ok())
        .unwrap_or_else(|| match kind {
            DownloadTargetKind::Audio => "m4a", DownloadTargetKind::Subtitle => "srt", _ => "mkv",
        }.to_owned());
    let name = browser_download_file_name(request, None);
    let mut dialog = rfd::FileDialog::new().set_file_name(format!("{name}.{preferred}"));
    if let Ok(directory) = configured_download_directory(&config) { dialog = dialog.set_directory(directory); }
    let dialog = export_dialog::add_export_filters(dialog, kind, Some(&preferred));
    if cancelled.load(Ordering::Acquire) { return Ok(json!({"event":"stopped"})); }
    let Some(path) = dialog.save_file() else { return Ok(json!({"event":"stopped", "dialogDismissed":true})); };
    if cancelled.load(Ordering::Acquire) { return Ok(json!({"event":"stopped"})); }
    let target = export_dialog::normalize_export_target_path(&path.to_string_lossy(), Some(&preferred));
    let ext = Path::new(&target).extension().and_then(|v| v.to_str())
        .and_then(export_dialog::normalized_export_extension).ok_or("Specify a file extension.")?;
    export_dialog::validate_export_extension(kind, &ext)?;
    let thumbnail = browser_thumbnail_mode(request, config.thumbnail_mode)?;
    let (aria2, _) = browser_use_aria2(request, config.use_aria2)?;
    let upload_date = string_field(request, "uploadDate");
    let request = DownloadRequest {
        target_kind: kind, url, playlist_index: recommended.then_some(1), format_selector: selector,
        video_selector, audio_selector, is_muxed_video: false,
        video_ext: string_field(request, "videoExt"), audio_ext: string_field(request, "audioExt"),
        merge_output_container: None, output_extension_override: None, upload_date,
        subtitle_lang, subtitle_ext: if kind == DownloadTargetKind::Subtitle { ext } else { String::new() },
        subtitle_source_ext: String::new(), subtitle_url: None,
        write_auto_subs: kind == DownloadTargetKind::Subtitle && request["subtitleAutomatic"].as_bool().unwrap_or(false),
        subtitle_is_auto_translated: kind == DownloadTargetKind::Subtitle && request["subtitleAutoTranslated"].as_bool().unwrap_or(false), write_subtitles: false, embed_subtitles: false,
        write_chapters: false, embed_chapters: false,
        write_thumbnail: kind == DownloadTargetKind::Video && thumbnail.writes(),
        embed_thumbnail: kind == DownloadTargetKind::Video && thumbnail.embeds(),
        use_cookies: config.use_browser_cookies, use_aria2: kind != DownloadTargetKind::Subtitle && aria2 && tools.aria2_is_available(),
        emit_json: false, output_path: Some(target), output_dir: String::new(), file_name: String::new(),
        download_section_args: sections,
    };
    write_response(&mut *writer, &NativeResponse { ok: true, message: "Export started", data: Some(json!({"event":"started", "protocol":host_protocol_info()})) })?;
    let (tx, rx) = mpsc::channel();
    let child = Arc::new(Mutex::new(None));
    let worker_cancel = Arc::clone(cancelled);
    let trace = crate::infrastructure::operation_diagnostics::current_trace();
    let worker = thread::Builder::new().name("native-track-export".into()).spawn(move || {
        let _trace = crate::infrastructure::operation_diagnostics::enter(&trace);
        run_download_worker(tools, request, 1, 1, WorkflowKind::ExportMedia, None, None, None, tx, child, worker_cancel, true)
    }).map_err(|e| format!("Could not start export worker: {e}"))?;
    let mut terminal = None;
    let mut response_error = None;
    for event in rx {
        match event {
            DownloadEvent::Progress { slot, percent, detail, .. } => {
                if response_error.is_none() && !cancelled.load(Ordering::Acquire) {
                    if let Some(data) = browser_transfer_progress_event(slot, percent, detail) {
                        if let Err(error) = write_response(&mut *writer, &NativeResponse { ok: true, message: "Exporting", data: Some(data) }) {
                            response_error = Some(error);
                            cancelled.store(true, Ordering::Release);
                            crate::infrastructure::force_cleanup_tracked_processes();
                        }
                    }
                }
            }
            DownloadEvent::DeliveryConflict { pairs, can_replace, response, .. } => {
                let decision = if cancelled.load(Ordering::Acquire) || response_error.is_some() { DeliveryConflictDecision::Cancel }
                else {
                    // The shared delivery engine validates replacement again
                    // at commit. Never infer authorization from Save As alone.
                    let messages = crate::i18n::Messages::live(language, || {});
                    let paths = pairs.iter().map(|p| p.destination.path.display().to_string()).collect::<Vec<_>>().join("\n");
                    let dialog = rfd::MessageDialog::new().set_title(messages.text("delivery_conflict.title")).set_level(rfd::MessageLevel::Warning);
                    let replace = messages.text("delivery_conflict.replace");
                    let rename = messages.text("delivery_conflict.keep_both");
                    let cancel = messages.text("options.cancel");
                    if can_replace {
                        match dialog.set_description(format!("{paths}\n\n{}\n\nYes: {replace}\nNo: {rename}\nCancel: {cancel}", messages.text("delivery_conflict.replace_body"))).set_buttons(rfd::MessageButtons::YesNoCancel).show() {
                            rfd::MessageDialogResult::Yes => DeliveryConflictDecision::Replace,
                            rfd::MessageDialogResult::No => DeliveryConflictDecision::KeepBoth,
                            _ => DeliveryConflictDecision::Cancel,
                        }
                    } else {
                        match dialog.set_description(format!("{paths}\n\n{}\n\nOK: {rename}\nCancel: {cancel}", messages.text("delivery_conflict.body"))).set_buttons(rfd::MessageButtons::OkCancel).show() {
                            rfd::MessageDialogResult::Ok => DeliveryConflictDecision::KeepBoth,
                            _ => DeliveryConflictDecision::Cancel,
                        }
                    }
                };
                let _ = response.send(decision);
            }
            DownloadEvent::Finished(result) => terminal = Some(result),
            _ => {}
        }
    }
    let completed_use = worker.join().map_err(|_| "Export worker panicked.".to_owned())?;
    if let Some(error) = response_error { return Err(error); }
    let result = terminal.ok_or("Export worker did not return a result.")?;
    match result.result {
        Ok(path) if result.delivery_committed => {
            owner.record(completed_use);
            Ok(json!({"event":"complete", "outputPath":path}))
        }
        Ok(_) => Err("Export delivery was not committed.".into()),
        Err(error) if error == DELIVERY_CANCELLED => Ok(json!({"event":"stopped"})),
        Err(error) => Err(error),
    }
}
