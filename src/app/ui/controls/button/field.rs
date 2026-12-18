//! Field-height buttons share row metrics while keeping their own glass surfaces.
use super::{ComponentButton, MenuBuilder, Progress, material, metrics, trigger};
use gpui::{App, Div, SharedString, div, prelude::*, px, svg};
use gpui_component::ActiveTheme;

pub(super) fn selector(
    button: ComponentButton,
    label: Option<SharedString>,
    progress: Option<Progress>,
    scale: f32,
    enabled: bool,
    cx: &App,
) -> Div {
    let button = button
        .compact()
        .text_size(px(13. * scale))
        .child(
            div()
                .flex_1()
                .min_w_0()
                .truncate()
                .text_left()
                .text_size(px(material::FIELD_FONT * scale))
                .children(label),
        )
        .h(px(metrics::item_card_field_row_height() * scale))
        .px(px(6. * scale))
        .py_0()
        .relative()
        .when(progress.is_some(), |b| b.text_color(cx.theme().foreground))
        .flex_1()
        .min_w_0();
    material::format_selector(button, enabled, progress, cx)
        .flex_1()
        .min_w_0()
}

pub(super) fn action(
    button: ComponentButton,
    path: Option<SharedString>,
    scale: f32,
    enabled: bool,
    menu: Option<MenuBuilder>,
    cx: &App,
) -> Div {
    let dark = cx.theme().is_dark();
    let glass = crate::app::ui::material::glass_enabled(cx);
    let height = metrics::item_card_field_row_height() * scale;
    let button = button
        .compact()
        .text_size(px(material::FIELD_FONT * scale))
        .min_w_0()
        .py_0()
        .h(px(height))
        .when(!glass, |b| b.border_1().border_color(cx.theme().border))
        .when_some(path, |b, path| {
            b.p_0().size(px(height)).child(
                svg()
                    .path(path)
                    .text_color(if dark && !enabled {
                        cx.theme().muted_foreground.opacity(0.5)
                    } else {
                        cx.theme().foreground
                    })
                    .flex_none()
                    .size(px(metrics::item_card_download_icon_size_for_row_height(
                        height,
                    ))),
            )
        });
    material::format_control(button, glass, enabled, |b| trigger(b, menu)).flex_none()
}
