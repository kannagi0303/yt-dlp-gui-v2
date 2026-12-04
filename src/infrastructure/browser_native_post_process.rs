//! Bridge the shared desktop managed conversion worker to Native progress frames.
use super::*;
use crate::download_worker::{DownloadEvent, prepare_managed_media_delivery};
use crate::infrastructure::TranscodeIntentSettings;
use crate::post_process_worker::PostProcessEvent;
use std::sync::{Mutex, mpsc};

pub(super) fn prepare_browser_media_delivery(
    tools: &ToolPaths, settings: Option<&TranscodeIntentSettings>,
    workspace: &DownloadWorkspace, primaries: Vec<PathBuf>, sections: bool,
    writer: &mut impl Write, cancelled: &Arc<AtomicBool>,
) -> Result<(Vec<PathBuf>, Vec<PathBuf>), String> {
    let (tx, rx) = mpsc::channel();
    let child = Arc::new(Mutex::new(None));
    if settings.is_none() {
        // Keep the no-conversion path synchronous, with the same inventory checks.
        return prepare_managed_media_delivery(tools, None, workspace, primaries,
            sections, 1, 1, &tx, &child, cancelled);
    }
    let trace = super::super::operation_diagnostics::current_trace();
    thread::scope(|scope| {
        // The Native stdout writer stays on its owning thread. The shared
        // conversion worker sends progress; its result is joined before delivery.
        let worker = thread::Builder::new().name("native-output-conversion".into())
            .spawn_scoped(scope, move || {
                let _trace = super::super::operation_diagnostics::enter(&trace);
                prepare_managed_media_delivery(tools, settings, workspace, primaries,
                    sections, 1, 1, &tx, &child, cancelled)
            }).map_err(|error| format!("Could not start output conversion worker: {error}"))?;
        let mut response_error = None;
        for event in rx {
            if response_error.is_some() || cancelled.load(Ordering::Acquire) { continue; }
            let percent = match event {
                DownloadEvent::ManagedPostProcessStarted { .. } => 0.0,
                DownloadEvent::ManagedPostProcessStep(PostProcessEvent::Progress { percent, .. })
                    if percent.is_finite() => percent.clamp(0.0, 99.0),
                _ => continue,
            };
            let data = json!({"event":"progress", "stream":"postprocess", "streamPercent":percent, "percent":99});
            if let Err(error) = write_response(&mut *writer, &NativeResponse {
                ok: true, message: "Output conversion", data: Some(data),
            }) {
                response_error = Some(error);
                cancelled.store(true, Ordering::Release);
                crate::infrastructure::force_cleanup_tracked_processes();
            }
        }
        let result = worker.join().map_err(|_| "Output conversion worker panicked.".to_owned())?;
        if let Some(error) = response_error { return Err(error); }
        result
    })
}
