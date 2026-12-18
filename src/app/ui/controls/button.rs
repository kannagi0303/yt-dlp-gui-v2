use super::super::{material, semantic_ui_metrics as metrics};
use super::Progress;
use gpui::{
    AnyElement, App, ClickEvent, Context, ElementId, Rgba, SharedString, StyleRefinement, Window,
    prelude::*, px, rgb, svg,
};
use gpui_component::{
    ActiveTheme, Disableable, Selectable, Sizable,
    button::{Button as ComponentButton, ButtonCustomVariant, ButtonVariants},
    menu::{DropdownMenu, PopupMenu},
    spinner::Spinner,
};

mod field;
mod player;

#[derive(Clone, Copy, PartialEq, Eq)]
pub enum ButtonState {
    Ready,
    Disabled,
    /// The native loading indicator locks pointer and keyboard activation.
    Loading,
    /// Replace the icon with a spinner but keep the action available.
    InteractiveSpinner,
}

pub struct SolidButtonColors {
    pub fill: Rgba,
    pub foreground: Rgba,
    pub stroke: Rgba,
}

enum Appearance {
    Primary,
    Secondary,
    IconToggle { checked: bool },
    Field { progress: Option<Progress> },
    FieldAction,
    Compact,
    CompactSurface,
    Player(player::Disc),
}

type MenuBuilder = Box<dyn Fn(PopupMenu, &mut Window, &mut Context<PopupMenu>) -> PopupMenu>;

/// The native button owns focus, hit testing, menu activation and disabled states.
#[derive(IntoElement)]
pub struct Button {
    inner: ComponentButton,
    appearance: Appearance,
    label: Option<SharedString>,
    icon: Option<SharedString>,
    scale: f32,
    state: ButtonState,
    solid: Option<SolidButtonColors>,
    menu: Option<MenuBuilder>,
}

impl Button {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            inner: ComponentButton::new(id),
            appearance: Appearance::Primary,
            label: None,
            icon: None,
            scale: 1.,
            state: ButtonState::Ready,
            solid: None,
            menu: None,
        }
    }

    pub fn secondary(mut self) -> Self {
        self.appearance = Appearance::Secondary;
        self
    }

    pub fn icon_toggle(mut self, checked: bool) -> Self {
        self.appearance = Appearance::IconToggle { checked };
        self
    }

    pub fn field(mut self, progress: Option<Progress>) -> Self {
        self.appearance = Appearance::Field { progress };
        self
    }

    /// A field-height icon or menu trigger next to an editor or selector.
    pub fn field_action(mut self) -> Self {
        self.appearance = Appearance::FieldAction;
        self
    }

    /// Compact controls use their parent's surface and sizing.
    pub fn compact(mut self) -> Self {
        self.appearance = Appearance::Compact;
        self
    }

    /// Use the native compact metrics with a standalone glass surface.
    pub fn compact_surface(mut self) -> Self {
        self.appearance = Appearance::CompactSurface;
        self
    }

    /// Keep the entire transport cell clickable around its inset circular face.
    pub fn player(
        mut self,
        height: f32,
        accent: Option<gpui::Hsla>,
        face: impl IntoElement,
    ) -> Self {
        self.appearance = Appearance::Player(player::Disc {
            height,
            accent,
            face: face.into_any_element(),
        });
        self
    }

    pub fn tooltip(mut self, text: impl Into<SharedString>) -> Self {
        self.inner = self.inner.tooltip(text);
        self
    }

    pub fn dropdown_caret(mut self, visible: bool) -> Self {
        self.inner = self.inner.dropdown_caret(visible);
        self
    }

    pub fn dropdown_menu(
        mut self,
        build: impl Fn(PopupMenu, &mut Window, &mut Context<PopupMenu>) -> PopupMenu + 'static,
    ) -> Self {
        self.menu = Some(Box::new(build));
        self
    }

    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    pub fn icon(mut self, path: impl Into<SharedString>) -> Self {
        self.icon = Some(path.into());
        self
    }

    pub fn scale(mut self, scale: f32) -> Self {
        self.scale = scale;
        self
    }

    pub fn state(mut self, state: ButtonState) -> Self {
        self.state = state;
        self
    }

    pub fn solid(mut self, colors: SolidButtonColors) -> Self {
        self.solid = Some(colors);
        self
    }

    pub fn on_click(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.inner = self.inner.on_click(handler);
        self
    }
}

impl Disableable for Button {
    fn disabled(mut self, disabled: bool) -> Self {
        if disabled {
            self.state = ButtonState::Disabled;
        } else if self.state == ButtonState::Disabled {
            self.state = ButtonState::Ready;
        }
        self
    }
}

// Native popovers set open independently of the persistent playback mode.
impl Selectable for Button {
    fn selected(mut self, selected: bool) -> Self {
        self.inner = self.inner.selected(selected);
        self
    }

    fn is_selected(&self) -> bool {
        self.inner.is_selected()
    }

    fn open(mut self, open: bool) -> Self {
        self.inner = self.inner.open(open);
        self
    }

    fn is_open(&self) -> bool {
        self.inner.is_open()
    }
}

impl Styled for Button {
    fn style(&mut self) -> &mut StyleRefinement {
        self.inner.style()
    }
}

impl ParentElement for Button {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.inner.extend(elements);
    }
}

// Attach the menu to the native trigger, inside the glass surface.
fn trigger(button: ComponentButton, menu: Option<MenuBuilder>) -> AnyElement {
    match menu {
        Some(build) => button.dropdown_menu(build).into_any_element(),
        None => button.into_any_element(),
    }
}

impl RenderOnce for Button {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let dark = cx.theme().is_dark();
        let enabled = self.state != ButtonState::Disabled;
        let loading = self.state == ButtonState::Loading;
        let button = material::task_button(self.inner, loading, enabled, dark);
        let glass = material::glass_enabled(cx) && self.solid.is_none();
        let icon_size = px(metrics::DEV_INTERACT_HEIGHT * 0.72 * self.scale);
        let height = px(metrics::ACTION_HEIGHT * self.scale);
        let mut button = match self.appearance {
            Appearance::Player(disc) => {
                return trigger(
                    disc.render(button, self.scale, enabled && !loading, cx),
                    self.menu,
                );
            }
            Appearance::Field { progress } => {
                return field::selector(button, self.label, progress, self.scale, enabled, cx)
                    .into_any_element();
            }
            Appearance::FieldAction => {
                let button = button.when_some(self.label, |b, label| b.child(label));
                return field::action(button, self.icon, self.scale, enabled, self.menu, cx)
                    .into_any_element();
            }
            Appearance::Compact | Appearance::CompactSurface => button.compact(),
            Appearance::IconToggle { checked } => button
                .compact()
                .min_w_0()
                .p_0()
                .size(height)
                .when(checked, |b| {
                    let tint = cx.theme().selection;
                    if !glass {
                        return b.bg(tint);
                    }
                    // Leave the refracted rim visible through every checked state.
                    b.custom(
                        ButtonCustomVariant::new(cx)
                            .color(gpui::rgba(0xffffff28).into())
                            .hover(tint.opacity(0.60))
                            .active(tint.opacity(0.32))
                            .foreground(rgb(if dark { 0xffffff } else { 0x005ce6 }).into()),
                    )
                    .bg(tint.opacity(0.42))
                }),
            Appearance::Primary | Appearance::Secondary => {
                // The interactive spinner and text-only buttons keep their intrinsic width.
                let reserve_icon = loading
                    || (self.icon.is_some() && self.state != ButtonState::InteractiveSpinner);
                button.h(height).py_0().when(reserve_icon, |b| {
                    b.min_w(px(
                        metrics::STANDARD_ICON_TEXT_BUTTON_WIDTH_MINIMUM * self.scale
                    ))
                })
            }
        };
        let tint = if let Some(colors) = self.solid {
            button = button
                .bg(colors.fill)
                .text_color(colors.foreground)
                .border(px(metrics::standard_paint_hairline_stroke_width()))
                .border_color(colors.stroke);
            colors.foreground.into()
        } else if matches!(self.appearance, Appearance::IconToggle { checked: true }) {
            rgb(if dark { 0xffffff } else { 0x005ce6 }).into()
        } else if dark && !enabled {
            cx.theme().muted_foreground.opacity(0.5)
        } else {
            rgb(if dark { 0xe6e6e6 } else { 0x005ce6 }).into()
        };
        // ComponentButton inserts its own loading spinner before the content.
        // Custom SVGs precede the label, so both use the native child slot.
        let button = match self.state {
            ButtonState::Loading => button,
            ButtonState::InteractiveSpinner => button.child(Spinner::new().with_size(icon_size)),
            _ => button.when_some(self.icon, |b, path| {
                b.child(
                    svg()
                        .path(path)
                        .when(
                            matches!(self.appearance, Appearance::IconToggle { .. }),
                            |s| s.flex_none(),
                        )
                        .size(icon_size)
                        .text_color(tint),
                )
            }),
        };
        let standalone = matches!(self.appearance, Appearance::CompactSurface);
        let button = button.when_some(self.label, |b, label| {
            if standalone {
                b.label(label)
            } else {
                b.child(label)
            }
        });
        if matches!(self.appearance, Appearance::Compact) || (standalone && !glass) {
            return trigger(button, self.menu);
        }
        let kind = if matches!(self.appearance, Appearance::Primary) {
            material::Glass::Primary
        } else {
            material::Glass::Control
        };
        material::control_surface(
            trigger(material::styled_button(button, glass), self.menu),
            glass,
            enabled.then_some(kind),
        )
        .flex_none()
        .into_any_element()
    }
}
