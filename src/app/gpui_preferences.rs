//! Window appearance and theme synchronization.
use super::state::AppState;
use crate::infrastructure::{InterfaceStyle, ThemeAccentColor, ThemeMode};
use gpui::{App, Context, Entity, Subscription, Window, WindowAppearance};
use gpui_component::ThemeMode as ComponentMode;
use gpui_vitra::theme::{Palette, SurfaceStyle, VitraTheme};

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
            let mut theme = VitraTheme::current(cx);
            theme.surface = match style {
                InterfaceStyle::Flat => SurfaceStyle::Flat,
                InterfaceStyle::Glass => SurfaceStyle::Glass,
            };
            let palette = Palette {
                accent: (accent != ThemeAccentColor::Off).then(|| accent.rgb()),
                ..Palette::current(cx)
            };
            theme.apply_with(
                if dark {
                    ComponentMode::Dark
                } else {
                    ComponentMode::Light
                },
                palette,
                cx,
            );
        }
    }
}
