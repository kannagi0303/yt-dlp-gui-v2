//! The canvas receives its bounds from GPUI, only the original shader paints here.
use super::{
    music_aura_frame::{
        AURA_TARGET_FRAME_INTERVAL, AuraAnimationState, MusicAuraLayer, MusicAuraPresentation,
        WINDOW_MATERIAL_TRANSITION_SECONDS, window_backdrop,
    },
    music_aura_gpu::AuraFrame,
    music_window_ambient_visible, semantic_ui_metrics,
};
use crate::app::{
    state::{AppState, MusicPlayerAuraDisplay},
    widgets::url_input::accent_blue_rgb,
};
use gpui::{App, IntoElement, Styled, Window, canvas, fill, rgba};
use gpui_component::ActiveTheme;
use gpui_renderer_d3d11::AuraLayer;
use std::{
    cell::Cell,
    rc::Rc,
    time::{Duration, Instant},
};

pub(super) struct MusicAura {
    animation: AuraAnimationState,
    presentation: MusicAuraPresentation,
    ambient: AuraLayer,
    player: AuraLayer,
    transition: Option<(Instant, f32, bool)>,
    repaint_pending: Rc<Cell<bool>>,
}

impl Default for MusicAura {
    fn default() -> Self {
        Self {
            animation: AuraAnimationState::new(),
            presentation: MusicAuraPresentation::default(),
            ambient: AuraLayer::default(),
            player: AuraLayer::default(),
            transition: None,
            repaint_pending: Default::default(),
        }
    }
}

impl MusicAura {
    pub(super) fn shortcut(
        &mut self,
        event: &gpui::KeyDownEvent,
        window: &mut Window,
        cx: &mut App,
    ) {
        let key = &event.keystroke;
        if key.key == "f10"
            && key.modifiers.control
            && key.modifiers.shift
            && !key.modifiers.alt
            && !key.modifiers.platform
        {
            self.presentation = self.presentation.toggled();
            window.refresh();
            cx.stop_propagation();
        }
    }

    pub(super) fn frame(
        &mut self,
        state: &AppState,
        ui_scale: f32,
        window: &Window,
        cx: &App,
    ) -> Layers {
        let ambient = music_window_ambient_visible(state, self.presentation.window_layer_enabled());
        let player = state.music_player_visible() && self.presentation.player_layer_enabled();
        let mut progress = 0.;
        if ambient && self.presentation.background_glass_enabled() {
            let now = Instant::now();
            let playing = state.music_player_is_playing();
            let (last, value, previous) =
                self.transition
                    .get_or_insert((now, f32::from(playing), playing));
            let elapsed = if *previous == playing {
                now.duration_since(*last)
            } else {
                // Dev animate_bool_with_time caps the first step after idle at predicted_dt.
                now.duration_since(*last)
                    .min(Duration::from_secs_f32(1. / 60.))
            };
            let step = elapsed.as_secs_f32() / WINDOW_MATERIAL_TRANSITION_SECONDS;
            progress = (*value + if playing { step } else { -step }).clamp(0., 1.);
            self.transition = Some((now, progress, playing));
            if progress != f32::from(playing) {
                window.request_animation_frame();
            }
        }
        let mut display = MusicPlayerAuraDisplay::default();
        if ambient || player {
            display = state.music_player_aura_display();
            if display.primary.is_some() {
                display = self.animation.resolve(display);
                if display.animating && !self.repaint_pending.replace(true) {
                    let pending = self.repaint_pending.clone();
                    window
                        .spawn(cx, async move |cx| {
                            smol::Timer::after(AURA_TARGET_FRAME_INTERVAL).await;
                            pending.set(false);
                            let _ = cx.update_root(|_, window, _| window.refresh());
                        })
                        .detach();
                }
            }
        }
        Layers {
            ui_scale,
            ambient: ambient.then(|| self.ambient.clone()),
            player: player.then(|| self.player.clone()),
            display,
            progress,
            dark: cx.theme().is_dark(),
            presentation: self.presentation,
        }
    }
}

pub(super) struct Layers {
    pub(super) ui_scale: f32,
    ambient: Option<AuraLayer>,
    player: Option<AuraLayer>,
    display: MusicPlayerAuraDisplay,
    pub(super) progress: f32,
    dark: bool,
    pub(super) presentation: MusicAuraPresentation,
}

impl Layers {
    pub(super) fn window(&self) -> Option<impl IntoElement + use<>> {
        self.ambient
            .clone()
            .map(|slot| self.layer(slot, MusicAuraLayer::WindowAmbient, 1.))
    }
    pub(super) fn player(&self) -> Option<impl IntoElement + use<>> {
        self.player.clone().map(|slot| {
            self.layer(
                slot,
                MusicAuraLayer::Player,
                semantic_ui_metrics::main_music_panel_corner_radius(),
            )
        })
    }
    fn layer(
        &self,
        slot: AuraLayer,
        layer: MusicAuraLayer,
        radius: f32,
    ) -> impl IntoElement + use<> {
        let min_extent = 2. * self.ui_scale;
        let frame = AuraFrame {
            // GPUI bounds already include UI zoom. The shader radius is still in Dev points.
            radius: radius * self.ui_scale,
            dark: self.dark,
            layer,
            display: self.display,
            accent: accent_blue_rgb(self.dark).map(|v| f32::from(v) / 255.),
        };
        let tint = window_backdrop(self.dark, self.progress);
        canvas(
            |_, _, _| (),
            move |bounds, _, window, _| {
                if layer == MusicAuraLayer::WindowAmbient && tint[3] != 0 {
                    window.paint_quad(fill(bounds, rgba(u32::from_be_bytes(tint))));
                }
                let width = f32::from(bounds.size.width);
                let height = f32::from(bounds.size.height);
                if frame.display.primary.is_none() || width <= min_extent || height <= min_extent {
                    return;
                }
                let scale = window.scale_factor();
                let bytes = frame.uniform_bytes(
                    (width * scale).round() as u32,
                    (height * scale).round() as u32,
                    scale,
                );
                slot.paint(
                    bounds,
                    bytes.try_into().expect("Dev Aura uniform size"),
                    window,
                );
            },
        )
        .absolute()
        .size_full()
    }
}
