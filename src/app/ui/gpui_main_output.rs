use super::{
    AppIcon, AppMode, AppState, DownloadContainerPicker, DownloadContainerPreference,
    TargetSelectMode, UiText, batch_download_state, main_download_label_key, origin_download_state,
    select_origin_output_file, select_output_folder, semantic_ui_metrics, target_selection,
};
use crate::app::language::text;
use crate::app::ui::controls::{Button, ButtonState};
use crate::app::ui::material;
use crate::app::widgets::gpui_url::path_decorations;
use crate::infrastructure::DependencyTool;
use gpui::prelude::FluentBuilder;
use gpui::{App, AppContext, Div, Entity, ParentElement, Styled, Window, div, px};
use gpui_component::{
    ActiveTheme, Disableable,
    input::{Input, InputState},
    menu::PopupMenuItem,
};

pub(in crate::app::ui) struct OutputRow {
    path: Entity<InputState>,
    dark: Option<bool>,
}

impl OutputRow {
    pub(in crate::app::ui) fn new(window: &mut Window, cx: &mut App) -> Self {
        Self {
            path: cx.new(|cx| InputState::new(window, cx)),
            dark: None,
        }
    }

    pub(in crate::app::ui) fn render(
        &mut self,
        model: &Entity<AppState>,
        height: f32,
        gap: f32,
        window: &mut Window,
        cx: &mut App,
    ) -> Div {
        let dark = cx.theme().is_dark();
        let glass = crate::app::ui::material::glass_enabled(cx);
        let path = model.read(cx).output_dir_display();
        let changed = self.dark.replace(dark) != Some(dark);
        if changed || self.path.read(cx).value().as_str() != path {
            self.path.update(cx, |input, cx| {
                if input.value().as_str() != path {
                    input.set_value(path.clone(), window, cx);
                }
                input.set_decorations(path_decorations(&path, dark), cx);
            });
        }
        let state = model.read(cx);
        let scale = (state.config.ui_scale_percent as f32 / 100.).clamp(0.8, 2.);
        let (mode, enabled) = target_selection(state);
        let target_icon = match mode {
            TargetSelectMode::Folder => AppIcon::FolderMoveOutline,
            TargetSelectMode::OriginSaveAs => AppIcon::ContentSave,
        };
        let target_state = model.clone();
        let target = Button::new("output-target")
            .secondary()
            .scale(scale)
            .disabled(!enabled)
            .icon(target_icon.path())
            .label(text(UiText::TARGET_DIR, cx))
            .on_click(move |_, _, cx| {
                target_state.update(cx, |state, cx| {
                    match mode {
                        TargetSelectMode::Folder => select_output_folder(state),
                        TargetSelectMode::OriginSaveAs => select_origin_output_file(state),
                    }
                    cx.notify();
                })
            });
        let mut row = div()
            .flex()
            .items_center()
            .w_full()
            .h(px(height))
            .gap(px(gap))
            .child(target)
            .child(
                div()
                    .relative()
                    .flex_1()
                    .min_w_0()
                    .h_full()
                    .when(glass, |d| d.child(material::field_panel()))
                    .child(
                        Input::new(&self.path)
                            .readonly(true)
                            .cleanable(false)
                            .size_full()
                            .appearance(!glass)
                            .rounded(px(0.))
                            .text_size(px(material::FIELD_FONT * scale))
                            .px(material::FIELD_SIZE.input_px())
                            .py_0(),
                    ),
            );
        if let Some(picker) = DownloadContainerPicker::resolve(state) {
            let auto = state.languages.current().scope("output").text("Auto");
            let label = picker
                .resolved_extension
                .as_deref()
                .map(|s| format!(".{}", s.trim_start_matches('.')))
                .unwrap_or_else(|| auto.clone());
            let picker_state = model.clone();
            let trigger = Button::new("output-container")
                .secondary()
                .scale(scale)
                .rounded(px(material::BUTTON_RADIUS))
                .child(
                    div()
                        .text_size(px(material::FIELD_FONT * scale))
                        .child(label),
                )
                .disabled(!picker.enabled)
                .w(px(
                    semantic_ui_metrics::item_card_output_container_picker_width() * scale,
                ));
            let trigger = trigger.when(picker.enabled, |b| {
                b.dropdown_menu(move |mut menu, _, _| {
                    use DownloadContainerPreference::*;
                    for (value, label, supported) in [
                        (Auto, auto.as_str(), true),
                        (Mkv, ".mkv", true),
                        (Mp4, ".mp4", picker.supports_mp4),
                        (Webm, ".webm", picker.supports_webm),
                    ] {
                        let state = picker_state.clone();
                        let checked = picker.preference == value;
                        menu = menu.item(
                            PopupMenuItem::new(label.to_owned())
                                .checked(checked)
                                .disabled(!supported)
                                .on_click(move |_, _, cx| {
                                    if !checked {
                                        state.update(cx, |state, cx| {
                                            if state
                                                .queue_items
                                                .first()
                                                .is_some_and(|item| item.id == picker.item_id)
                                            {
                                                state.set_item_download_container_preference(
                                                    0, value,
                                                );
                                                cx.notify();
                                            }
                                        });
                                    }
                                }),
                        );
                    }
                    menu
                })
            });
            row = row.child(trigger);
        }
        let origin = state.app_mode() == AppMode::Origin;
        let (stop, enabled, missing) = if origin {
            origin_download_state(state)
        } else {
            let (enabled, missing) = batch_download_state(state);
            (false, enabled, missing)
        };
        let button_state = if origin && state.origin_download_stopping() {
            ButtonState::Loading
        } else if enabled {
            ButtonState::Ready
        } else {
            ButtonState::Disabled
        };
        let download_icon = if stop {
            AppIcon::Stop
        } else {
            AppIcon::Download
        };
        let download = model.clone();
        row.child(
            Button::new("main-download")
                .scale(scale)
                .state(button_state)
                .icon(download_icon.path())
                .label(text(main_download_label_key(state), cx))
                .on_click(move |_, _, cx| {
                    download.update(cx, |state, cx| {
                        if missing {
                            state.open_dependency_component(DependencyTool::YtDlp);
                        } else if origin {
                            state.request_origin_download();
                        } else {
                            state.request_main_download();
                        }
                        cx.notify();
                    })
                }),
        )
    }
}
