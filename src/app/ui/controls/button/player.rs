//! Circular transport face inside a full-size GPUI Component button.
use super::{ComponentButton, material, metrics};
use gpui::{AnyElement, App, Hsla, div, prelude::*, px, rgb};
use gpui_component::{
    ActiveTheme, Selectable,
    button::{ButtonCustomVariant, ButtonVariants},
};
use material::{Glass, GlassExt};

pub(super) struct Disc {
    pub height: f32,
    pub accent: Option<Hsla>,
    pub face: AnyElement,
}

impl Disc {
    pub(super) fn render(
        self,
        button: ComponentButton,
        scale: f32,
        enabled: bool,
        cx: &App,
    ) -> ComponentButton {
        let theme = cx.theme();
        let dark = theme.is_dark();
        let active = self.accent.is_some();
        let tint = self.accent.unwrap_or(theme.button_foreground);
        let alpha = |value: u8| f32::from(value) / 255.;
        let fill = |pressed, hovered| {
            if active || !dark {
                tint.opacity(alpha(metrics::music_button_fill_alpha(
                    active, pressed, hovered,
                )))
            } else if pressed {
                theme.button_active
            } else if hovered {
                theme.button_hover
            } else {
                theme.button
            }
        };
        let stroke = |hovered| {
            if active {
                tint.opacity(alpha(metrics::MAIN_MUSIC_BUTTON_ACTIVE_STROKE_ALPHA))
            } else if hovered {
                tint.opacity(alpha(metrics::MAIN_MUSIC_BUTTON_HOVER_STROKE_ALPHA))
            } else if dark {
                theme.input
            } else {
                tint.opacity(alpha(metrics::MAIN_MUSIC_BUTTON_IDLE_STROKE_ALPHA))
            }
        };
        let open = button.is_open() || button.is_selected();
        let hover_text = self
            .accent
            .unwrap_or_else(|| rgb(if dark { 0xffffff } else { 0 }).into())
            .opacity(alpha(metrics::MAIN_MUSIC_BUTTON_HOVER_FOREGROUND_ALPHA));
        let face = div()
            .id("player-face")
            .size_full()
            .rounded_full()
            .border(px(material::BUTTON_STROKE))
            .border_color(stroke(open))
            .bg(fill(open, open))
            .text_color(if dark || active {
                tint
            } else {
                tint.opacity(alpha(metrics::MAIN_MUSIC_BUTTON_IDLE_FOREGROUND_ALPHA))
            })
            .when(enabled, |d| {
                d.group_hover("player-button", |d| {
                    d.bg(fill(open, true))
                        .border_color(stroke(true))
                        .text_color(hover_text)
                })
                .group_active("player-button", |d| {
                    d.bg(fill(true, true))
                        .border_color(stroke(true))
                        .text_color(hover_text)
                })
            })
            .flex()
            .items_center()
            .justify_center()
            .child(self.face);
        button
            .custom(ButtonCustomVariant::new(cx))
            .group("player-button")
            // The native focus ring follows the button's own corner radii.
            .rounded_full()
            .min_w_0()
            .flex_none()
            .size(px(self.height * scale))
            .p(px(metrics::MAIN_MUSIC_ROUND_BUTTON_RADIUS_INSET * scale))
            .child(
                div()
                    .relative()
                    .size_full()
                    .when(material::glass_enabled(cx) && enabled, |d| d.glass(Glass::Play))
                    .child(face),
            )
    }
}
