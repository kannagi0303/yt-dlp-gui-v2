use super::super::controls::Button;
use super::super::{about_tab as about, semantic_ui_metrics as metrics};
use super::controls::View;
use super::controls::*;
use crate::{
    app::state::AppState,
    infrastructure::{self, ComponentUpdateStatus, ManagedComponentId},
};
use gpui::{App, prelude::*, *};
use gpui_component::{ActiveTheme, Disableable};
use std::sync::Arc;

fn icon(id: ManagedComponentId) -> Arc<Image> {
    let (_, extension, bytes): (&str, &str, &'static [u8]) = match id {
        ManagedComponentId::App => (
            "yt-dlp-gui-v2",
            "ico",
            include_bytes!("../../../../assets/logo.ico"),
        ),
        ManagedComponentId::YtDlp => (
            "yt-dlp",
            "ico",
            include_bytes!("../../../../assets/component-icons/yt-dlp.ico"),
        ),
        ManagedComponentId::GalleryDl => (
            "gallery-dl",
            "png",
            include_bytes!("../../../../assets/component-icons/gallery-dl.png"),
        ),
        ManagedComponentId::Ffmpeg => (
            "ffmpeg",
            "ico",
            include_bytes!("../../../../assets/component-icons/ffmpeg.ico"),
        ),
        ManagedComponentId::Deno => (
            "deno",
            "svg",
            include_bytes!("../../../../assets/component-icons/deno.svg"),
        ),
        ManagedComponentId::Aria2c => (
            "aria2",
            "png",
            include_bytes!("../../../../assets/component-icons/aria2.png"),
        ),
    };

    static ICONS: std::sync::LazyLock<
        std::sync::Mutex<std::collections::HashMap<&'static [u8], Arc<Image>>>,
    > = std::sync::LazyLock::new(Default::default);
    ICONS
        .lock()
        .unwrap()
        .entry(bytes)
        .or_insert_with(|| {
            Arc::new(Image::from_bytes(
                match extension {
                    "svg" => ImageFormat::Svg,
                    "png" => ImageFormat::Png,
                    _ => ImageFormat::Ico,
                },
                bytes.to_vec(),
            ))
        })
        .clone()
}
fn card(
    v: &View,
    id: ManagedComponentId,
    fields: &mut Fields,
    window: &mut Window,
    cx: &mut App,
) -> gpui::Div {
    let state = v.model.read(cx);
    let entry = about::selected_entry_for_id(state, id);
    let enabled = !state.component_update_running();
    let url = about::component_project_url(id);
    let link = div()
        .id(format!("project-{id:?}"))
        .truncate()
        .text_color(cx.theme().link)
        .when(window.modifiers().control, |e| {
            e.underline().cursor_pointer()
        })
        .child(url)
        .on_click(move |e, _, _| {
            if e.modifiers().control {
                let _ = infrastructure::open_external_url(url);
            }
        });
    let heading = row()
        .child(
            div()
                .font_weight(FontWeight::BOLD)
                .child(about::component_display_name(id)),
        )
        .child(
            div()
                .flex_1()
                .truncate()
                .child(about::version(state, &entry, &v.wake)),
        )
        .children(about::about_header_status_text(state, id));
    let mut body = col().gap(px(1.)).flex_1().child(heading);
    let mut actions = row();
    let update_id = format!("update-{id:?}");
    let install_id = format!("install-{id:?}");
    let update = v.update_button(
        update_id.clone(),
        about::action_label(state, &entry).to_owned(),
        enabled,
        move |s| s.update_component(id),
    );
    if let Some(tool) = id.as_dependency_tool() {
        match id {
            ManagedComponentId::GalleryDl => {
                body = body.child(v.t("about.gallery_dl_description", cx))
            }
            ManagedComponentId::Aria2c => body = body.child(v.t("about.aria2_description", cx)),
            _ => {}
        }
        body = body.child(link);
        let busy = state.dependency_tool_update_is_running(tool);
        let missing = !state.dependency_tool_is_installed(tool);
        let path = if missing {
            if busy {
                about::status_text(state, &entry)
            } else {
                v.t("about.availability.missing", cx)
            }
        } else {
            about::about_display_path(
                state.dependency_tool_path(tool),
                &infrastructure::runtime_paths::application_root(),
            )
        };
        let managed = state.dependency_tool_uses_managed_path(tool);
        let input = fields.input(v, &format!("path-{id:?}"), &path, "", None, window, cx);
        actions = actions.child(div().flex_1().min_w_0().h(px(v.height())).child(input));
        if v.updating(&install_id) || (!busy && missing && !v.updating(&update_id)) {
            actions = actions.child(v.update_button(
                install_id,
                v.t("about.install", cx),
                enabled,
                move |s| s.install_dependency_tool(tool),
            ))
        } else if v.updating(&update_id)
            || (!busy && managed && about::should_show_update_button(&entry))
        {
            actions = actions.child(update)
        }
        actions = actions.child(v.action_button(
            format!("browse-{id:?}"),
            v.t("advance.browse", cx),
            true,
            move |s| about::choose_dependency_tool_path(s, tool),
        ));
    } else {
        actions = actions.child(div().flex_1().min_w_0().child(link));
        if entry.status == ComponentUpdateStatus::PendingRestart {
            let model = v.model.clone();
            actions = actions.child(
                Button::new("restart")
                    .scale(v.scale)
                    .compact_surface()
                    .disabled(!enabled)
                    .child(v.t("about.restart", cx))
                    .on_click(move |_, window, cx| {
                        let close =
                            model.update(cx, |s, cx| match s.restart_to_apply_app_update() {
                                Ok(()) => true,
                                Err(error) => {
                                    s.last_action = error;
                                    cx.notify();
                                    false
                                }
                            });
                        if close {
                            window.remove_window()
                        }
                    }),
            );
        } else if v.updating(&update_id) || about::should_show_update_button(&entry) {
            actions = actions.child(update)
        } else {
            actions = actions.child(about::status_text(state, &entry))
        }
    }
    row()
        .w_full()
        .flex_none()
        .p(px(6. * v.scale))
        .border(px(v.scale))
        .border_color(cx.theme().border)
        .rounded(px(4. * v.scale))
        .child(
            div()
                .flex_none()
                .size(px(44. * v.scale))
                .flex()
                .items_center()
                .justify_center()
                .child(img(icon(id)).size(px(44. * 44. / 52. * v.scale))),
        )
        .child(body.child(actions))
}
pub(super) fn render(
    v: &View,
    fields: &mut Fields,
    window: &mut Window,
    cx: &mut App,
) -> AnyElement {
    let app = card(v, ManagedComponentId::App, fields, window, cx);
    let gap = px(metrics::about_component_card_vertical_gap() * v.scale);
    let mut pool = scroll("about-components").flex_1().gap(gap);
    for id in about::about_component_ids() {
        if let Some(key) = match id {
            ManagedComponentId::YtDlp => Some("about.core_tools"),
            ManagedComponentId::GalleryDl => Some("about.extension_tools"),
            _ => None,
        } {
            pool = pool.child(
                div()
                    .font_weight(FontWeight::BOLD)
                    .border_b_1()
                    .border_color(cx.theme().border)
                    .child(v.t(key, cx)),
            );
        }
        pool = pool.child(card(v, id, fields, window, cx));
    }
    let s = v.model.read(cx);
    let enabled = !s.component_update_running();
    let mut footer = row().child(div().flex_1().truncate().child(about::footer(s)));
    for (key, action) in [
        (
            "about.install_dependencies",
            AppState::install_missing_required_dependencies as fn(&mut AppState),
        ),
        ("about.check_updates", AppState::check_component_updates),
        ("about.update_all", AppState::update_all_managed_components),
    ] {
        if key == "about.install_dependencies"
            && !s.has_missing_required_dependencies()
            && !v.updating(key)
        {
            continue;
        }
        footer = footer.child(v.update_button(key, v.t(key, cx), enabled, action))
    }
    col()
        .size_full()
        .gap(gap)
        .child(app)
        .child(pool)
        .child(footer)
        .into_any_element()
}
