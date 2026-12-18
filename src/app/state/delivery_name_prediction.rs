//! Advisory, visible-card filename checks. Never participate in delivery or cache ownership.
use super::*;
use std::collections::HashSet;

const REFRESH_INTERVAL: Duration = Duration::from_secs(2);
const CHANGE_INTERVAL: Duration = Duration::from_millis(150);
const RESULT_LIFETIME: Duration = Duration::from_secs(5);

#[derive(Clone, Debug, PartialEq, Eq, Hash)]
struct PredictedTarget {
    output_dir: String,
    requested_name: String,
    extension: String,
}

#[derive(Clone, PartialEq, Eq)]
struct PredictionRequest {
    config_key: (String, String),
    targets: HashSet<PredictedTarget>,
}

struct PredictionResult {
    checked_at: Instant,
    config_key: (String, String),
    conflicts: HashMap<PredictedTarget, PathBuf>,
}

#[derive(Default)]
pub(super) struct DeliveryNamePrediction {
    visible: HashSet<PredictedTarget>,
    last_request: Option<PredictionRequest>,
    last_activity: Option<Instant>,
    result: Option<PredictionResult>,
    running: Option<Receiver<PredictionResult>>,
}

impl AppState {
    /// Collect only rendered, analyzed normal media cards. The displayed
    /// extension is the same resolver used by the container picker.
    pub(crate) fn predicted_item_filename_conflict(&mut self, index: usize) -> Option<PathBuf> {
        let item = self.queue_items.get(index)?;
        if !matches!(&item.backend, QueueBackend::YtDlp) || !item.metadata_loaded()
            || item.needs_analysis_refresh || self.item_is_busy(index)
            || self.item_download_section_arguments(index).len() > 1
        { return None; }
        let requested_name = normal_download_base_name(&item.selection.file_name);
        if requested_name.is_empty() { return None; }
        let target = PredictedTarget {
            output_dir: item.selection.output_dir.clone(),
            requested_name,
            extension: self.resolved_item_download_container_extension(index)?,
        };
        let prediction = &mut self.delivery_name_prediction;
        prediction.visible.insert(target.clone());
        let result = prediction.result.as_ref()?;
        if result.checked_at.elapsed() >= RESULT_LIFETIME
            || result.config_key.0 != self.tool_paths.yt_dlp_config
            || result.config_key.1 != self.tool_paths.yt_dlp
        { return None; }
        result.conflicts.get(&target).cloned()
    }

    /// One bounded worker for the current rendered set, not one thread per
    /// card or per edit. Filesystem and config inspection stay off the GUI.
    pub(crate) fn finish_delivery_name_prediction_frame(&mut self, ctx: &impl super::thumbnail_surface::PreviewSurface) {
        let prediction = &mut self.delivery_name_prediction;
        if let Some(rx) = &prediction.running {
            match rx.try_recv() {
                Ok(result) => {
                    prediction.result = Some(result);
                    prediction.last_activity = Some(Instant::now());
                    prediction.running = None;
                    ctx.request_repaint();
                }
                Err(TryRecvError::Disconnected) => {
                    prediction.running = None;
                    prediction.last_activity = Some(Instant::now());
                    prediction.result = None;
                    ctx.request_repaint();
                }
                Err(TryRecvError::Empty) => {}
            }
        }
        let targets = std::mem::take(&mut prediction.visible);
        if targets.is_empty() {
            prediction.result = None;
            prediction.last_request = None;
            return;
        }
        let request = PredictionRequest {
            config_key: (self.tool_paths.yt_dlp_config.clone(), self.tool_paths.yt_dlp.clone()),
            targets,
        };
        let changed = prediction.last_request.as_ref() != Some(&request);
        let interval = if changed { CHANGE_INTERVAL } else { REFRESH_INTERVAL };
        let elapsed = prediction.last_activity.map_or(interval, |at| at.elapsed());
        if prediction.running.is_some() {
            // A slow or unavailable network path must not spawn overlapping
            // probes or keep a previous positive result visible indefinitely.
            if let Some(result) = &prediction.result {
                let remaining = RESULT_LIFETIME.saturating_sub(result.checked_at.elapsed());
                if !remaining.is_zero() { ctx.request_repaint_after(remaining); }
            }
            // Usually the worker wakes the UI immediately on completion.
            // This also covers a disconnected/panicked worker with no wakeup.
            ctx.request_repaint_after(REFRESH_INTERVAL);
            return;
        }
        if elapsed < interval {
            ctx.request_repaint_after(interval - elapsed);
            return;
        }
        let mut tools = self.tool_paths.clone();
        prediction.last_request = Some(request.clone());
        prediction.last_activity = Some(Instant::now());
        let (tx, rx) = mpsc::channel();
        let repaint = ctx.wake();
        let worker = thread::Builder::new().name("delivery-name-prediction".to_owned()).spawn(move || {
            let mut conflicts = HashMap::new();
            if tools.snapshot_managed_download_config().is_ok() {
                for target in request.targets {
                    if let Some(path) = tools.predicted_literal_media_conflict(
                        &target.output_dir, &target.requested_name, &target.extension,
                    ) {
                        conflicts.insert(target, path);
                    }
                }
            }
            let _ = tx.send(PredictionResult { checked_at: Instant::now(), config_key: request.config_key, conflicts });
            repaint();
        });
        if worker.is_ok() {
            prediction.running = Some(rx);
        } else {
            prediction.result = None;
            ctx.request_repaint_after(REFRESH_INTERVAL);
        }
    }
}
