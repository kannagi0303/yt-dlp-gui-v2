use super::{
    APP_LOGO_BYTES, AppIcon, AppMode, AppState, TitlebarContextAction, choose_mode, choose_tab,
    navigation_tabs, perform_context_action, semantic_ui_metrics as metrics,
    should_show_escape_menu, titlebar_context_action,
};
use crate::app::language::text;
use crate::app::ui::material::{Glass, GlassExt};
use gpui::{
    App, Div, Entity, Image, ImageFormat, Window, WindowControlArea, div, img, prelude::*, px, rgb,
    svg,
};
use gpui_component::{
    ActiveTheme, Disableable, Sizable,
    button::{Button, ButtonVariants},
    menu::{DropdownMenu, PopupMenuItem},
};
use std::sync::Arc;

pub(in crate::app::ui) struct Titlebar(Arc<Image>, Arc<Image>);

impl Default for Titlebar {
    fn default() -> Self {
        Self(
            Arc::new(Image::from_bytes(ImageFormat::Ico, APP_LOGO_BYTES.to_vec())),
            Arc::new(Image::from_bytes(
                ImageFormat::Ico,
                include_bytes!("../../../assets/logo_light.ico").to_vec(),
            )),
        )
    }
}

impl Titlebar {
    pub(in crate::app::ui) fn render(
        &self,
        model: &Entity<AppState>,
        window: &Window,
        cx: &App,
    ) -> Div {
        let state = model.read(cx);
        let messages = state.languages.current();
        let titlebar = messages.scope("titlebar");
        let scale = (state.config.ui_scale_percent as f32 / 100.).clamp(0.8, 2.);
        let active = !state.youtube_login_rescue_dialog_visible();
        let height = px(metrics::titlebar_height() * scale);
        let dark = cx.theme().is_dark();
        let glass = crate::app::ui::material::glass_enabled(cx);
        let icon = |id: AppIcon, size: f32| {
            svg()
                .path(id.path())
                .size(px(size * scale))
                .text_color(rgb(if dark { 0xf5f5f5 } else { 0x005ce6 }))
        };
        let caption = |id: &'static str, width: f32| {
            let bar = metrics::titlebar_height();
            if glass {
                crate::app::ui::material::caption(id, width * scale, bar * scale, cx).small()
            } else {
                Button::new(id)
                    .ghost()
                    .rounded(px(0.))
                    .p_0()
                    .w(px(width * scale))
                    .h(px(bar * scale))
            }
        };
        let mut row = div()
            .flex()
            .items_center()
            .flex_none()
            .h(height)
            .w_full()
            .relative()
            .when(glass, |row| row.glass(Glass::Title))
            .when(!glass, |row| {
                row.border_b(px(metrics::titlebar_separator_stroke_width() * scale))
                    .border_color(cx.theme().border.opacity(0.55))
            })
            .child(
                div()
                    .flex()
                    .items_center()
                    .flex_none()
                    .w(px(metrics::titlebar_app_icon_cell_width() * scale))
                    .pl(px(metrics::titlebar_app_icon_left_margin() * scale))
                    .child(
                        img(if dark { self.0.clone() } else { self.1.clone() })
                            .size(px(metrics::titlebar_app_icon_size() * scale)),
                    ),
            )
            .child(
                div()
                    .id("title-drag")
                    .window_control_area(WindowControlArea::Drag)
                    .flex()
                    .items_center()
                    .flex_1()
                    .min_w_0()
                    .h_full()
                    .overflow_hidden()
                    .pl(px(metrics::titlebar_title_left_padding() * scale))
                    .text_size(px(metrics::titlebar_app_title_font_size() * scale))
                    .text_color(cx.theme().foreground.opacity(0.84))
                    .whitespace_nowrap()
                    .child(crate::infrastructure::runtime_window_title()),
            );
        if let Some(action) = titlebar_context_action(state) {
            let (id, hint, size) = match action {
                TitlebarContextAction::Home => {
                    (AppIcon::Home, "Home", metrics::titlebar_home_icon_size())
                }
                TitlebarContextAction::UpdateSignal => (
                    AppIcon::NewBox,
                    "Updates",
                    metrics::titlebar_update_signal_icon_size(),
                ),
            };
            let target = model.clone();
            row = row.child(
                caption("titlebar-context", 38.)
                    .tooltip(titlebar.text(hint))
                    .disabled(!active)
                    .child(icon(id, size))
                    .on_click(move |_, _, cx| {
                        target.update(cx, |state, cx| {
                            perform_context_action(state, action);
                            cx.notify();
                        })
                    }),
            );
        }
        if should_show_escape_menu(state) {
            let menu = caption("escape-menu", 38.)
                .disabled(!active)
                .tooltip(text("tab.options", cx))
                .child(icon(
                    AppIcon::MenuDown,
                    metrics::titlebar_window_button_icon_size(),
                ));
            let owner = model.clone();
            row = if !active {
                row.child(menu)
            } else {
                row.child(menu.dropdown_menu(move |mut menu, _, cx| {
                    let state = owner.read(cx);
                    if !state.should_show_prepare_tab() {
                        for mode in AppMode::ALL {
                            let target = owner.clone();
                            menu = menu.item(
                                PopupMenuItem::new(text(mode.label_key(), cx))
                                    .checked(mode == state.app_mode())
                                    .on_click(move |_, _, cx| {
                                        target.update(cx, |state, cx| {
                                            choose_mode(state, mode);
                                            cx.notify();
                                        })
                                    }),
                            );
                        }
                        menu = menu.separator();
                    }
                    for (tab, key) in navigation_tabs(state) {
                        let target = owner.clone();
                        menu = menu.item(
                            PopupMenuItem::new(text(key, cx))
                                .checked(state.active_tab == tab)
                                .on_click(move |_, _, cx| {
                                    target.update(cx, |state, cx| {
                                        choose_tab(state, tab);
                                        cx.notify();
                                    })
                                }),
                        );
                    }
                    menu
                }))
            };
        }
        let maximize = if window.is_maximized() {
            (AppIcon::WindowRestore, "Restore")
        } else {
            (AppIcon::WindowMaximize, "Maximize")
        };
        for (area, (symbol, hint)) in [
            (
                WindowControlArea::Min,
                (AppIcon::WindowMinimize, "Minimize"),
            ),
            (WindowControlArea::Max, maximize),
            (WindowControlArea::Close, (AppIcon::WindowClose, "Close")),
        ] {
            let id = match area {
                WindowControlArea::Close => "window-close",
                WindowControlArea::Min => "window-min",
                _ => "window-max",
            };
            let button = caption(id, 34.)
                .accessibility_label(titlebar.text(hint))
                .window_control_area(area)
                .child(icon(symbol, metrics::titlebar_window_button_icon_size()));
            // Windows handles both maximize and restore through HTMAXBUTTON.
            // Consuming mouse-down here prevents GPUI from recording the press.
            let button = if cfg!(windows) && matches!(area, WindowControlArea::Max) {
                button
            } else {
                button
                    .on_mouse_down(gpui::MouseButton::Left, |_, _, cx| cx.stop_propagation())
                    .on_click(move |_, window, _| match area {
                        WindowControlArea::Min => window.minimize_window(),
                        WindowControlArea::Max => window.zoom_window(),
                        WindowControlArea::Close => window.remove_window(),
                        _ => {}
                    })
            };
            row = row.child(button);
        }
        row
    }
}
