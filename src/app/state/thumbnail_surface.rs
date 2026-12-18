//! Renderer-specific upload and frame scheduling only. Requests, ownership,
//! cache invalidation, worker events and retry timing stay in thumbnail_actions.
use std::{sync::Arc, time::Duration};

#[derive(Clone)]
pub(crate) enum ThumbnailTexture {
    #[cfg(windows)]
    Gpui(Arc<gpui::RenderImage>),
}

pub(crate) trait ThumbnailSurface {
    fn pixels_per_point(&self) -> f32;
    fn upload(&self, key: String, image: image::RgbaImage) -> ThumbnailTexture;
    fn request_repaint_after(&self, delay: Duration);
    fn request_repaint(&self) {
        self.request_repaint_after(Duration::ZERO);
    }
}

#[cfg(windows)]
pub(crate) struct GpuiThumbnails {
    pub scale: f32,
    pub wake: smol::channel::Sender<()>,
    pub next_frame: std::cell::Cell<Option<Duration>>,
}

#[cfg(windows)]
impl ThumbnailSurface for GpuiThumbnails {
    fn pixels_per_point(&self) -> f32 {
        self.scale
    }
    fn upload(&self, _key: String, mut image: image::RgbaImage) -> ThumbnailTexture {
        for pixel in image.pixels_mut() {
            pixel.0.swap(0, 2);
        }
        ThumbnailTexture::Gpui(Arc::new(gpui::RenderImage::new([image::Frame::new(image)])))
    }
    fn request_repaint_after(&self, delay: Duration) {
        self.next_frame.set(Some(
            self.next_frame.get().map_or(delay, |old| old.min(delay)),
        ));
    }
}

pub(crate) trait PreviewSurface: ThumbnailSurface {
    fn wake(&self) -> Box<dyn Fn() + Send>;
    fn upload_preview(
        &self,
        key: String,
        width: usize,
        height: usize,
        bytes: &[u8],
    ) -> Option<ThumbnailTexture>;
}

impl PreviewSurface for GpuiThumbnails {
    fn wake(&self) -> Box<dyn Fn() + Send> {
        let tx = self.wake.clone();
        Box::new(move || {
            let _ = tx.try_send(());
        })
    }
    fn upload_preview(
        &self,
        key: String,
        width: usize,
        height: usize,
        bytes: &[u8],
    ) -> Option<ThumbnailTexture> {
        let mut pixels = image::RgbaImage::from_raw(width as u32, height as u32, bytes.to_vec())?;
        for pixel in pixels.pixels_mut() {
            let alpha = pixel[3] as u32;
            if alpha != 0 {
                for c in &mut pixel.0[..3] {
                    *c = ((*c as u32 * 255 + alpha / 2) / alpha).min(255) as u8;
                }
            }
        }
        Some(self.upload(key, pixels))
    }
}
