//! Window layers in the same order as render_app. The page owns its content.
use super::{
    CONTENT_MARGIN,
    gpui_aura::{Layers, MusicAura},
    gpui_backdrop::Backdrop,
    gpui_wheel::WheelMotion,
    titlebar::Titlebar,
};
use crate::app::{gpui_preferences::WindowPreferences, state::AppState};
use crate::infrastructure::BackgroundLight;
use gpui::{AnyElement, App, Div, Entity, Window, div, prelude::*, px};
use gpui_component::ActiveTheme;

pub(super) struct WindowFrame {
    model: Entity<AppState>,
    preferences: Entity<WindowPreferences>,
    aura: Entity<MusicAura>,
    pub(super) backdrop: Backdrop,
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
            backdrop: Backdrop::default(),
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
        let background = config.ambient_light;
        let ambient = background == BackgroundLight::Ambient;
        let style = config.interface_style;
        let (mode, accent) = (config.theme_mode, config.theme_accent_color);
        self.preferences
            .update(cx, |prefs, cx| prefs.sync(mode, accent, style, window, cx));
        window.set_rem_size(cx.theme().font_size * scale);
        let layers = self.aura.update(cx, |aura, cx| {
            aura.frame(self.model.read(cx), scale, window, cx)
        });
        let idle_aura = background == BackgroundLight::Aura && !layers.has_music_background();
        self.backdrop
            .tick(window, (ambient && layers.progress < 1.) || idle_aura);
        let backdrop = (ambient && layers.progress < 1.).then(|| {
            self.backdrop
                .render(cx.theme().is_dark(), accent, layers.progress)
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
            .bg(if !cx.theme().is_dark() {
                crate::app::gpui_preferences::light_panel(accent)
            } else if background == BackgroundLight::Solid {
                crate::app::gpui_preferences::dark_panel(accent, layers.progress)
            } else {
                crate::app::gpui_preferences::dark_panel(accent, 1.)
            })
            .child(self.wheel.listener())
            .children(backdrop)
            .when(style == crate::infrastructure::InterfaceStyle::Glass, |d| {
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
            .children(layers.window(idle_aura.then(|| self.backdrop.elapsed())))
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
                    .when(ambient && cx.theme().is_dark(), |d| {
                        d.child(super::material::edge_shading())
                    })
                    .child(content),
            )
    }
}
