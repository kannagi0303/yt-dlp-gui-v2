//! Window layers in the same order as render_app. The page owns its content.
use super::{
    CONTENT_MARGIN,
    gpui_aura::{Layers, MusicAura},
    gpui_wheel::WheelMotion,
    titlebar::Titlebar,
};
use crate::app::{gpui_preferences::WindowPreferences, state::AppState};
use gpui::{AnyElement, App, Div, Entity, Window, div, prelude::*, px};
use gpui_component::ActiveTheme;

pub(super) struct WindowFrame {
    model: Entity<AppState>,
    preferences: Entity<WindowPreferences>,
    aura: Entity<MusicAura>,
    titlebar: Titlebar,
    wheel: WheelMotion,
}

impl WindowFrame {
    pub(super) fn new(model: Entity<AppState>, window: &mut Window, cx: &mut App) -> Self {
        let preferences = cx.new(|cx| WindowPreferences::new(model.clone(), window, cx));
        Self {
            model,
            preferences,
            aura: cx.new(|_| MusicAura::default()),
            titlebar: Titlebar::default(),
            wheel: WheelMotion::default(),
        }
    }

    pub(super) fn render(
        &mut self,
        window: &mut Window,
        cx: &mut App,
        page: impl FnOnce(&Entity<AppState>, &Layers, &mut Window, &mut App) -> AnyElement,
    ) -> Div {
        let config = &self.model.read(cx).config;
        let scale = (config.ui_scale_percent as f32 / 100.).clamp(0.8, 2.);
        let (mode, accent) = (config.theme_mode, config.theme_accent_color);
        self.preferences
            .update(cx, |prefs, cx| prefs.sync(mode, accent, window, cx));
        window.set_rem_size(cx.theme().font_size * scale);
        let layers = self.aura.update(cx, |aura, cx| {
            aura.frame(self.model.read(cx), scale, window, cx)
        });
        let title = self.titlebar.render(&self.model, window, cx);
        let content = page(&self.model, &layers, window, cx);
        let aura = self.aura.clone();
        let margin = CONTENT_MARGIN;
        let last = window.mouse_position();
        let wheel = self.wheel.clone();
        div()
            .relative()
            .size_full()
            .flex()
            .flex_col()
            .overflow_hidden()
            .bg(cx.theme().background)
            .child(self.wheel.listener())
            .when(cx.theme().is_dark(), |d| {
                d.child(super::material::graphite())
            })
            .when(cx.theme().is_dark(), |d| {
                d.on_mouse_move(move |event, w, _| {
                    if (event.position.x - last.x).abs() >= px(2.)
                        || (event.position.y - last.y).abs() >= px(2.)
                    {
                        w.refresh()
                    }
                })
            })
            .text_color(cx.theme().foreground)
            .capture_key_down(move |event, window, cx| {
                wheel.cancel();
                aura.update(cx, |aura, cx| aura.shortcut(event, window, cx))
            })
            .children(layers.window())
            .child(title)
            .child(
                div()
                    .relative()
                    .flex()
                    .flex_col()
                    .flex_1()
                    .min_h_0()
                    .min_w_0()
                    .pl(px(f32::from(margin.left) * scale))
                    .pr(px(f32::from(margin.right) * scale))
                    .pt(px(f32::from(margin.top) * scale))
                    .pb(px(f32::from(margin.bottom) * scale))
                    .when(cx.theme().is_dark(), |d| {
                        d.child(super::material::edge_shading())
                    })
                    .child(content),
            )
    }
}
