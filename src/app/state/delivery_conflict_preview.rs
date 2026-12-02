//! Prompt-scoped background Shell work. Drop/cancel never joins a worker on the GUI thread.
use super::*;
use crate::infrastructure::delivery_file_preview::{DeliveryFilePreview, DeliveryMediaProperties, read_delivery_file_preview};
use crate::infrastructure::download_workspace::{DeliveryConflictDecision, DeliveryConflictPair};
use eframe::egui::{self, ColorImage, TextureHandle, TextureOptions};

pub(crate) const DELIVERY_THUMBNAIL_POINTS: f32 = 64.0;

#[derive(Default)]
pub(crate) struct DeliveryConflictPreview {
    pub(crate) texture: Option<TextureHandle>,
    pub(crate) properties: DeliveryMediaProperties,
}

#[derive(Default)]
pub(super) struct DeliveryConflictPreviewState {
    pub(super) files: Vec<[DeliveryConflictPreview; 2]>,
    pub(super) decision: Option<DeliveryConflictDecision>,
    worker: Option<Receiver<(usize, usize, DeliveryFilePreview)>>,
    worker_thread: Option<thread::Thread>,
    stop: Arc<AtomicBool>,
    started: bool,
}

impl DeliveryConflictPreviewState {
    pub(super) fn start(&mut self, pairs: &[DeliveryConflictPair], ctx: &egui::Context) {
        if self.started { return; }
        self.started = true;
        self.files = (0..pairs.len()).map(|_| Default::default()).collect();
        let paths: Vec<_> = pairs.iter().map(|pair| [
            pair.source.size.map(|_| pair.source.path.clone()),
            pair.destination.size.map(|_| pair.destination.path.clone()),
        ]).collect();
        let pixels = (DELIVERY_THUMBNAIL_POINTS * ctx.pixels_per_point()).ceil().clamp(32.0, 512.0) as u32;
        let stop = Arc::clone(&self.stop);
        let ctx = ctx.clone();
        let (tx, rx) = mpsc::channel();
        if let Ok(worker) = thread::Builder::new().name("delivery-file-preview".into()).spawn(move || {
            let mut pending = Vec::new();
            'files: for (index, pair) in paths.into_iter().enumerate() {
                for (side, path) in pair.into_iter().enumerate() {
                    if stop.load(Ordering::Acquire) { break 'files; }
                    let Some(path) = path else { continue; };
                    let result = read_delivery_file_preview(&path, pixels, side == 0, &stop);
                    if side == 0 && result.needs_retry() { pending.push((index, path)); }
                    if stop.load(Ordering::Acquire) || tx.send((index, side, result)).is_err() { break 'files; }
                    ctx.request_repaint();
                }
            }
            // Shell providers may populate metadata or thumbnails later for
            // newly finalized files. Keep the visible page responsive.
            for delay in [250, 600, 1200, 2400] {
                if pending.is_empty() || stop.load(Ordering::Acquire) { break; }
                thread::park_timeout(Duration::from_millis(delay));
                pending.retain(|(index, path)| {
                    if stop.load(Ordering::Acquire) { return false; }
                    let result = read_delivery_file_preview(path, pixels, true, &stop);
                    let retry = result.needs_retry();
                    if stop.load(Ordering::Acquire) || tx.send((*index, 0, result)).is_err() { return false; }
                    ctx.request_repaint();
                    retry
                });
            }
            // All Shell objects are released before channel disconnection; wake even if stopped.
            drop(tx);
            ctx.request_repaint();
        }) {
            self.worker_thread = Some(worker.thread().clone());
            self.worker = Some(rx);
        }
    }

    pub(super) fn poll(&mut self, ctx: &egui::Context) {
        let Some(worker) = self.worker.as_ref() else { return; };
        loop {
            match worker.try_recv() {
                Ok((index, side, result)) => {
                    // An already-selected action needs no more textures or property updates.
                    if self.decision.is_some() { continue; }
                    let Some(pair) = self.files.get_mut(index) else { continue; };
                    let Some(file) = pair.get_mut(side) else { continue; };
                    file.properties.merge_missing(result.properties);
                    if let Some(pixels) = result.thumbnail {
                        file.texture = Some(ctx.load_texture(
                            format!("delivery-conflict-{index}-{side}"),
                            ColorImage::from_rgba_premultiplied([pixels.width, pixels.height], &pixels.rgba),
                            TextureOptions::LINEAR,
                        ));
                    }
                }
                Err(TryRecvError::Empty) => break,
                Err(TryRecvError::Disconnected) => { self.worker = None; self.worker_thread = None; break; }
            }
        }
    }

    pub(super) fn running(&self) -> bool { self.worker.is_some() }

    pub(super) fn stop(&self) {
        self.stop.store(true, Ordering::Release);
        if let Some(thread) = &self.worker_thread { thread.unpark(); }
    }
}

impl Drop for DeliveryConflictPreviewState {
    fn drop(&mut self) { self.stop(); }
}
