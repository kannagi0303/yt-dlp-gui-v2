//! The existing main URL row, with GPUI Component input and buttons.
use super::{
    controls::{Button, ButtonState},
    main_tab_dependency_notice::{self as notice, MISSING_YT_DLP_CALLOUT_KEY},
    main_tab_text_fields::url_capability_icons,
    main_tab_url_action::{
        primary_url_action_icon, primary_url_action_uses_icon, url_action_missing_tool,
        url_activity,
    },
    semantic_ui_metrics as metrics,
};
use crate::app::ui::material;
use crate::app::{
    language,
    site_icon::{SiteIcon, gpui_site_icon, site_icon_for_url},
    state::AppState,
    widgets::{gpui_url::UrlField, icon::AppIcon},
};
use crate::infrastructure::DependencyTool;
use gpui::prelude::FluentBuilder;
use gpui::{App, Div, Entity, Hsla, Image, ParentElement, Styled, Window, div, img, px, rgb, svg};
use gpui_component::ActiveTheme;
use std::sync::Arc;

pub(super) struct MainUrlRow {
    pub field: Entity<UrlField>,
    site: Option<(SiteIcon, Arc<Image>)>,
}

impl MainUrlRow {
    pub(super) fn new(field: Entity<UrlField>) -> Self {
        Self { field, site: None }
    }

    pub(super) fn render(
        &mut self,
        model: &Entity<AppState>,
        body_height: f32,
        row_height: f32,
        gap: f32,
        window: &mut Window,
        cx: &mut App,
    ) -> Div {
        let mut editor = model.update(cx, |state, cx| {
            self.field
                .update(cx, |field, cx| field.control(state, window, cx))
        });
        let state = model.read(cx);
        let dark = cx.theme().is_dark();
        let glass = crate::app::ui::material::glass_enabled(cx);
        let size = px(body_height * 0.85);
        let normal = Hsla::from(rgb(if dark { 0xe6e6e6 } else { 0x505050 }));
        if !state.url_input.trim().is_empty() {
            if let Some(site) = site_icon_for_url(&state.url_input) {
                if self.site.as_ref().map(|x| x.0) != Some(site) {
                    self.site = Some((site, gpui_site_icon(site)));
                }
                if let Some((_, image)) = &self.site {
                    editor = editor.prefix(img(image.clone()).size(size));
                }
            } else {
                editor = editor.prefix(
                    svg()
                        .path(AppIcon::Web.path())
                        .text_color(normal)
                        .size(size),
                );
            }
        }
        let icons = url_capability_icons(state);
        if !icons.is_empty() {
            editor = editor.suffix(div().flex().items_center().gap(px(gap)).children(
                icons.into_iter().map(|(icon, tint)| {
                    let color = u32::from_be_bytes([0, tint[0], tint[1], tint[2]]);
                    svg().path(icon.path()).text_color(rgb(color)).size(size)
                }),
            ));
        }
        let enabled = state.clipboard_monitor_enabled();
        let monitor = if enabled {
            AppIcon::MonitorEye
        } else {
            AppIcon::MonitorOff
        };
        let scale = body_height / 15.;
        let monitor_state = model.clone();
        let toggle = Button::new("monitor-clipboard")
            .scale(scale)
            .icon_toggle(enabled)
            .icon(monitor.path())
            .on_click(move |_, _, cx| {
                monitor_state.update(cx, |state, cx| {
                    state.set_monitor_clipboard(!state.clipboard_monitor_enabled());
                    cx.notify();
                })
            });
        let (adding, analyzing) = url_activity(state);
        let cancelling = state.is_adding_batch && state.is_cancelling_batch_add;
        let missing = !adding && !analyzing && !cancelling && url_action_missing_tool(state);
        let button_state = if analyzing || cancelling {
            ButtonState::Loading
        } else if adding {
            ButtonState::InteractiveSpinner
        } else if !missing && state.url_input_locked() {
            ButtonState::Disabled
        } else {
            ButtonState::Ready
        };
        let label = language::text(state.primary_url_action_label_key(), cx);
        let action = model.clone();
        let start = Button::new("url-action")
            .scale(scale)
            .state(button_state)
            .label(label)
            .when(primary_url_action_uses_icon(state), |b| {
                b.icon(primary_url_action_icon(state).path())
            })
            .when(missing, |b| b.solid(notice::button_colors(dark)))
            .on_click(move |_, _, cx| {
                action.update(cx, |state, cx| {
                    if adding {
                        state.cancel_batch_add();
                    } else if missing {
                        state.open_dependency_component(DependencyTool::YtDlp);
                    } else {
                        state.run_primary_url_action();
                    }
                    cx.notify();
                })
            });
        let row = div()
            .relative()
            .flex()
            .items_center()
            .w_full()
            .h(px(row_height))
            .gap(px(gap))
            .child(
                div()
                    .relative()
                    .flex_1()
                    .min_w_0()
                    .h_full()
                    .when(glass, |d| d.child(material::field_panel()))
                    .child(
                        editor
                            .size_full()
                            .appearance(!glass)
                            .rounded(px(0.))
                            .text_size(px(material::FIELD_FONT * scale))
                            .px(material::FIELD_SIZE.input_px())
                            .py_0(),
                    ),
            )
            .child(toggle)
            .child(start);
        if !missing {
            return row;
        }
        let message = language::text(MISSING_YT_DLP_CALLOUT_KEY, cx);
        let notice = div()
            .absolute()
            .right_0()
            .top_full()
            .pt(px(
                metrics::MAIN_MISSING_YT_DLP_CALLOUT_VERTICAL_OFFSET_FROM_ANCHOR,
            ))
            .w(px(metrics::main_missing_yt_dlp_callout_width()))
            .max_w_full()
            .child(
                div()
                    .p(px(6.))
                    .border(px(metrics::main_missing_tool_callout_stroke_width()))
                    .border_color(rgb(notice::CALLOUT_STROKE))
                    .bg(notice::missing_tool_callout_fill(dark))
                    .text_color(notice::button_colors(dark).foreground)
                    .child(message),
            );
        row.child(gpui::deferred(notice))
    }
}
