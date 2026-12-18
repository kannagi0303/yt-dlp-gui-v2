//! Both non-music backgrounds share the desktop wakeup and idle cadence.
use crate::infrastructure::ThemeAccentColor;
use gpui::{Div, ObjectFit, Pixels, Point, RenderImage, Window, div, img, prelude::*, relative};
use std::{
    sync::Arc,
    time::{Duration, Instant},
};

#[derive(Default)]
pub(super) struct Backdrop {
    lights: Option<Lights>,
    elapsed: Duration,
    last_frame: Option<Instant>,
    last_motion: Option<(Point<Pixels>, Instant)>,
    pub(super) next_frame: Option<Duration>,
}

impl Backdrop {
    pub(super) fn tick(&mut self, window: &Window, enabled: bool) {
        self.next_frame = None;
        if !enabled {
            self.last_frame = None;
            self.last_motion = None;
            return;
        }
        if window.is_visible() && window.is_window_active() {
            let now = Instant::now();
            if let Some(last) = self.last_frame.replace(now) {
                self.elapsed += now.duration_since(last);
            }
            let cursor = window.mouse_position();
            let motion = self.last_motion.get_or_insert((cursor, now));
            if motion.0 != cursor {
                *motion = (cursor, now);
            }
            let idle = now.duration_since(motion.1) >= Duration::from_secs(8);
            self.next_frame = Some(Duration::from_millis(if idle { 500 } else { 100 }));
        } else {
            self.last_frame = None;
            self.last_motion = None;
        }
    }

    pub(super) fn elapsed(&self) -> f32 {
        self.elapsed.as_secs_f32()
    }

    pub(super) fn render(&mut self, dark: bool, accent: ThemeAccentColor, aura: f32) -> Div {
        if self
            .lights
            .as_ref()
            .is_none_or(|l| l.theme != (dark, accent))
        {
            self.lights = Some(Lights::new(dark, accent));
        }
        let lights = self.lights.as_ref().expect("lights initialized above");
        let phase = |period: f64| {
            (self.elapsed.as_secs_f64() * std::f64::consts::TAU / period).sin() as f32
        };
        let glow = |i: usize, x, y, width, height| {
            img(lights.textures[i].clone())
                .absolute()
                .left(relative(x))
                .top(relative(y))
                .w(relative(width))
                .h(relative(height))
                .object_fit(ObjectFit::Fill)
        };
        div()
            .absolute()
            .inset_0()
            .overflow_hidden()
            .opacity(1. - aura)
            .child(glow(
                0,
                -0.32 + 0.19 * phase(83.),
                -0.54 + 0.18 * phase(107.),
                1.24,
                1.31,
            ))
            .child(glow(
                1,
                0.36 + 0.16 * phase(97.),
                -0.25 - 0.24 * phase(71.),
                1.06,
                1.48,
            ))
            .child(glow(
                2,
                -0.11 - 0.23 * phase(113.),
                0.43 + 0.12 * phase(89.),
                1.12,
                1.06,
            ))
    }
}

struct Lights {
    theme: (bool, ThemeAccentColor),
    textures: [Arc<RenderImage>; 3],
}

impl Lights {
    fn new(dark: bool, accent: ThemeAccentColor) -> Self {
        let (r, g, b) = accent.rgb();
        let tint = if accent == ThemeAccentColor::Off {
            [165, 171, 182]
        } else {
            [r, g, b].map(|c| c / 2 + 82)
        };
        let colors = if dark {
            [([213, 216, 220], 42.), (tint, 41.), ([204, 198, 190], 19.)]
        } else {
            [([128, 139, 155], 47.), (tint, 60.), ([174, 155, 145], 30.)]
        };
        Self {
            theme: (dark, accent),
            textures: colors.map(|([r, g, b], alpha)| {
                // GPUI consumes BGRA. Smoothly reach zero opacity at the texture edge.
                const SIDE: u32 = 160;
                let axis = |i| (i as f32 + 0.5) * (2. / SIDE as f32) - 1.;
                let image = image::RgbaImage::from_fn(SIDE, SIDE, |x, y| {
                    let falloff = (1. - axis(x).powi(2) - axis(y).powi(2)).max(0.);
                    image::Rgba([b, g, r, (alpha * falloff.powi(3)).round() as u8])
                });
                Arc::new(RenderImage::new([image::Frame::new(image)]))
            }),
        }
    }
}
