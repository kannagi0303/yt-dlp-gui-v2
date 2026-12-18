use std::fs;
use std::io::BufReader;
use std::path::{Path, PathBuf};
use std::process::{Child, Stdio};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::mpsc;
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::{Duration, SystemTime, UNIX_EPOCH};

use serde_json::Value;

use super::post_process_worker::{PostProcessEvent, POST_PROCESS_CANCELLED_MESSAGE, run_output_conversion_attempt};
use crate::infrastructure::TranscodeIntentSettings;
pub(super) use crate::infrastructure::download_transfer_progress::{DownloadProgressDetail, DownloadProgressSlot};
use crate::infrastructure::download_transfer_progress::DownloadProgressContext;
use super::download_resilience::{
    DownloadAttemptContext, DownloadAttemptFailure, DownloadErrorKind, DownloadResiliencePolicy,
    RecoveryDecision,
};
use crate::domain::GalleryDownloadArtifact;
use crate::infrastructure::download_workspace::{DownloadWorkspace, DeliveryBatch, DeliveryConflictDecision, DeliveryConflictPair, PendingDeliveryIntent, resolve_pending_record, DELIVERY_CANCELLED};
use crate::domain::{QueueItemId, WorkflowKind, WorkflowRunId};
use crate::infrastructure::{
    DownloadRequest, DownloadTargetKind, FileTimeMode, PreparedDownload,
    ToolPaths, configure_background_command, humanize_yt_dlp_error, 
};

pub(super) const DOWNLOAD_CANCELLED_MESSAGE: &str = DELIVERY_CANCELLED;

// Keep all actual primary events until delivery; the existing queue UI still
// stores a representative path, not an inferred inventory.
struct DownloadAttemptOutput {
    representative: String,
    primary_paths: Vec<PathBuf>,
}

impl DownloadAttemptOutput {
    fn subtitle(representative: String) -> Self {
        Self { representative, primary_paths: Vec::new() }
    }
}

pub(super) struct DownloadResult {
    pub item_id: QueueItemId,
    pub workflow_id: WorkflowRunId,
    pub workflow_kind: WorkflowKind,
    pub target_kind: DownloadTargetKind,
    pub result: Result<String, String>,
    /// True only when the managed delivery has already committed its output.
    pub delivery_committed: bool,
    /// Updated only for ordinary GUI media downloads.
    pub pending_delivery: Option<PathBuf>,
}

pub(super) enum DownloadEvent {
    Metadata {
        item_id: QueueItemId,
        json: Value,
    },
    GalleryArtifactPrepared {
        item_id: QueueItemId,
        workflow_id: WorkflowRunId,
        count: usize,
    },
    GalleryArtifact {
        item_id: QueueItemId,
        workflow_id: WorkflowRunId,
        artifact: GalleryDownloadArtifact,
    },
    GalleryPostCompleted {
        item_id: QueueItemId,
        workflow_id: WorkflowRunId,
    },
    GalleryProcessExited {
        item_id: QueueItemId,
        workflow_id: WorkflowRunId,
    },
    ToolCommandFinished {
        item_id: QueueItemId,
        workflow_id: WorkflowRunId,
        target_kind: DownloadTargetKind,
        command_line: String,
        success: bool,
        detail: Option<String>,
    },
    RecoveryStep {
        item_id: QueueItemId,
        workflow_id: WorkflowRunId,
        target_kind: DownloadTargetKind,
        action: String,
        detail: String,
        recover_previous_failure: bool,
        resolved_success: bool,
    },
    Progress {
        item_id: QueueItemId,
        workflow_id: WorkflowRunId,
        slot: DownloadProgressSlot,
        percent: f32,
        detail: Option<DownloadProgressDetail>,
    },
    DeliveryConflict {
        item_id: QueueItemId,
        workflow_id: WorkflowRunId,
        pairs: Vec<DeliveryConflictPair>,
        can_replace: bool,
        can_retain: bool,
        response: mpsc::Sender<DeliveryConflictDecision>,
    },
    ManagedPostProcessStarted { item_id: QueueItemId, workflow_id: WorkflowRunId },
    ManagedPostProcessStep(PostProcessEvent),
    Finished(DownloadResult),
}

fn emit_download_tool_finished(
    tx: &mpsc::Sender<DownloadEvent>,
    item_id: QueueItemId,
    workflow_id: WorkflowRunId,
    target_kind: DownloadTargetKind,
    command_line: String,
    success: bool,
    detail: Option<String>,
) {
    let _ = tx.send(DownloadEvent::ToolCommandFinished {
        item_id,
        workflow_id,
        target_kind,
        command_line,
        success,
        detail,
    });
}

/// Frozen GUI ownership and admission mode. Replay-only work must never
/// fall back to network download or retire a changed retained family.
pub(super) struct QueueDeliveryOwner {
    pub(super) owner: crate::domain::PersistentItemId,
    pub(super) record: Option<PathBuf>,
    pub(super) selection: Option<Value>,
    pub(super) replay_only: bool,
}

pub(super) fn run_download_worker(
    mut tool_paths: ToolPaths,
    request: DownloadRequest,
    item_id: QueueItemId,
    workflow_id: WorkflowRunId,
    workflow_kind: WorkflowKind,
    managed_post_process_settings: Option<TranscodeIntentSettings>,
    delivery_batch: Option<Arc<DeliveryBatch>>,
    queue_owner: Option<QueueDeliveryOwner>,
    tx: mpsc::Sender<DownloadEvent>,
    child_handle: Arc<Mutex<Option<Child>>>,
    cancel_requested: Arc<AtomicBool>,
    native_use: bool,
) -> Option<crate::infrastructure::passive_use_events::CompletedUse> {
    use crate::infrastructure::operation_diagnostics as journal;
    let _trace = journal::enter(&journal::current_trace());
    let mut diagnostic = journal::OperationSpan::start("desktop.download", serde_json::json!({}));
    let mut finish = |error: Option<&str>| {
        let status = match error {
            None => "completed",
            Some(DOWNLOAD_CANCELLED_MESSAGE) => "cancelled",
            Some(_) => "failed",
        };
        diagnostic.finish(status, serde_json::json!({"reason":error.and_then(journal::failure_reason)}));
    };
    let passive = crate::infrastructure::passive_use_events::UseScope::begin();
    let replay_only = queue_owner.as_ref().is_some_and(|owner| owner.replay_only);
    let mut retained_record = queue_owner.as_ref().and_then(|owner| owner.record.clone());
    let setup = tool_paths.snapshot_managed_download_config();
    let pending_intent = queue_owner.as_ref().map(|owner| PendingDeliveryIntent::new(
        owner.owner.clone(), &request, &tool_paths, managed_post_process_settings.as_ref(),
        owner.selection.as_ref()));
    let workspace_result = setup.and_then(|()| {
        if let Some(intent) = &pending_intent {
            if cancel_requested.load(Ordering::Acquire) { return Err(DELIVERY_CANCELLED.to_owned()); }
            if !replay_only {
                retained_record = resolve_pending_record(&tool_paths.effective_cache_root(),
                    &intent.owner, retained_record.as_deref())?;
            }
            if let Some(record) = &retained_record {
                let destination = tool_paths.managed_desktop_media_destination(&request)?;
                let destination = crate::infrastructure::runtime_paths::resolve_application_path(&destination)?;
                let current_root = tool_paths.effective_cache_root();
                if crate::infrastructure::runtime_paths::managed_cache_cleanup_root(&current_root)
                    .map_err(|e| e.to_string())?.is_some() {
                    // The destination must not be inside either the original
                    // retained cache or the currently selected disposable root.
                    tool_paths.verify_retained_delivery_destination(&destination)?;
                }
                if let Some((workspace, pending)) = DownloadWorkspace::reopen_pending(record, &intent.owner, Some(&destination))? {
                    if replay_only {
                        if pending.matches_queue_replay(intent) { return Ok((workspace, Some(pending))); }
                        return Err("Retained delivery settings changed; retry with normal download preparation.".into());
                    }
                    if pending.matches(intent) { return Ok((workspace, Some(pending))); }
                    // New content intent requires an independent attempt ID.
                    // Never let new yt-dlp writes touch the retained family.
                    workspace.discard_pending()?;
                    drop(workspace);
                }
                retained_record = None;
            }
        }
        if replay_only {
            return Err("Retained delivery is no longer available; retry download preparation.".into());
        }
        let workspace = if request.target_kind == DownloadTargetKind::Subtitle {
            request.output_path.as_deref()
                .ok_or_else(|| "Subtitle export has no destination.".to_owned())
                .and_then(|destination| DownloadWorkspace::create_subtitle(
                    &tool_paths.effective_cache_root(), Path::new(destination),
                ))
        } else {
            let destination_dir = tool_paths.managed_desktop_media_destination(&request);
            destination_dir.and_then(|destination| DownloadWorkspace::create_media(
                &tool_paths.effective_cache_root(), &destination,
            ))
        }?;
        Ok((workspace, None))
    });
    let (mut workspace, replay) = match workspace_result {
        Ok(workspace) => workspace,
        Err(error) => {
            finish(Some(&error));
            let _ = tx.send(DownloadEvent::Finished(DownloadResult {
                item_id, workflow_id, workflow_kind,
                target_kind: request.target_kind, result: Err(error), delivery_committed: false,
                pending_delivery: retained_record,
            }));
            return None;
        }
    };
    if let (Some(pending), Some(intent)) = (replay, pending_intent.as_ref()) {
        let actual = pending.actual();
        // Preserve the full original resolved launch spec on offline retry;
        // the offline preview is not extractor metadata and must not replace it.
        let original_intent = replay_only.then(|| pending.original_intent());
        let result = workspace.deliver_media_artifacts_with_conflict_decision(
            &pending.primary_paths, &actual, pending.sections(), &cancel_requested,
            |source| pending.name(source, &tool_paths, &request), delivery_batch.as_deref(), Some(original_intent.as_ref().unwrap_or(intent)),
            |pairs, can_replace, can_retain| request_delivery_conflict_decision(item_id, workflow_id, &tx, &cancel_requested, pairs, can_replace, can_retain));
        let pending_delivery = workspace.pending_record(&intent.owner);
        finish(result.as_ref().err().map(String::as_str));
        let delivery_committed = result.is_ok();
        drop(workspace);
        let _ = tx.send(DownloadEvent::Finished(DownloadResult {
            item_id, workflow_id, workflow_kind, target_kind: request.target_kind,
            result, delivery_committed, pending_delivery,
        }));
        // This branch ran no yt-dlp or post-processing tool. Do not report
        // it as a completed tool-use event for passive maintenance.
        return None;
    }
    eprintln!("[download] Managed workspace: {}", workspace.path().display());
    let policy = DownloadResiliencePolicy::default();
    let mut context = DownloadAttemptContext::new();
    let mut current_request = request.clone();

    let result = loop {
        let attempt = run_download_attempt(
            &tool_paths,
            &current_request,
            &workspace,
            item_id,
            workflow_id,
            tx.clone(),
            &child_handle,
            &cancel_requested,
            native_use,
        );

        let failure = match attempt {
            Ok(output_path) => break Ok(output_path),
            Err(failure) => failure,
        };

        if failure.kind == DownloadErrorKind::Cancelled {
            break Err(failure.message);
        }

        if should_log_subtitle_429_diagnostics(&current_request, &failure.message) {
            log_subtitle_429_diagnostics(&current_request, &failure.message);
        }

        let decision = policy.decide(
            failure.kind,
            &context,
            request_has_thumbnail(&current_request),
            !tool_paths.effective_config_owns_format() && format_fallback_request(&current_request).is_some(),
        );

        match decision {
            RecoveryDecision::RetryWithoutThumbnail { action, detail } => {
                eprintln!("[download] {action}: {}", failure.message);
                emit_recovery_step(
                    &tx,
                    item_id,
                    workflow_id,
                    current_request.target_kind,
                    action,
                    detail,
                    true,
                    false,
                );
                context.mark_thumbnail_retry();
                current_request.embed_thumbnail = false;
                current_request.write_thumbnail = false;
                if cancel_requested.load(Ordering::Relaxed) {
                    break Err(DOWNLOAD_CANCELLED_MESSAGE.to_owned());
                }
            }
            RecoveryDecision::RetryWithFormatFallback { action, detail } => {
                let Some(fallback_request) = format_fallback_request(&current_request) else {
                    break Err(failure.message);
                };
                eprintln!("[download] {action}: {}", failure.message);
                emit_recovery_step(
                    &tx,
                    item_id,
                    workflow_id,
                    current_request.target_kind,
                    action,
                    detail,
                    true,
                    false,
                );
                context.mark_format_fallback();
                current_request = fallback_request;
                if cancel_requested.load(Ordering::Relaxed) {
                    break Err(DOWNLOAD_CANCELLED_MESSAGE.to_owned());
                }
            }
            RecoveryDecision::LogOnly { action, detail } => {
                emit_recovery_step(
                    &tx,
                    item_id,
                    workflow_id,
                    current_request.target_kind,
                    action,
                    detail,
                    false,
                    false,
                );
                break Err(failure.message);
            }
            RecoveryDecision::DoNotRecover => break Err(failure.message),
        }
        if child_handle.lock().unwrap_or_else(|e| e.into_inner()).is_some() {
            break Err("Cannot retry while previous download process exit is unconfirmed.".to_owned());
        }
        if cancel_requested.load(Ordering::Relaxed) {
            break Err(DOWNLOAD_CANCELLED_MESSAGE.to_owned());
        }
        match workspace.fresh_attempt() {
            Ok(next) => {
                eprintln!("[download] Previous attempt superseded: {}", workspace.path().display());
                workspace = next;
            }
            Err(error) => break Err(error),
        }
    };

    let result = match result {
        Ok(output) => {
            // Only a confirmed complete ordinary GUI family with no further
            // conversion required may enter the retention path after Stop.
            let can_record_complete = pending_intent.is_some()
                && request.target_kind == DownloadTargetKind::Normal
                && managed_post_process_settings.is_none();
            if cancel_requested.load(Ordering::Relaxed) && !can_record_complete {
                eprintln!("[download] Cancelled; workspace retained: {}", workspace.path().display());
                Err(DOWNLOAD_CANCELLED_MESSAGE.to_owned())
            } else {
                let delivery = if request.target_kind == DownloadTargetKind::Subtitle {
                    workspace.deliver_subtitle(Path::new(&output.representative), &cancel_requested, |paths, can_replace| {
                        request_delivery_conflict_decision(item_id, workflow_id, &tx, &cancel_requested, paths, can_replace, false)
                    })
                } else {
                    complete_managed_media(&tool_paths, &current_request, managed_post_process_settings.as_ref(),
                        &workspace, output.primary_paths, item_id, workflow_id, &tx, &child_handle, &cancel_requested, delivery_batch.as_deref(), pending_intent.as_ref())
                };
                if delivery.is_err() {
                    eprintln!("[download] Delivery did not fully commit; workspace retained: {}", workspace.path().display());
                }
                delivery.map_err(|error| {
                    if error == DOWNLOAD_CANCELLED_MESSAGE || error.contains("Workspace retained at") { error }
                    else { format!("{error} Workspace retained at {}", workspace.path().display()) }
                })
            }
        }
        Err(error) => {
            eprintln!("[download] Workspace retained: {}", workspace.path().display());
            if error == DOWNLOAD_CANCELLED_MESSAGE { Err(error) }
            else { Err(format!("{error} Workspace retained at {}", workspace.path().display())) }
        }
    };
    let pending_delivery = pending_intent.as_ref().and_then(|intent| workspace.pending_record(&intent.owner));
    finish(result.as_ref().err().map(String::as_str));
    let delivery_committed = result.is_ok();
    let success = result.is_ok();
    drop(workspace);
    let delivered = tx.send(DownloadEvent::Finished(DownloadResult {
        item_id,
        workflow_id,
        workflow_kind,
        target_kind: request.target_kind,
        result,
        delivery_committed,
        pending_delivery,
    })).is_ok();
    let accepted = success && delivered && !cancel_requested.load(Ordering::Acquire);
    if native_use { passive.complete_native(accepted, false) }
    else { passive.complete(accepted); None }
}

/// Inspect actual files after successful yt-dlp exit and reader joins. All
/// primary conversions are completed before any destination is published.
fn complete_managed_media(
    tool_paths: &ToolPaths, request: &DownloadRequest, settings: Option<&TranscodeIntentSettings>,
    workspace: &DownloadWorkspace, primary_paths: Vec<PathBuf>,
    item_id: QueueItemId, workflow_id: WorkflowRunId, tx: &mpsc::Sender<DownloadEvent>,
    child_handle: &Arc<Mutex<Option<Child>>>, cancel: &Arc<AtomicBool>,
    delivery_batch: Option<&DeliveryBatch>,
    pending: Option<&PendingDeliveryIntent>,
) -> Result<String, String> {
    let sections = request.download_section_args.len() > 1;
    let (primary_paths, actual) = prepare_managed_media_delivery(
        tool_paths, settings, workspace, primary_paths, sections, item_id,
        workflow_id, tx, child_handle, cancel,
    )?;
    // Build targets from the names that actually exist, preserving compound
    // suffixes (language, chapter, section, etc.), not requested extensions.
    workspace.deliver_media_artifacts_with_conflict_decision(&primary_paths, &actual, sections, cancel, |source| {
        tool_paths.media_workspace_artifact_name(request, source, workspace.id())
    }, delivery_batch, pending, |paths, can_replace, can_retain| request_delivery_conflict_decision(item_id, workflow_id, tx, cancel, paths, can_replace, can_retain))
}

/// Common verified media-family conversion for desktop and Native Host.
/// Preserve the actual artifact inventory and never publish before conversion succeeds.
pub(crate) fn prepare_managed_media_delivery(
    tool_paths: &ToolPaths, settings: Option<&TranscodeIntentSettings>,
    workspace: &DownloadWorkspace, mut primary_paths: Vec<PathBuf>, sections: bool,
    item_id: QueueItemId, workflow_id: WorkflowRunId, tx: &mpsc::Sender<DownloadEvent>,
    child_handle: &Arc<Mutex<Option<Child>>>, cancel: &Arc<AtomicBool>,
) -> Result<(Vec<PathBuf>, Vec<PathBuf>), String> {
    let mut actual = workspace.discover_media_artifacts(&primary_paths, sections)?;
    workspace.record_media_inventory("media_ready", &primary_paths, &actual, None)?;
    if let Some(settings) = settings {
        let _ = tx.send(DownloadEvent::ManagedPostProcessStarted { item_id, workflow_id });
        let total = primary_paths.len();
        for index in 0..total {
            let input = primary_paths[index].clone();
            workspace.record_media_inventory("post_processing", &primary_paths, &actual, Some(&input))?;
            let converted = run_managed_post_process(tool_paths, settings, workspace,
                &input.display().to_string(), item_id, workflow_id, tx, child_handle, cancel, index, total)?;
            primary_paths[index] = PathBuf::from(converted);
            // A conversion may replace its input and change extension. It
            // must not add/remove anything else, including other primaries.
            let position = actual.iter().position(|path| path == &input)
                .ok_or("Post-process input absent from artifact inventory.")?;
            actual[position] = primary_paths[index].clone();
            let observed = workspace.discover_media_artifacts(&primary_paths, sections)?;
            actual.sort();
            if actual != observed {
                return Err("Post-processing changed unexpected workspace files; delivery stopped.".to_owned());
            }
            workspace.record_media_inventory("post_processed", &primary_paths, &actual, None)?;
        }
    }
    Ok((primary_paths, actual))
}

/// The GUI owns the response sender. Closing the app, cancelling the workflow
/// or dropping a stale event disconnects the channel; no timed worker polling.
fn request_delivery_conflict_decision(
    item_id: QueueItemId, workflow_id: WorkflowRunId, tx: &mpsc::Sender<DownloadEvent>,
    cancel: &AtomicBool, pairs: &[DeliveryConflictPair], can_replace: bool, can_retain: bool,
) -> Result<DeliveryConflictDecision, String> {
    if cancel.load(Ordering::Relaxed) { return Err(DELIVERY_CANCELLED.to_owned()); }
    let (response, decision) = mpsc::channel();
    tx.send(DownloadEvent::DeliveryConflict { item_id, workflow_id, pairs: pairs.to_vec(), can_replace, can_retain, response })
        .map_err(|_| DELIVERY_CANCELLED.to_owned())?;
    match decision.recv() {
        Ok(decision) if !cancel.load(Ordering::Relaxed) && decision != DeliveryConflictDecision::Cancel => Ok(decision),
        _ => Err(DELIVERY_CANCELLED.to_owned()),
    }
}

/// Bridge only nonterminal FFmpeg events to the download channel. Joining
/// the bridge before final delivery ensures no progress/log event can arrive
/// after the terminal download event, even when the GUI polls slowly.
fn run_managed_post_process(
    tool_paths: &ToolPaths, settings: &TranscodeIntentSettings, workspace: &DownloadWorkspace,
    source: &str, item_id: QueueItemId, workflow_id: WorkflowRunId,
    tx: &mpsc::Sender<DownloadEvent>, child_handle: &Arc<Mutex<Option<Child>>>,
    cancel: &Arc<AtomicBool>, index: usize, total: usize,
) -> Result<String, String> {
    let (step_tx, step_rx) = mpsc::channel::<PostProcessEvent>();
    let result_tx = tx.clone();
    let bridge = thread::spawn(move || {
        for mut event in step_rx {
            if matches!(&event, PostProcessEvent::Finished(_)) { continue; }
            if let PostProcessEvent::Progress { percent, .. } = &mut event {
                *percent = (index as f32 * 100.0 + (*percent).clamp(0.0, 100.0)) / total as f32;
            }
            let _ = result_tx.send(DownloadEvent::ManagedPostProcessStep(event));
        }
    });
    let result = run_output_conversion_attempt(tool_paths, settings, source, item_id, workflow_id,
        step_tx, child_handle, cancel, Some(workspace));
    bridge.join().map_err(|_| "Post-process event bridge panicked.".to_owned())?;
    result.map_err(|error| if error == POST_PROCESS_CANCELLED_MESSAGE { DELIVERY_CANCELLED.to_owned() } else { error })
}

fn emit_recovery_step(
    tx: &mpsc::Sender<DownloadEvent>,
    item_id: QueueItemId,
    workflow_id: WorkflowRunId,
    target_kind: DownloadTargetKind,
    action: &str,
    detail: &str,
    recover_previous_failure: bool,
    resolved_success: bool,
) {
    let _ = tx.send(DownloadEvent::RecoveryStep {
        item_id,
        workflow_id,
        target_kind,
        action: action.to_owned(),
        detail: detail.to_owned(),
        recover_previous_failure,
        resolved_success,
    });
}

fn should_log_subtitle_429_diagnostics(request: &DownloadRequest, error: &str) -> bool {
    if request.target_kind != DownloadTargetKind::Subtitle {
        return false;
    }

    let normalized = error.to_ascii_lowercase();
    normalized.contains("http 429")
        || normalized.contains("http error 429")
        || normalized.contains("too many requests")
}

fn log_subtitle_429_diagnostics(request: &DownloadRequest, error: &str) {
    eprintln!(
        "[subtitle] yt-dlp subtitle path failed with YouTube HTTP 429; GUI direct downloader fallback is disabled"
    );
    eprintln!(
        "[subtitle] diagnostic target=subtitle lang={} output_ext={} source_ext={} auto_subs={} auto_translated={} cookies={} has_direct_url={}",
        request
            .subtitle_lang
            .as_deref()
            .map(str::trim)
            .filter(|value| !value.is_empty())
            .unwrap_or("-"),
        normalized_extension(&request.subtitle_ext).unwrap_or_else(|| "-".to_owned()),
        normalized_extension(&request.subtitle_source_ext).unwrap_or_else(|| "-".to_owned()),
        request.write_auto_subs,
        request.subtitle_is_auto_translated,
        request.use_cookies,
        request
            .subtitle_url
            .as_deref()
            .map(str::trim)
            .is_some_and(|value| !value.is_empty())
    );
    if let Some(url) = request
        .subtitle_url
        .as_deref()
        .map(str::trim)
        .filter(|value| !value.is_empty())
    {
        eprintln!(
            "[subtitle] diagnostic timedtext {}",
            timedtext_url_diagnostic(url)
        );
    }
    if !request.use_cookies {
        eprintln!(
            "[subtitle] diagnostic cookies are disabled for this item; if a cookies.txt file is configured, reselect it or enable Cookie before exporting subtitles"
        );
    }
    eprintln!(
        "[subtitle] diagnostic yt-dlp_error={}",
        first_error_line(error)
    );
}

fn timedtext_url_diagnostic(url: &str) -> String {
    let host = url_host(url).unwrap_or_else(|| "-".to_owned());
    let lang = query_value(url, "lang").unwrap_or_else(|| "-".to_owned());
    let tlang = query_value(url, "tlang").unwrap_or_else(|| "-".to_owned());
    let fmt = query_value(url, "fmt").unwrap_or_else(|| "-".to_owned());
    let kind = query_value(url, "kind").unwrap_or_else(|| "-".to_owned());
    let expire = query_value(url, "expire").unwrap_or_else(|| "-".to_owned());
    let signed = query_value(url, "signature").is_some() || query_value(url, "sig").is_some();
    format!(
        "host={host} lang={lang} tlang={tlang} fmt={fmt} kind={kind} expire={expire} signed={signed}"
    )
}

fn url_host(url: &str) -> Option<String> {
    let rest = url.split_once("://").map(|(_, rest)| rest).unwrap_or(url);
    let host = rest
        .split(['/', '?', '#'])
        .next()
        .map(str::trim)
        .filter(|value| !value.is_empty())?;
    Some(host.to_owned())
}

fn query_value(url: &str, key: &str) -> Option<String> {
    let query = url.split_once('?')?.1.split('#').next().unwrap_or_default();
    for part in query.split('&') {
        let (name, value) = part.split_once('=').unwrap_or((part, ""));
        if name == key {
            return Some(value.to_owned());
        }
    }
    None
}

fn first_error_line(error: &str) -> String {
    error
        .lines()
        .map(str::trim)
        .find(|line| !line.is_empty())
        .unwrap_or(error)
        .to_owned()
}

// i18n boundary:
// This worker may emit localized app summaries through AppState/UI, but command
// lines and yt-dlp stdout/stderr captured here must remain raw technical text.
fn run_download_attempt(
    tool_paths: &ToolPaths,
    request: &DownloadRequest,
    workspace: &DownloadWorkspace,
    item_id: QueueItemId,
    workflow_id: WorkflowRunId,
    tx: mpsc::Sender<DownloadEvent>,
    child_handle: &Arc<Mutex<Option<Child>>>,
    cancel_requested: &Arc<AtomicBool>,
    native_use: bool,
) -> Result<DownloadAttemptOutput, DownloadAttemptFailure> {
    if cancel_requested.load(Ordering::Relaxed) {
        return Err(DownloadAttemptFailure::new(DownloadErrorKind::Cancelled, DOWNLOAD_CANCELLED_MESSAGE));
    }
    let prepared = if request.target_kind == DownloadTargetKind::Subtitle {
        tool_paths.prepare_subtitle_workspace_download(request, workspace)
    } else {
        tool_paths.prepare_media_workspace_download(request, workspace, true)
    }.map_err(DownloadAttemptFailure::from_tool_setup_error)?;

    // Native stdout is exclusively the binary framing channel. Do not log
    // commands or raw process output there (the frame writer owns its lock).
    if !native_use {
        println!("[yt-dlp] output: {}", prepared.output_path.display());
        println!("[yt-dlp] command: {}", prepared.command_line);
    }

    let PreparedDownload {
        mut command,
        output_path,
        command_line,
    } = prepared;

    let (mut child, use_access) = crate::infrastructure::yt_dlp_use_access::ManagedYtDlpChildUse::spawn_for_task(&mut command, "yt-dlp download", Some(workspace)).map_err(|error| {
        DownloadAttemptFailure::new(
            DownloadErrorKind::ToolMissingOrBroken,
            format!("Could not start yt-dlp: {error}"),
        )
    })?;


    let stdout = child.stdout.take();
    let stderr = child.stderr.take();
    {
        let mut guard = child_handle.lock().unwrap_or_else(|error| error.into_inner());
        *guard = Some(child);
    }
    let progress_context = DownloadProgressContext::new(request);
    let progress_slot = Arc::new(Mutex::new(progress_context.initial_slot()));

    let stdout_handle = match stdout.map(|stdout| {
        let tx = tx.clone();
        let context = progress_context.clone();
        let slot = progress_slot.clone();
        thread::Builder::new().spawn(move || {
            read_download_stream(stdout, false, item_id, workflow_id, tx, context, slot, native_use)
        })
    }).transpose() {
        Ok(handle) => handle,
        Err(error) => {
            drop(stderr);
            use_access.finish(reap_failed_download_child(child_handle));
            let detail = format!("Could not start yt-dlp stdout reader: {error}");
            emit_download_tool_finished(&tx, item_id, workflow_id, request.target_kind,
                command_line, false, Some(detail.clone()));
            return Err(DownloadAttemptFailure::new(DownloadErrorKind::Unknown, detail));
        }
    };
    let stderr_handle = match stderr.map(|stderr| {
        let tx = tx.clone();
        let context = progress_context.clone();
        let slot = progress_slot.clone();
        thread::Builder::new().spawn(move || {
            read_download_stream(stderr, true, item_id, workflow_id, tx, context, slot, native_use)
        })
    }).transpose() {
        Ok(handle) => handle,
        Err(error) => {
            let exited = reap_failed_download_child(child_handle);
            let _ = join_download_stream(stdout_handle, "stdout");
            use_access.finish(exited);
            let detail = format!("Could not start yt-dlp stderr reader: {error}");
            emit_download_tool_finished(&tx, item_id, workflow_id, request.target_kind,
                command_line, false, Some(detail.clone()));
            return Err(DownloadAttemptFailure::new(DownloadErrorKind::Unknown, detail));
        }
    };

    let status = wait_download_child(child_handle, cancel_requested);
    let exit_confirmed = matches!(&status, Some(Ok(_)))
        || (matches!(&status, Some(Err(_))) && reap_failed_download_child(child_handle));

    // Both reader threads must finish at EOF. A read error or panic is not
    // equivalent to a complete output stream, even when the child exits 0.
    let stdout_result = join_download_stream(stdout_handle, "stdout");
    let stderr_result = join_download_stream(stderr_handle, "stderr");
    let tree_complete = use_access.finish_successful(
        exit_confirmed,
        stdout_result.is_ok() && stderr_result.is_ok()
            && matches!(&status, Some(Ok(status)) if status.success()) && !cancel_requested.load(Ordering::Acquire),
    );

    if cancel_requested.load(Ordering::Relaxed) {
        emit_download_tool_finished(
            &tx,
            item_id,
            workflow_id,
            request.target_kind,
            command_line.clone(),
            false,
            Some(DOWNLOAD_CANCELLED_MESSAGE.to_owned()),
        );
        return Err(DownloadAttemptFailure::new(
            DownloadErrorKind::Cancelled,
            DOWNLOAD_CANCELLED_MESSAGE,
        ));
    }

    if !tree_complete {
        let error = "Could not confirm yt-dlp process tree completion.".to_owned();
        emit_download_tool_finished(&tx, item_id, workflow_id, request.target_kind, command_line, false, Some(error.clone()));
        return Err(DownloadAttemptFailure::new(DownloadErrorKind::Unknown, error));
    }
    let (stdout_lines, stderr_lines) = match (stdout_result, stderr_result) {
        (Ok(stdout), Ok(stderr)) => (stdout, stderr),
        (Err(error), _) | (_, Err(error)) => {
            emit_download_tool_finished(&tx, item_id, workflow_id, request.target_kind,
                command_line, false, Some(error.clone()));
            return Err(DownloadAttemptFailure::new(DownloadErrorKind::Unknown, error));
        }
    };

    match status {
        Some(Ok(status)) if status.success() => {
            let result = if request.target_kind == DownloadTargetKind::Subtitle {
                workspace.confirm_subtitle_output(&output_path, request.subtitle_lang.as_deref().map(str::trim))
                    .map(|path| DownloadAttemptOutput::subtitle(path.display().to_string()))
            } else {
                finalize_managed_media(tool_paths, request, workspace, &stdout_lines, &stderr_lines)
            };
            let success = result.is_ok();
            emit_download_tool_finished(
                &tx,
                item_id,
                workflow_id,
                request.target_kind,
                command_line,
                success,
                result.as_ref().err().cloned(),
            );
            result.map_err(|error| DownloadAttemptFailure::new(DownloadErrorKind::Unknown, error))
        }
        Some(Ok(status)) => {
            let detail = stderr_lines
                .iter()
                .rev()
                .find(|line| !line.trim().is_empty())
                .cloned()
                .unwrap_or_else(|| format!("exit code {:?}", status.code()));
            crate::infrastructure::operation_diagnostics::download_failure("yt-dlp download", &detail, status.code());
            let detail = humanize_download_error(request, &detail);
            let message = format!("yt-dlp download failed: {detail}");
            emit_download_tool_finished(
                &tx,
                item_id,
                workflow_id,
                request.target_kind,
                command_line.clone(),
                false,
                Some(message.clone()),
            );
            Err(DownloadAttemptFailure::from_attempt_output(&stdout_lines, &stderr_lines, message))
        }
        Some(Err(error)) => {
            let message = format!("Could not wait for yt-dlp to finish: {error}");
            emit_download_tool_finished(
                &tx,
                item_id,
                workflow_id,
                request.target_kind,
                command_line.clone(),
                false,
                Some(message.clone()),
            );
            Err(DownloadAttemptFailure::new(
                DownloadErrorKind::Unknown,
                message,
            ))
        }
        None => {
            let message = "Could not wait for yt-dlp to finish: child process missing".to_owned();
            emit_download_tool_finished(
                &tx,
                item_id,
                workflow_id,
                request.target_kind,
                command_line,
                false,
                Some(message.clone()),
            );
            Err(DownloadAttemptFailure::new(
                DownloadErrorKind::Unknown,
                message,
            ))
        }
    }
}

pub(super) fn request_download_stop(
    child_handle: &Arc<Mutex<Option<Child>>>,
    cancel_requested: &Arc<AtomicBool>,
) {
    cancel_requested.store(true, Ordering::Relaxed);
    let mut guard = child_handle.lock().unwrap_or_else(|error| error.into_inner());
    if let Some(child) = guard.as_mut() {
        stop_live_download_child(child);
    }
}

fn stop_live_download_child(child: &mut Child) {
    // Do not use taskkill on a PID already observed to have exited.
    match child.try_wait() {
        Ok(None) => terminate_child_process_tree(child),
        Ok(Some(_)) => crate::infrastructure::terminate_process_tree(child.id()),
        Err(error) => { crate::infrastructure::terminate_process_tree(child.id()); eprintln!("[download] Could not inspect child before cancellation: {error}"); },
    }
}

/// Called only after the owning worker's wait failed. A remaining slot
/// contains the original owned child; taking it ends UI access to that child.
/// Missing is not an exit proof. No wait under the slot mutex.
pub(super) fn reap_failed_download_child(child_handle: &Arc<Mutex<Option<Child>>>) -> bool {
    let child = child_handle.lock().unwrap_or_else(|error| error.into_inner()).take();
    child.is_some_and(|mut child| crate::infrastructure::yt_dlp_use_access::stop_and_reap_failed_child(&mut child))
}

pub(super) fn wait_download_child(
    child_handle: &Arc<Mutex<Option<Child>>>,
    cancel_requested: &Arc<AtomicBool>,
) -> Option<std::io::Result<std::process::ExitStatus>> {
    #[cfg(windows)]
    {
        use std::os::windows::io::{AsHandle, AsRawHandle};
        use windows_sys::Win32::Foundation::WAIT_OBJECT_0;
        use windows_sys::Win32::System::Threading::WaitForSingleObject;
        // Own a duplicate so no mutex is held during the actual process
        // wait; the UI stop worker can still lock and terminate the child.
        let handle = {
            let mut guard = child_handle.lock().unwrap_or_else(|error| error.into_inner());
            let child = guard.as_mut()?;
            // Stop might have been requested before the child was published.
            if cancel_requested.load(Ordering::Relaxed) { stop_live_download_child(child); }
            child.as_handle().try_clone_to_owned()
        };
        match handle {
            Ok(handle) => {
                // INFINITE: the kernel signals the process handle on exit.
                // No elapsed-time assumption, no periodic completion probe.
                if unsafe { WaitForSingleObject(handle.as_raw_handle() as _, u32::MAX) } == WAIT_OBJECT_0 {
                    let mut guard = child_handle.lock().unwrap_or_else(|error| error.into_inner());
                    let mut child = guard.take()?;
                    let status = crate::infrastructure::process_guard::wait_tracked_child(&mut child);
                    // Preserve the owned handle for the error-path reaper.
                    if status.is_err() { *guard = Some(child); }
                    return Some(status);
                }
                eprintln!("[download] Process signal wait failed: {}", std::io::Error::last_os_error());
            }
            Err(error) => eprintln!("[download] Could not duplicate process handle: {error}"),
        }
    }

    // Non-Windows (and exceptional Windows API failure) fallback. Poll
    // actual exit status only, never treat elapsed time as completion.
    loop {
        {
            let mut guard = child_handle.lock().unwrap_or_else(|error| error.into_inner());
            let child = guard.as_mut()?;
            match crate::infrastructure::process_guard::try_wait_tracked_child(child) {
                Ok(Some(status)) => { *guard = None; return Some(Ok(status)); }
                Ok(None) => {
                    if cancel_requested.load(Ordering::Relaxed) { stop_live_download_child(child); }
                }
                Err(error) => return Some(Err(error)),
            }
        }
        thread::sleep(Duration::from_millis(50));
    }
}

#[cfg(target_os = "windows")]
fn terminate_child_process_tree(child: &mut Child) {
    crate::infrastructure::terminate_process_tree(child.id());
    let _ = child.kill();
}

#[cfg(not(target_os = "windows"))]
fn terminate_child_process_tree(child: &mut Child) {
    let _ = child.kill();
}

/// Actual after_move events identify the primary media; sidecars are
/// discovered from the isolated directory, only after successful exit/EOF.
fn finalize_managed_media(
    tool_paths: &ToolPaths,
    request: &DownloadRequest,
    workspace: &DownloadWorkspace,
    stdout_lines: &[String],
    stderr_lines: &[String],
) -> Result<DownloadAttemptOutput, String> {
    let paths = workspace.confirm_yt_dlp_media_outputs(stdout_lines, stderr_lines)?;
    let representative = paths.last().ok_or("No confirmed media output event.")?.display().to_string();
    for source in &paths {
        apply_file_time_mode(tool_paths, request, source, stdout_lines);
    }
    Ok(DownloadAttemptOutput { representative, primary_paths: paths })
}

fn apply_file_time_mode(
    tool_paths: &ToolPaths,
    request: &DownloadRequest,
    output_path: &Path,
    stdout_lines: &[String],
) {
    if tool_paths.file_time_mode != FileTimeMode::UseUploadDate {
        return;
    }
    if tool_paths.effective_config_owns_mtime() {
        eprintln!("[download] skip upload-date file time because yt-dlp config owns mtime");
        return;
    }
    if !output_path.is_file() {
        return;
    }

    let Some(upload_date) = request_upload_date(request, stdout_lines) else {
        eprintln!("[download] skip upload-date file time because upload_date is missing");
        return;
    };
    let Some(modified_time) = upload_date_to_system_time(&upload_date) else {
        eprintln!(
            "[download] skip upload-date file time because upload_date is invalid: {upload_date}"
        );
        return;
    };

    if let Err(error) = set_file_modified_time(output_path, modified_time) {
        eprintln!(
            "[download] could not set upload-date file time for {}: {error}",
            output_path.display()
        );
    }
}

fn request_upload_date(request: &DownloadRequest, stdout_lines: &[String]) -> Option<String> {
    request
        .upload_date
        .trim()
        .is_empty()
        .then(|| upload_date_from_stdout(stdout_lines))
        .flatten()
        .or_else(|| {
            let trimmed = request.upload_date.trim();
            (!trimmed.is_empty()).then(|| trimmed.to_owned())
        })
}

fn upload_date_from_stdout(lines: &[String]) -> Option<String> {
    lines.iter().find_map(|line| {
        let json = serde_json::from_str::<Value>(line.trim()).ok()?;
        json.get("upload_date")
            .and_then(Value::as_str)
            .map(str::trim)
            .filter(|value| !value.is_empty())
            .map(ToOwned::to_owned)
    })
}

fn upload_date_to_system_time(value: &str) -> Option<SystemTime> {
    let trimmed = value.trim();
    if trimmed.len() != 8 || !trimmed.bytes().all(|byte| byte.is_ascii_digit()) {
        return None;
    }
    let year = trimmed[0..4].parse::<i32>().ok()?;
    let month = trimmed[4..6].parse::<u32>().ok()?;
    let day = trimmed[6..8].parse::<u32>().ok()?;
    if !is_valid_ymd(year, month, day) {
        return None;
    }
    let days = days_from_civil(year, month, day);
    if days < 0 {
        return None;
    }
    UNIX_EPOCH.checked_add(Duration::from_secs(days as u64 * 86_400))
}

fn is_valid_ymd(year: i32, month: u32, day: u32) -> bool {
    if !(1..=12).contains(&month) || day == 0 {
        return false;
    }
    day <= days_in_month(year, month)
}

fn days_in_month(year: i32, month: u32) -> u32 {
    match month {
        1 | 3 | 5 | 7 | 8 | 10 | 12 => 31,
        4 | 6 | 9 | 11 => 30,
        2 if is_leap_year(year) => 29,
        2 => 28,
        _ => 0,
    }
}

fn is_leap_year(year: i32) -> bool {
    (year % 4 == 0 && year % 100 != 0) || year % 400 == 0
}

fn days_from_civil(mut year: i32, month: u32, day: u32) -> i64 {
    year -= if month <= 2 { 1 } else { 0 };
    let era = if year >= 0 { year } else { year - 399 } / 400;
    let year_of_era = year - era * 400;
    let month = month as i32;
    let day_of_year = (153 * (month + if month > 2 { -3 } else { 9 }) + 2) / 5 + day as i32 - 1;
    let day_of_era = year_of_era * 365 + year_of_era / 4 - year_of_era / 100 + day_of_year;
    era as i64 * 146_097 + day_of_era as i64 - 719_468
}

fn set_file_modified_time(path: &Path, modified_time: SystemTime) -> std::io::Result<()> {
    let file = fs::OpenOptions::new().write(true).open(path)?;
    let times = fs::FileTimes::new().set_modified(modified_time);
    file.set_times(times)
}

fn normalized_extension(value: &str) -> Option<String> {
    let extension = value.trim().trim_start_matches('.').to_ascii_lowercase();
    if extension.is_empty() {
        None
    } else {
        Some(extension)
    }
}

fn humanize_download_error(request: &DownloadRequest, detail: &str) -> String {
    if request.target_kind == DownloadTargetKind::Subtitle && detail.contains("HTTP Error 429") {
        if request.write_auto_subs && request.subtitle_is_auto_translated {
            return format!(
                "YouTube temporarily rejected the auto-translated subtitle request (HTTP 429 Too Many Requests). This is rate limiting on YouTube timedtext auto-translation. The GUI keeps the native yt-dlp flow and diagnostic output instead of switching to a custom downloader. Try enabling Cookie/cookies.txt for this item, or choose original automatic subtitles/original subtitles and retry. Original message: {detail}"
            );
        }
        return format!(
            "YouTube temporarily rejected the subtitle request (HTTP 429 Too Many Requests). The source subtitle file was not downloaded, so SRT conversion will not run. Retry later, or enable browser cookies before exporting. Original message: {detail}"
        );
    }
    humanize_yt_dlp_error(detail)
}

// i18n-exempt:
// yt-dlp writes progress, JSON, warnings, and errors to stdout/stderr. Capture
// those lines raw. Parse them only to derive app-owned status summaries; do not
// translate or rewrite the original tool text.
fn read_download_stream(
    stream: impl std::io::Read,
    is_stderr: bool,
    item_id: QueueItemId,
    workflow_id: WorkflowRunId,
    tx: mpsc::Sender<DownloadEvent>,
    context: DownloadProgressContext,
    current_slot: Arc<Mutex<DownloadProgressSlot>>,
    native_use: bool,
) -> std::io::Result<Vec<String>> {
    let mut reader = BufReader::new(stream);
    let mut progress_state = DownloadProgressEmitState::default();
    let mut lines = Vec::new();
    let mut pending = Vec::new();
    let mut chunk = [0_u8; 4096];

    loop {
        let bytes_read = match std::io::Read::read(&mut reader, &mut chunk) {
            Ok(size) => size,
            Err(error) if error.kind() == std::io::ErrorKind::Interrupted => continue,
            Err(error) => return Err(error),
        };
        if bytes_read == 0 {
            break;
        }

        for &byte in &chunk[..bytes_read] {
            if matches!(byte, b'\n' | b'\r') {
                process_download_line(
                    &pending,
                    is_stderr,
                    item_id,
                    workflow_id,
                    &tx,
                    &context,
                    &current_slot,
                    &mut progress_state,
                    &mut lines,
                    native_use,
                );
                pending.clear();
            } else {
                pending.push(byte);
            }
        }
    }

    if !pending.is_empty() {
        process_download_line(
            &pending,
            is_stderr,
            item_id,
            workflow_id,
            &tx,
            &context,
            &current_slot,
            &mut progress_state,
            &mut lines,
            native_use,
        );
    }

    Ok(lines)
}

fn join_download_stream(
    handle: Option<thread::JoinHandle<std::io::Result<Vec<String>>>>,
    name: &str,
) -> Result<Vec<String>, String> {
    let handle = handle.ok_or_else(|| format!("Missing yt-dlp {name} pipe."))?;
    handle.join().map_err(|_| format!("yt-dlp {name} reader panicked."))?
        .map_err(|error| format!("Could not read yt-dlp {name} to EOF: {error}"))
}

fn request_has_thumbnail(request: &DownloadRequest) -> bool {
    request.write_thumbnail
}

fn format_fallback_request(request: &DownloadRequest) -> Option<DownloadRequest> {
    if request.target_kind == DownloadTargetKind::Subtitle {
        return None;
    }

    let fallback_selector = fallback_format_selector(request.target_kind)?;
    if request.format_selector.trim() == fallback_selector {
        return None;
    }

    let mut fallback = request.clone();
    fallback.format_selector = fallback_selector.to_owned();
    fallback.video_selector.clear();
    fallback.audio_selector.clear();
    fallback.is_muxed_video = request.target_kind == DownloadTargetKind::Normal;
    Some(fallback)
}

fn fallback_format_selector(target_kind: DownloadTargetKind) -> Option<&'static str> {
    match target_kind {
        DownloadTargetKind::Normal => Some("bestvideo*+bestaudio/best"),
        DownloadTargetKind::Video => {
            Some("bestvideo*[vcodec!=none]/bestvideo/best[vcodec!=none]/best")
        }
        DownloadTargetKind::Audio => Some("bestaudio/best[acodec!=none]"),
        DownloadTargetKind::Subtitle => None,
    }
}

#[derive(Default)]
struct DownloadProgressEmitState {
    video: SlotProgressEmitState,
    audio: SlotProgressEmitState,
    subtitle: SlotProgressEmitState,
    both: SlotProgressEmitState,
}

#[derive(Default)]
struct SlotProgressEmitState {
    percent: Option<f32>,
}

impl DownloadProgressEmitState {
    fn should_emit(&mut self, slot: DownloadProgressSlot, percent: f32) -> bool {
        if !percent.is_finite() {
            return false;
        }
        let percent = percent.clamp(0.0, 100.0);
        let slot_state = match slot {
            DownloadProgressSlot::Video => &mut self.video,
            DownloadProgressSlot::Audio => &mut self.audio,
            DownloadProgressSlot::Subtitle => &mut self.subtitle,
            DownloadProgressSlot::Both => &mut self.both,
        };
        slot_state.percent = Some(percent);
        true
    }
}

fn emit_download_progress(
    tx: &mpsc::Sender<DownloadEvent>,
    item_id: QueueItemId,
    workflow_id: WorkflowRunId,
    slot: DownloadProgressSlot,
    percent: f32,
    detail: Option<DownloadProgressDetail>,
    progress_state: &mut DownloadProgressEmitState,
) {
    let percent = percent.clamp(0.0, 100.0);
    if !progress_state.should_emit(slot, percent) {
        return;
    }
    let _ = tx.send(DownloadEvent::Progress {
        item_id,
        workflow_id,
        slot,
        percent,
        detail,
    });
}

fn process_download_line(
    bytes: &[u8],
    is_stderr: bool,
    item_id: QueueItemId,
    workflow_id: WorkflowRunId,
    tx: &mpsc::Sender<DownloadEvent>,
    context: &DownloadProgressContext,
    current_slot: &Arc<Mutex<DownloadProgressSlot>>,
    progress_state: &mut DownloadProgressEmitState,
    lines: &mut Vec<String>,
    native_use: bool,
) {
    let line = String::from_utf8_lossy(bytes).trim().to_owned();
    if line.is_empty() {
        return;
    }
    lines.push(line.clone());

    if !native_use {
        if is_stderr { eprintln!("{line}"); } else { println!("{line}"); }
    }

    if let Ok(json) = serde_json::from_str::<Value>(&line) {
        let _ = tx.send(DownloadEvent::Metadata { item_id, json });
        return;
    }

    // Destination lines and external-downloader readouts can use different
    // pipes. Share their slot so stderr audio progress is not routed to video.
    let mut current_slot = current_slot
        .lock()
        .unwrap_or_else(|error| error.into_inner());

    context.parse_line(&line, &mut *current_slot, |slot, percent, detail| {
        emit_download_progress(tx, item_id, workflow_id, slot, percent, detail, progress_state);
    });
}
