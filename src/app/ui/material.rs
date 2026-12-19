//! Application chrome and shared control materials.
use gpui::{prelude::*, px};
pub(super) use gpui_vitra::controls::surface::{
    BUTTON_RADIUS, FIELD_FONT, FIELD_SIZE, Glass, GlassExt, WINDOW_RADIUS, control, field_input,
    field_panel, field_surface, field_with_progress, glass_enabled, layer,
};

// GPUI owns pointer capture and cancellation. The highlight fills its caption cell.
pub(super) fn caption(
    id: &'static str,
    width: f32,
    height: f32,
    cx: &gpui::App,
) -> gpui_component::button::Button {
    use gpui::{div, linear_color_stop, linear_gradient, px, rgb, rgba};
    use gpui_component::ActiveTheme;
    use gpui_component::button::{Button, ButtonCustomVariant, ButtonVariants};
    let dark = cx.theme().is_dark();
    let clear = rgba(0x00000000).into();
    let variant = ButtonCustomVariant::new(cx)
        .color(clear)
        .hover(clear)
        .active(clear)
        .foreground(rgb(if dark { 0xf5f5f5 } else { 0x005ce6 }).into());
    let close = id == "window-close";
    let highlight = |down: bool| {
        let (top, bottom) = match (close, down) {
            (true, true) => (0xff9584dd, 0xde3939bc),
            (true, false) => (0xff796aaa, 0xcd303076),
            (false, true) if !dark => (0x37629c55, 0x37629c38),
            (false, false) if !dark => (0x37629c30, 0x37629c18),
            (false, true) => (0xf7fcff68, 0x8ccfff3c),
            (false, false) => (0xf4faff39, 0xb4d9ff12),
        };
        linear_gradient(
            155.,
            linear_color_stop(rgba(top), 0.),
            linear_color_stop(rgba(bottom), 1.),
        )
    };
    Button::new(id)
        .custom(variant)
        .rounded(px(0.))
        .p_0()
        .h(px(height))
        .w(px(width))
        .group(id)
        .child(
            div()
                .id("feedback")
                .absolute()
                .inset_0()
                .group_hover(id, |el| el.bg(highlight(false)))
                .group_active(id, |el| el.bg(highlight(true))),
        )
}

// Sunohozen's edge fades, composited over the backdrop before any controls.
pub(super) fn edge_shading() -> gpui::Div {
    use gpui::{div, linear_color_stop, linear_gradient, rgba};
    let fade = |height, from, to| {
        div()
            .absolute()
            .left_0()
            .right_0()
            .h(px(height))
            .bg(linear_gradient(
                180.,
                linear_color_stop(rgba(from), 0.),
                linear_color_stop(rgba(to), 1.),
            ))
    };
    div()
        .absolute()
        .inset_0()
        .child(fade(19., 0x06060672, 0x06060600).top_0())
        .child(fade(26., 0x0c0c0c00, 0x0c0c0cb0).bottom_0())
}
