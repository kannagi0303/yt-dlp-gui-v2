use gpui::{prelude::*, px};

pub(super) use gpui_renderer_d3d11::Glass;

pub(super) fn glass_enabled(cx: &gpui::App) -> bool {
    use crate::infrastructure::InterfaceStyle;
    cx.try_global::<InterfaceStyle>() == Some(&InterfaceStyle::Glass)
}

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
    glass: bool,
    kind: Option<Glass>,
) -> gpui::Div {
    control_surface(styled_button(button, glass), glass, kind).flex_none()
}

pub(super) fn styled_button(
    button: gpui_component::button::Button,
    glass: bool,
) -> gpui_component::button::Button {
    button.when(glass, |b| {
        b.rounded(px(BUTTON_RADIUS)).border(px(BUTTON_STROKE))
    })
}

pub(super) fn control_surface(
    content: impl IntoElement,
    glass: bool,
    kind: Option<Glass>,
) -> gpui::Div {
    gpui::div()
        .relative()
        .flex()
        // Disabled controls keep the native muted stroke without cursor lighting.
        .when_some(kind.filter(|_| glass), |d, k| d.glass(k))
        .child(content)
}

pub(super) fn layer(material: Glass) -> gpui::Canvas<()> {
    glass_layer(
        material,
        match material {
            Glass::Control | Glass::Primary => BUTTON_RADIUS,
            Glass::Field | Glass::CardFrost => 0.,
            _ => WINDOW_RADIUS,
        },
    )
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
    if glass_enabled(cx) {
        return surface
            .child(field_with_progress(progress))
            .child(button.ghost().rounded(px(0.)));
    }
    let button = button.rounded(px(2.)).border_1();
    let background = if enabled && !theme.is_dark() {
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
    glass: bool,
    enabled: bool,
    trigger: impl FnOnce(gpui_component::button::Button) -> gpui::AnyElement,
) -> gpui::Div {
    let radius = super::semantic_ui_metrics::item_card_icon_button_corner_radius();
    gpui::div()
        .relative()
        .flex()
        .when(glass && enabled, |d| {
            d.child(glass_layer(Glass::Control, radius))
        })
        .child(trigger(
            button
                .rounded(px(radius))
                .when(glass, |b| b.border(px(BUTTON_STROKE))),
        ))
}

pub(super) fn glass_layer(material: Glass, corner: f32) -> gpui::Canvas<()> {
    gpui::canvas(
        |_, _, _| (),
        move |bounds, _, window, cx| {
            use gpui_component::ActiveTheme;
            let radius = match material {
                Glass::Title => 0.,
                Glass::Play => f32::from(bounds.size.height) * 0.5,
                _ => corner,
            };
            material.paint_themed(bounds, radius, window, !cx.theme().is_dark());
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
            // Glass::Field paints the stroke. Reserve the same inset for progress.
            .border_1()
            .border_color(gpui::transparent_black())
            .children(progress),
    )
}

pub(super) fn field_surface(content: impl IntoElement, glass: bool) -> gpui::Div {
    gpui::div()
        .relative()
        .size_full()
        .when(glass, |d| d.child(field_panel()))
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
