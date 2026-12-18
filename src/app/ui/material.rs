use gpui::{ObjectFit, RenderImage, img, prelude::*, px};
use std::sync::{Arc, LazyLock};

static BACKDROP: LazyLock<Arc<RenderImage>> = LazyLock::new(|| {
    let mut image = image::RgbaImage::new(1024, 768);
    for x in 0..1024 {
        let u = x as f32 / 1024.;
        let waves = [
            (70. + 46. * (u * 9. - 2.).sin() + 13. * (u * 19.).cos(), 1.),
            (
                136. + 26. * (u * 12. + 1.).sin() + 14. * (u * 23.).cos(),
                0.75,
            ),
            (
                80. + 17. * (u * 23. + 0.6).sin() + 6. * (u * 38.).cos(),
                0.95,
            ),
        ];
        for y in 0..768 {
            let v = y as f32;
            let mut light = 0.;
            if y < 225 {
                for (line, strength) in waves {
                    let d = v - line;
                    light += (if y < 210 { 1. } else { (225 - y) as f32 / 15. })
                        * strength
                        * (64. * (-d.abs() / 1.35).exp()
                            + 29. * (-d.abs() / if d > 0. { 5. } else { 24. }).exp());
                }
            }
            let d = (v + u * 270. + 25. * (u * 13.).sin()).rem_euclid(91.) - 45.5;
            light += (if y < 210 { 10. } else { 6. })
                * (-d.abs() / 9.).exp()
                * ((767 - y) as f32 / 40.).min(1.);
            let gray = (12. + light * 0.87) as u8;
            image[(x, y)] = image::Rgba([gray, gray, gray, 255]);
        }
    }
    Arc::new(RenderImage::new([image::Frame::new(image)]))
});
pub(super) fn graphite() -> impl IntoElement {
    img(BACKDROP.clone())
        .absolute()
        .top_0()
        .left_0()
        .w_full()
        .h(px(768.))
        .object_fit(ObjectFit::Fill)
}

pub(super) use gpui_renderer_d3d11::Glass;

// GPUI owns layout, stacking, clipping, event routing and focus. Insert a
// non-interactive paint command between the lower layers and the content.
pub(super) trait GlassExt: ParentElement + Sized {
    fn glass(self, material: Glass) -> Self {
        self.child(layer(material))
    }
}
impl GlassExt for gpui::Div {}

// Component Button paints its built-in label before any extra children.
// Keep the effect underneath the entire native control, including its icon.
pub(crate) const WINDOW_RADIUS: f32 = 8.;
pub(super) const BUTTON_RADIUS: f32 = 6.;
pub(super) const BUTTON_STROKE: f32 = 0.85;
// Textarea supplies this inset internally, independent of the app font scale.
pub(super) const FIELD_SIZE: gpui_component::Size = gpui_component::Size::Small;
pub(super) const FIELD_FONT: f32 = 13.;
pub(super) fn control(
    button: gpui_component::button::Button,
    dark: bool,
    kind: Option<Glass>,
) -> gpui::Div {
    control_surface(styled_button(button, dark), dark, kind).flex_none()
}

pub(super) fn styled_button(
    button: gpui_component::button::Button,
    dark: bool,
) -> gpui_component::button::Button {
    button.when(dark, |b| {
        b.rounded(px(BUTTON_RADIUS)).border(px(BUTTON_STROKE))
    })
}

pub(super) fn control_surface(
    content: impl IntoElement,
    dark: bool,
    kind: Option<Glass>,
) -> gpui::Div {
    gpui::div()
        .relative()
        .flex()
        // Disabled controls keep the native muted stroke without cursor lighting.
        .when_some(kind.filter(|_| dark), |d, k| d.glass(k))
        .child(content)
}

pub(super) fn layer(material: Glass) -> gpui::Canvas<()> {
    glass_layer(
        material,
        match material {
            Glass::Control | Glass::Primary => BUTTON_RADIUS,
            Glass::Field => 0.,
            _ => WINDOW_RADIUS,
        },
    )
}

// Use the same pre-text frost as the editors, clipped to the card corners.
pub(super) fn card_frost() -> gpui::Canvas<()> {
    glass_layer(Glass::Field, WINDOW_RADIUS)
}

// Use the editor underlay even for unavailable formats. The native button
// retains focus, hover, press and disabled text states.
pub(super) fn format_selector(
    button: gpui_component::button::Button,
    enabled: bool,
    progress: Option<impl IntoElement>,
    cx: &gpui::App,
) -> gpui::Div {
    use gpui_component::{ActiveTheme, button::ButtonVariants};
    let theme = cx.theme();
    let surface = gpui::div().relative().flex();
    if theme.is_dark() {
        return surface
            .child(field_with_progress(progress))
            .child(button.ghost().rounded(px(0.)));
    }
    let button = button.rounded(px(2.)).border_1();
    let background = if enabled {
        gpui::rgb(0xffffff).into()
    } else {
        theme.background
    };
    if let Some(fill) = progress {
        surface
            .child(
                gpui::div()
                    .absolute()
                    .inset_0()
                    .rounded(px(2.))
                    .border_1()
                    .border_color(theme.border)
                    .bg(background)
                    .child(fill),
            )
            .child(button.border_color(theme.transparent).bg(theme.transparent))
    } else {
        surface.child(button.border_color(theme.border).bg(background))
    }
}

pub(super) fn format_control(
    button: gpui_component::button::Button,
    dark: bool,
    enabled: bool,
    trigger: impl FnOnce(gpui_component::button::Button) -> gpui::AnyElement,
) -> gpui::Div {
    let radius = super::semantic_ui_metrics::item_card_icon_button_corner_radius();
    gpui::div()
        .relative()
        .flex()
        .when(dark && enabled, |d| {
            d.child(glass_layer(Glass::Control, radius))
        })
        .child(trigger(
            button
                .rounded(px(radius))
                .when(dark, |b| b.border(px(BUTTON_STROKE))),
        ))
}

fn glass_layer(material: Glass, corner: f32) -> gpui::Canvas<()> {
    gpui::canvas(
        |_, _, _| (),
        move |bounds, _, window, _| {
            let radius = match material {
                Glass::Title => 0.,
                Glass::Play => f32::from(bounds.size.height) * 0.5,
                _ => corner,
            };
            material.paint(bounds, radius, window);
        },
    )
    .absolute()
    .inset_0()
}

// GPUI owns pointer capture and cancellation. The highlight fills its caption cell.
pub(super) fn caption(
    id: &'static str,
    width: f32,
    height: f32,
    cx: &gpui::App,
) -> gpui_component::button::Button {
    use gpui::{div, linear_color_stop, linear_gradient, px, rgb, rgba};
    use gpui_component::button::{Button, ButtonCustomVariant, ButtonVariants};
    let clear = rgba(0x00000000).into();
    let variant = ButtonCustomVariant::new(cx)
        .color(clear)
        .hover(clear)
        .active(clear)
        .foreground(rgb(0xf5f5f5).into());
    let close = id == "window-close";
    let highlight = |down: bool| {
        let (top, bottom) = match (close, down) {
            (true, true) => (0xff9584dd, 0xde3939bc),
            (true, false) => (0xff796aaa, 0xcd303076),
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

// Loading locks the action without applying the disabled palette.
// A running action that can still be cancelled remains interactive instead.
pub(super) fn task_button(
    button: gpui_component::button::Button,
    running: bool,
    enabled: bool,
    dark: bool,
) -> gpui_component::button::Button {
    use gpui_component::Disableable;
    button
        .disabled(!running && !enabled)
        .loading(running)
        .when(running && dark, |b| {
            b.bg(gpui::rgba(0xffffff29))
                .border_color(gpui::rgba(0xffffff70))
                .text_color(gpui::rgb(0xffffff))
        })
}

// The panel is a paint-only sibling below the editor. Its stroke cannot
// change the editor's padding or the flex measurements of its parent.
pub(super) fn field_panel() -> gpui::Div {
    field_with_progress(None::<gpui::Div>)
}

// Measure progress inside the field border, independently of the button's
// label padding and the editor's scroll position. Text paints above this layer.
pub(super) fn field_with_progress(progress: Option<impl IntoElement>) -> gpui::Div {
    gpui::div().absolute().inset_0().glass(Glass::Field).child(
        gpui::div()
            .absolute()
            .inset_0()
            .border_1()
            .border_color(gpui::rgb(0x3c3c3c))
            .children(progress),
    )
}

pub(super) fn field_surface(content: impl IntoElement, dark: bool) -> gpui::Div {
    gpui::div()
        .relative()
        .size_full()
        .when(dark, |d| d.child(field_panel()))
        .child(content)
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
