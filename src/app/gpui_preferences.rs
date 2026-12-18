//! Window appearance and theme synchronization.
use super::state::AppState;
use crate::infrastructure::{InterfaceStyle, ThemeAccentColor, ThemeMode};
use gpui::{App, Context, Entity, Subscription, Window, WindowAppearance};
use gpui_component::{Theme, ThemeMode as ComponentMode};

impl gpui::Global for InterfaceStyle {}

pub(super) struct WindowPreferences {
    applied: Option<(bool, ThemeAccentColor, InterfaceStyle)>,
    _appearance: Subscription,
}

impl WindowPreferences {
    pub(super) fn new(
        state: Entity<AppState>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) -> Self {
        let mode = state.read(cx).config.theme_mode;
        let accent = state.read(cx).config.theme_accent_color;
        let style = state.read(cx).config.interface_style;
        let appearance = cx.observe_window_appearance(window, move |this, window, cx| {
            let config = &state.read(cx).config;
            this.sync(
                config.theme_mode,
                config.theme_accent_color,
                config.interface_style,
                window,
                cx,
            );
        });
        let mut preferences = Self {
            applied: None,
            _appearance: appearance,
        };
        preferences.sync(mode, accent, style, window, cx);
        preferences
    }

    pub(super) fn sync(
        &mut self,
        mode: ThemeMode,
        accent: ThemeAccentColor,
        style: InterfaceStyle,
        window: &mut Window,
        cx: &mut App,
    ) {
        let dark = match mode {
            ThemeMode::Dark => true,
            ThemeMode::Light => false,
            ThemeMode::System => matches!(
                window.appearance(),
                WindowAppearance::Dark | WindowAppearance::VibrantDark
            ),
        };
        if self.applied.replace((dark, accent, style)) != Some((dark, accent, style)) {
            Theme::change(
                if dark {
                    ComponentMode::Dark
                } else {
                    ComponentMode::Light
                },
                Some(window),
                cx,
            );
            cx.set_global(style);
            apply_dev_colors(dark, accent, style == InterfaceStyle::Glass, cx);
        }
    }
}

fn tinted(base: [u8; 3], accent: ThemeAccentColor, weight: f32) -> gpui::Hsla {
    let (r, g, b) = accent.rgb();
    let weight = if accent == ThemeAccentColor::Off {
        0.
    } else {
        weight
    };
    let channel =
        |a: u8, b: u8| (f32::from(a) * (1. - weight) + f32::from(b) * weight).round() as u8;
    gpui::Hsla::from(gpui::rgb(u32::from_be_bytes([
        0,
        channel(base[0], r),
        channel(base[1], g),
        channel(base[2], b),
    ])))
}

// Component uses theme.background for light editors. Keep the window
// one shade below it so the same controls remain distinct without a shadow.
pub(super) fn light_panel(accent: ThemeAccentColor) -> gpui::Hsla {
    tinted([241, 242, 244], accent, 0.035)
}

pub(super) fn dark_panel(accent: ThemeAccentColor, aura: f32) -> gpui::Hsla {
    let solid = tinted([27; 3], accent, 0.024);
    solid.blend(tinted([12; 3], accent, 0.024).opacity(aura))
}

// Dev colors follow Visuals::{dark,light} in egui 0.37 and app::tint_visuals.
// Buttons use the weak fill, which Dev does not tint.
fn apply_dev_colors(dark: bool, accent: ThemeAccentColor, glass: bool, cx: &mut App) {
    let mix = |base, weight| tinted(base, accent, weight);
    let gray = |night, day| mix([if dark { night } else { day }; 3], 0.);
    let panel = [if dark { 27 } else { 248 }; 3];
    Theme::update(cx, |theme| {
        theme.scrollbar_mode = gpui_component::scroll::ScrollbarMode::Always;
        theme.window_radius = gpui::px(super::ui::material::WINDOW_RADIUS);
        theme.popover = mix(panel, if dark { 0.020 } else { 0.052 });
        theme.foreground = gray(230, 80);
        theme.popover_foreground = theme.foreground;
        theme.border = gray(60, 190);
        theme.focus_ring = dark;
        if dark && glass {
            // Sunohozen desktop theme. Keep the Component state machine and
            // translucent fills so the glass below remains visible.
            theme.input = gpui::rgba(0xffffff2c).into();
            theme.button = gpui::rgba(0xffffff0e).into();
            theme.button_hover = gpui::rgba(0xffffff24).into();
            theme.button_active = gpui::rgba(0xffffff38).into();
            theme.button_foreground = gpui::rgb(0xe6e6e6).into();
            theme.title_bar = gpui::rgba(0x03030370).into();
            theme.background = mix([12, 12, 12], 0.024);
            theme.foreground = gpui::rgb(0xe6e6e6).into();
            theme.popover_foreground = theme.foreground;
            theme.popover = gpui_renderer_d3d11::Glass::popover_color();
        } else if dark {
            theme.background = mix([18; 3], 0.024);
            theme.input = theme.border;
            theme.button = gpui::rgb(0x323232).into();
            theme.button_hover = gpui::rgb(0x3f3f3f).into();
            theme.button_active = gpui::rgb(0x4c4c4c).into();
            theme.button_foreground = theme.foreground;
            theme.title_bar = theme.popover;
        } else {
            theme.background = mix([255; 3], 0.012);
            theme.input = theme.border;
            theme.ring = mix([70, 112, 164], 0.30);
            theme.button = mix([225, 228, 232], 0.035);
            theme.button_hover = mix([213, 219, 226], 0.065);
            theme.button_active = mix([194, 202, 212], 0.10);
            theme.button_foreground = gpui::rgb(0x30353b).into();
        }
        if glass && !dark {
            theme.button = gpui::rgba(0xdce3ee18).into();
            theme.button_hover = gpui::rgba(0xa8bfda54).into();
            theme.button_active = gpui::rgba(0x7599c66b).into();
            theme.popover = gpui_renderer_d3d11::Glass::light_popover_color();
        }
        if glass {
            // Native switches and checkmarks share the enabled fill. Keep the
            // thumb and glyph opaque so they remain legible over Aura.
            theme.primary =
                mix(if dark { [26, 136, 190] } else { [12, 101, 180] }, 0.20).opacity(0.90);
            theme.primary_foreground = gpui::rgb(0xffffff).into();
            // Match the unchecked clipboard button. The lens supplies the rim.
            theme.switch = theme.button;
            theme.switch_thumb = gpui::rgb(0xf9fcff).into();
        }
        theme.selection = mix(if dark { [0, 92, 128] } else { [144, 209, 255] }, 0.55);
    });
}
