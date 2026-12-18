//! Shared visual surfaces for populated and empty Standard video cards.
use super::super::{
    controls::Progress,
    material::{self, Glass, GlassExt},
    semantic_ui_metrics as metrics,
};
use super::controls::row;
use gpui::{App, Div, div, prelude::*, px, rgb, rgba};
use gpui_component::ActiveTheme;

pub(super) fn frame(scale: f32, cx: &App) -> Div {
    let radius = px(material::WINDOW_RADIUS);
    let card = row()
        .items_start()
        .p(px(6. * scale))
        .gap(px(8. * scale))
        .relative()
        .rounded(radius);
    if !cx.theme().is_dark() {
        return card
            .border_1()
            .border_color(cx.theme().border)
            .bg(cx.theme().background)
            .hover(|d| d.bg(gpui::rgb(0xffffff)));
    }
    // Paint frost and the neutral tint below the rim and every child. Only
    // the tint reacts to hover, so the content and hit targets stay fixed.
    card.group("standard-card")
        .child(material::card_frost())
        .child(
            div()
                .absolute()
                .inset_0()
                .rounded(radius)
                .bg(cx.theme().button)
                .group_hover("standard-card", |d| d.bg(rgba(0xffffff16))),
        )
        .glass(Glass::Card)
}

pub(super) fn thumbnail(dims: [f32; 2], content: impl IntoElement, cx: &App) -> Div {
    let dark = cx.theme().is_dark();
    div()
        .relative()
        .flex_none()
        .w(px(dims[0]))
        .h(px(dims[1]))
        .rounded(px(material::WINDOW_RADIUS))
        .overflow_hidden()
        .bg(rgba(0xffffff05))
        .when(!dark, |d| d.border_1().border_color(cx.theme().border))
        .child(content)
        .when(dark, |d| d.child(material::layer(Glass::Panel)))
}

pub(super) fn title(text: String, scale: f32) -> Div {
    div()
        .flex_1()
        .min_w_0()
        .text_size(px(14. * scale))
        .line_height(px(16. * scale))
        .line_clamp(2)
        .child(text)
}

pub(super) fn field_row(label: String, scale: f32, cx: &App) -> Div {
    row()
        .gap(px(metrics::CLASSIC_GAP * scale))
        .flex_none()
        .h(px(metrics::item_card_field_row_height() * scale))
        .child(
            div()
                .flex_none()
                .whitespace_nowrap()
                .text_size(px(12. * scale))
                .text_color(cx.theme().foreground.opacity(0.78))
                .child(label),
        )
}

pub(super) fn filename(enabled: bool, progress: Option<Progress>, cx: &App) -> Div {
    let field = div().flex_1().min_w_0().h_full().relative();
    if cx.theme().is_dark() {
        field.child(material::field_with_progress(progress))
    } else {
        field
            .border_1()
            .border_color(cx.theme().border)
            .bg(if enabled {
                rgb(0xffffff).into()
            } else {
                cx.theme().background
            })
            .children(progress)
    }
}
