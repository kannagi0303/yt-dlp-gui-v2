//! Shared visual surfaces for populated and empty Standard video cards.
use super::super::{
    controls::Progress,
    material::{self, Glass},
    semantic_ui_metrics as metrics,
};
use super::controls::row;
use gpui::{App, Div, div, prelude::*, px, rgb, rgba};
use gpui_component::ActiveTheme;

pub(super) fn container(list: Div, handle: &gpui::ScrollHandle, cx: &App) -> Div {
    use gpui::{canvas, fill, linear_color_stop, linear_gradient};
    use gpui_component::scroll::{Scrollbar, ScrollbarAxis, ScrollbarMode};
    let dark = cx.theme().is_dark();
    let glass = material::glass_enabled(cx);
    let overflow = handle.max_offset().y > px(0.);
    let gutter = if overflow { Scrollbar::width() } else { px(0.) };
    let measured = handle.clone();
    let viewport = super::controls::scroll("viewport")
        .track_scroll(handle)
        .child(list.pr(gutter));
    let track = Scrollbar::bind_scroll_parent(
        div().relative().size_full().overflow_hidden(),
        std::rc::Rc::new(handle.clone()),
        ScrollbarAxis::Vertical,
    )
    .child(viewport)
    .when(overflow, |d| {
        let tint = if dark { rgb(0xffffff) } else { rgb(0) };
        d.child(
            div().absolute().inset_0().child(
                Scrollbar::vertical(handle)
                    .viewport_from_layout()
                    .mode(ScrollbarMode::Always)
                    .styles(|s| {
                        s.thumb(|t| t.bg(tint.opacity(0.24)))
                            .thumb_hover(|t| t.bg(tint.opacity(0.42)))
                            .thumb_active(|t| t.bg(tint.opacity(0.60)))
                    }),
            ),
        )
    })
    .on_children_prepainted(move |_, window, _| {
        // The scroll range is known only after GPUI lays out the children.
        if overflow != (measured.max_offset().y > px(0.)) {
            window.request_animation_frame();
        }
    })
    .id("batch-list");
    // Read the current scroll range at paint time, including after a resize.
    let fade = |top: bool| {
        let scroll = handle.clone();
        canvas(
            |_, _, _| (),
            move |bounds, _, window, _| {
                let offset = -scroll.offset().y;
                let hidden = if top {
                    offset
                } else {
                    scroll.max_offset().y - offset
                };
                if hidden <= px(0.) {
                    return;
                }
                let strength = (f32::from(hidden) / 8.).min(1.);
                let shadow = rgba(if dark { 0x00000070 } else { 0x00000024 });
                window.paint_quad(fill(
                    bounds,
                    linear_gradient(
                        if top { 180. } else { 0. },
                        linear_color_stop(shadow.opacity(strength), 0.),
                        linear_color_stop(rgba(0), 1.),
                    ),
                ));
            },
        )
        .absolute()
        .left_0()
        .right(gutter)
        .h(px(8.))
    };
    div()
        .relative()
        .size_full()
        .rounded(px(material::WINDOW_RADIUS))
        .overflow_hidden()
        .p(px(4.))
        .when(glass, |d| d.child(material::layer(Glass::Inset)))
        .when(!glass, |d| {
            d.bg(cx.theme().muted).shadow(vec![
                gpui::BoxShadow::new(px(0.), px(1.), rgba(0x00000028).into())
                    .blur_radius(px(4.))
                    .inset(),
            ])
        })
        .child(
            div()
                .relative()
                .size_full()
                .overflow_hidden()
                .child(track)
                .child(fade(true).top_0())
                .child(fade(false).bottom_0()),
        )
}

pub(super) fn frame(scale: f32, cx: &App) -> Div {
    let card = row()
        .items_start()
        .p(px(6. * scale))
        .gap(px(8. * scale))
        .relative();
    if !material::glass_enabled(cx) {
        return card
            .border_1()
            .border_color(cx.theme().border)
            .bg(cx.theme().background);
    }
    // Leave the glass rim exposed. The interior tint stays constant on hover.
    card.child(material::layer(Glass::CardFrost))
        .child(div().absolute().inset(px(1.)).bg(cx.theme().button))
}

pub(super) fn thumbnail(dims: [f32; 2], content: impl IntoElement, cx: &App) -> Div {
    let glass = material::glass_enabled(cx);
    div()
        .relative()
        .flex_none()
        .w(px(dims[0]))
        .h(px(dims[1]))
        .rounded(px(material::WINDOW_RADIUS))
        .overflow_hidden()
        .bg(rgba(0xffffff05))
        .when(!glass, |d| d.border_1().border_color(cx.theme().border))
        .child(content)
        .when(glass, |d| d.child(material::layer(Glass::Panel)))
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
    if material::glass_enabled(cx) {
        field.child(material::field_with_progress(progress))
    } else {
        field
            .border_1()
            .border_color(cx.theme().border)
            .bg(if enabled && !cx.theme().is_dark() {
                rgb(0xffffff).into()
            } else {
                cx.theme().background
            })
            .children(progress)
    }
}
