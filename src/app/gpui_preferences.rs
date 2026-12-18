//! Window-level preferences. The selected Dev locale remains the fallback for
//! every key, including English fallback for incomplete translations.
use super::state::AppState;
use crate::infrastructure::{ThemeAccentColor, ThemeMode, runtime_paths::application_root};
use gpui::{App, Context, Entity, Global, Subscription, Window, WindowAppearance};
use gpui_component::{Theme, ThemeMode as ComponentMode};
use localeyaml::{Event, I18n};

struct LanguageOverrides(I18n);
impl Global for LanguageOverrides {}

fn install_language(cx: &mut App) {
    if cx.has_global::<LanguageOverrides>() {
        return;
    }
    let mut overrides = I18n::default();
    let path = application_root().join(concat!(env!("CARGO_BIN_NAME"), ".lang"));
    let (tx, rx) = smol::channel::bounded(1);
    match overrides.watch(path, move |event| match event {
        Event::Updated => {
            let _ = tx.try_send(());
        }
        Event::Invalid => eprintln!("Invalid language file, keeping previous translations"),
        Event::Stopped => eprintln!("Language watcher stopped"),
    }) {
        Ok(()) => cx
            .spawn(async move |cx| {
                while rx.recv().await.is_ok() {
                    cx.update(|cx| cx.refresh_windows());
                }
            })
            .detach(),
        Err(error) => eprintln!("Could not watch language file: {error}"),
    }
    cx.set_global(LanguageOverrides(overrides));
}

pub(super) fn text(key: &'static str, state: &AppState, cx: &App) -> String {
    let source = state.ui_i18n_text_for_key(key);
    let (scope, name) = key.rsplit_once('.').unwrap_or(("", key));
    cx.global::<LanguageOverrides>()
        .0
        .scope(scope)
        .key(name, source)
}

pub(super) struct WindowPreferences {
    applied: Option<(bool, ThemeAccentColor)>,
    _appearance: Subscription,
}

impl WindowPreferences {
    pub(super) fn new(
        state: Entity<AppState>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) -> Self {
        install_language(cx);
        let mode = state.read(cx).config.theme_mode;
        let accent = state.read(cx).config.theme_accent_color;
        let appearance = cx.observe_window_appearance(window, move |this, window, cx| {
            let config = &state.read(cx).config;
            this.sync(config.theme_mode, config.theme_accent_color, window, cx);
        });
        let mut preferences = Self {
            applied: None,
            _appearance: appearance,
        };
        preferences.sync(mode, accent, window, cx);
        preferences
    }

    pub(super) fn sync(
        &mut self,
        mode: ThemeMode,
        accent: ThemeAccentColor,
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
        if self.applied.replace((dark, accent)) != Some((dark, accent)) {
            Theme::change(
                if dark {
                    ComponentMode::Dark
                } else {
                    ComponentMode::Light
                },
                Some(window),
                cx,
            );
            apply_dev_colors(dark, accent, cx);
        }
    }
}

// Dev colors follow Visuals::{dark,light} in egui 0.37 and app::tint_visuals.
// Buttons use the weak fill, which Dev does not tint.
fn apply_dev_colors(dark: bool, accent: ThemeAccentColor, cx: &mut App) {
    let (r, g, b) = accent.rgb();
    let mix = |base: [u8; 3], weight: f32| {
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
    };
    let gray = |night, day| mix([if dark { night } else { day }; 3], 0.);
    let panel = [if dark { 27 } else { 248 }; 3];
    Theme::update(cx, |theme| {
        theme.scrollbar_mode = gpui_component::scroll::ScrollbarMode::Always;
        theme.window_radius = gpui::px(super::ui::material::WINDOW_RADIUS);
        theme.background = mix(panel, if dark { 0.024 } else { 0.060 });
        theme.popover = mix(panel, if dark { 0.020 } else { 0.052 });
        theme.foreground = gray(140, 80);
        theme.popover_foreground = theme.foreground;
        theme.border = gray(60, 190);
        theme.button = gray(50, 230);
        theme.button_hover = gray(64, 220);
        theme.button_active = gray(40, 165);
        theme.button_foreground = gray(215, 60);
        if dark {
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
        }
        theme.selection = mix(if dark { [0, 92, 128] } else { [144, 209, 255] }, 0.55);
    });
}
