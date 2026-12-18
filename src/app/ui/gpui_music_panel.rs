use super::{MusicPanelNode, music_panel_template, panel_rgba};
use crate::app::ui::material::{Glass, GlassExt, WINDOW_RADIUS};
use crate::app::{
    state::{AppState, MusicLyricsDisplayLine, MusicPlayerAuraDisplay},
    ui::{
        gpui_aura::Layers,
        gpui_template,
        main_tab_music_controls::gpui_controls::Controls,
        main_tab_music_lyrics::{MusicLyricsVisual, music_lyrics_visual_target},
        semantic_ui_metrics as metrics,
    },
};
use gpui::{App, Context, Div, Entity, Window, div, prelude::*, px, rgba};
use gpui_component::ActiveTheme;
use std::time::Instant;

pub(in crate::app::ui) struct Player {
    controls: Entity<Controls>,
    lyrics: Option<(MusicLyricsVisual, Instant)>,
}

impl Player {
    pub(in crate::app::ui) fn new(model: Entity<AppState>, cx: &mut Context<Self>) -> Self {
        Self {
            controls: cx.new(|cx| Controls::new(model, cx)),
            lyrics: None,
        }
    }

    pub(in crate::app::ui) fn render(
        &mut self,
        model: &Entity<AppState>,
        layers: &Layers,
        body_size: f32,
        spacing: f32,
        window: &mut Window,
        cx: &mut App,
    ) -> Option<(Div, f32)> {
        if !model.read(cx).music_player_visible() {
            return None;
        }
        let line = model.update(cx, |state, _| state.music_current_lyrics_display());
        let display = model.read(cx).music_player_aura_display();
        let scale = layers.ui_scale;
        let row_height = metrics::DEV_INTERACT_HEIGHT;
        let font = body_size + metrics::MAIN_MUSIC_LYRICS_FONT_SIZE_DELTA_FROM_BODY;
        let lyrics_height = line.as_ref().map(|_| {
            (font + metrics::MAIN_MUSIC_LYRICS_ROW_EXTRA_HEIGHT_FROM_TEXT_METRICS).max(row_height)
        });
        let controls_height = metrics::main_music_player_control_row_height(row_height);
        let player_height = metrics::main_music_player_height_from_control_row(controls_height);
        let height = metrics::main_music_panel_height_for_content(player_height, lyrics_height);
        let template = music_panel_template(
            line,
            lyrics_height.unwrap_or_default(),
            player_height,
            display,
        );
        let rows = gpui_template::scaled(template, scale, &mut |node| {
            let cell = div().h(px(node.height() * scale)).w_full();
            match node {
                MusicPanelNode::Lyrics {
                    line, aura_display, ..
                } => cell.child(self.lyrics(&line, aura_display, font, scale, window, cx)),
                MusicPanelNode::Player { aura_display, .. } => {
                    cell.child(self.controls.update(cx, |controls, cx| {
                        controls.render(controls_height, spacing, scale, aura_display, window, cx)
                    }))
                }
            }
            .into_any_element()
        });
        let dark = cx.theme().is_dark();
        let glass = crate::app::ui::material::glass_enabled(cx);
        let base = u32::from(cx.theme().background.to_rgb()).to_be_bytes();
        let fill = panel_rgba(
            dark,
            [base[0], base[1], base[2]],
            layers.presentation,
            layers.progress,
        );
        let radius = if glass {
            px(WINDOW_RADIUS)
        } else {
            px(metrics::main_music_panel_corner_radius() * scale)
        };
        // Draw the rim outside the flex layout so both themes keep the full row padding.
        let rim = div().absolute().inset_0().rounded(radius);
        let rim = if glass && dark {
            rim.border_1().border_color(rgba(0xffffff2a))
        } else {
            rim.border(px(scale)).border_color(cx.theme().border)
        };
        let panel = div()
            .absolute()
            .bottom_0()
            .w_full()
            .h(px(height * scale))
            .rounded(radius)
            .when(glass, |d| d.glass(Glass::Player).shadow_lg())
            .when(!glass, |d| d.bg(rgba(u32::from_be_bytes(fill))))
            .children(layers.player())
            .child(
                rows.size_full()
                    .px(px(metrics::MAIN_MUSIC_PANEL_HORIZONTAL_PADDING * scale))
                    .py(px(metrics::MAIN_MUSIC_PANEL_VERTICAL_PADDING * scale)),
            )
            .child(rim);
        Some((panel, height * scale))
    }

    fn lyrics(
        &mut self,
        line: &MusicLyricsDisplayLine,
        display: MusicPlayerAuraDisplay,
        font: f32,
        scale: f32,
        window: &Window,
        cx: &App,
    ) -> Div {
        let target = music_lyrics_visual_target(display);
        let now = Instant::now();
        let (visual, tick) = self.lyrics.get_or_insert((target, now));
        visual.advance(target, now.duration_since(*tick).as_secs_f32().min(0.05));
        *tick = now;
        let fade = line.fade.clamp(0., 1.);
        if fade < 1. || display.animating {
            window.request_animation_frame();
        }
        let [r, g, b, _] = u32::from(cx.theme().foreground.to_rgb()).to_be_bytes();
        let color = visual.color([r, g, b]);
        let radius = px((0.72 / (window.scale_factor() * scale)).clamp(0.38, 0.72) * scale);
        let text = |s: &str, alpha: f32| {
            let layer = |color| {
                div()
                    .absolute()
                    .inset_0()
                    .flex()
                    .items_center()
                    .justify_center()
                    .text_size(px(font * scale))
                    .text_color(rgba(color))
                    .child(div().truncate().child(s.to_owned()))
            };
            let outline = (visual.outline_alpha(alpha) * 255.).round() as u32;
            div().absolute().inset_0().children([
                layer(outline).ml(radius).mr(-radius),
                layer(outline).mr(radius).ml(-radius),
                layer(outline).mt(radius).mb(-radius),
                layer(outline).mb(radius).mt(-radius),
                layer(u32::from_be_bytes([
                    color[0],
                    color[1],
                    color[2],
                    (alpha * 255.).round() as u8,
                ])),
            ])
        };
        div()
            .relative()
            .size_full()
            .children(
                line.previous
                    .as_deref()
                    .filter(|_| fade < 1.)
                    .map(|s| text(s, 1. - fade)),
            )
            .child(text(&line.current, fade.max(0.001)))
    }
}
