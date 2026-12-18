use super::super::{
    common::UiText,
    controls::{Button, Progress},
    material, semantic_ui_metrics as metrics,
};
use super::{controls::*, standard_card};
use crate::{
    app::{state::AppState, widgets::icon::AppIcon},
    domain::DownloadContainerPreference as Container,
    infrastructure::{
        OutputFileActionMode, open_output_file, open_output_folder, output_file_exists,
        output_parent_folder_exists,
    },
};
use gpui::{App, ClipboardItem, Div, Entity, Window, div, prelude::*, px};
use gpui_component::{
    ActiveTheme, Disableable,
    input::{Input, InputEvent, InputState},
    menu::PopupMenuItem,
};
pub(super) struct Name {
    input: Entity<InputState>,
    _changes: gpui::Subscription,
}
pub(super) fn render(
    v: &View,
    index: usize,
    id: u64,
    fields: &mut Fields,
    window: &mut Window,
    cx: &mut App,
) -> Div {
    let conflict = v
        .model
        .update(cx, |s, _| s.predicted_item_filename_conflict(index));
    let s = v.model.read(cx);
    let enabled = !s.item_is_busy(index);
    let selection = &s.queue_items[index].selection;
    let value = selection.file_name.clone();
    let preference = selection.container_preference;
    let output_path = s.item_output_file_path(index);
    let mode = s.config.output_file_action_mode;
    let selectable = enabled && s.item_download_container_is_selectable(index);
    let mp4 = s.item_supports_mp4_download_container(index);
    let webm = s.item_supports_webm_download_container(index);
    let progress = if s.item_file_name_progress_visible(index) {
        Progress::percent(("name-progress", id), s.item_file_name_progress(index))
    } else {
        None
    };
    let label = s
        .resolved_item_download_container_extension(index)
        .map(|ext| format!(".{}", ext.trim_start_matches('.')))
        .unwrap_or_else(|| "Auto".into());
    let editor = fields.names.entry(id).or_insert_with(|| {
        cx.new(|cx| {
            let input = cx.new(|cx| InputState::new(window, cx).default_value(value.clone()));
            let model = v.model.clone();
            let changes = cx.subscribe(
                &input,
                move |_: &mut Name, input, event: &InputEvent, cx| {
                    if matches!(event, InputEvent::Change) {
                        let name = input.read(cx).value().to_string();
                        model.update(cx, |s, cx| {
                            if let Some(i) = s.queue_items.iter().position(|item| item.id == id)
                                && !s.item_is_busy(i)
                                && s.queue_items[i].selection.file_name != name
                            {
                                s.queue_items[i].selection.file_name = name;
                                s.normalize_item_download_base_name(i);
                                cx.notify()
                            }
                        })
                    }
                },
            );
            Name {
                input,
                _changes: changes,
            }
        })
    });
    let input = editor.read(cx).input.clone();
    if input.read(cx).value().as_ref() != value {
        input.update(cx, |input, cx| input.set_value(value, window, cx));
    }
    let h = px(metrics::item_card_field_row_height() * v.scale);
    let name = standard_card::filename(enabled, progress, cx)
        .id(format!("name-{id}"))
        .child(
            Input::new(&input)
                .cleanable(false)
                .readonly(!enabled)
                .appearance(false)
                .rounded(px(0.))
                .text_size(px(material::FIELD_FONT * v.scale))
                .px(material::FIELD_SIZE.input_px())
                .py_0()
                .size_full(),
        )
        .when_some(conflict, |d, p| {
            d.border_1()
                .border_color(cx.theme().danger)
                .tooltip(move |w, cx| {
                    gpui_component::tooltip::Tooltip::new(p.display().to_string()).build(w, cx)
                })
        });
    let model = v.model.clone();
    let container = Button::new(format!("container-{id}"))
        .scale(v.scale)
        .field_action()
        .w(px(
            metrics::item_card_output_container_picker_width() * v.scale
        ))
        .label(label)
        .disabled(!selectable)
        .dropdown_caret(true)
        .dropdown_menu(move |mut menu, _, _| {
            for (kind, text, supported) in [
                (Container::Auto, "Auto", true),
                (Container::Mkv, ".mkv", true),
                (Container::Mp4, ".mp4", mp4),
                (Container::Webm, ".webm", webm),
            ] {
                let model = model.clone();
                menu = menu.item(
                    PopupMenuItem::new(text)
                        .disabled(!supported)
                        .checked(preference == kind)
                        .on_click(move |_, _, cx| {
                            model.update(cx, |s, cx| {
                                if let Some(i) = s.queue_items.iter().position(|item| item.id == id)
                                {
                                    s.set_item_download_container_preference(i, kind);
                                    cx.notify()
                                }
                            })
                        }),
                );
            }
            menu
        });
    let line = standard_card::field_row(v.t(UiText::FILE_NAME, cx), v.scale, cx)
        .child(name)
        .child(container);
    if enabled && output_path.is_none() {
        return line.child(div().size(h));
    }
    let button = Button::new(format!("output-{id}"))
        .scale(v.scale)
        .field_action()
        .disabled(!enabled)
        .icon(AppIcon::ArrowRight.path());
    let path = output_path.unwrap_or_default();
    let model = v.model.clone();
    if mode == OutputFileActionMode::Menu {
        line.child(button.dropdown_menu(move |mut menu, _, cx| {
            for (action, key, available) in [
                (
                    OutputAction::OpenFile,
                    "item.open_file",
                    output_file_exists(&path),
                ),
                (
                    OutputAction::OpenFolder,
                    "item.open_folder",
                    output_parent_folder_exists(&path),
                ),
                (OutputAction::CopyPath, "item.copy_path", true),
            ] {
                let path = path.clone();
                let model = model.clone();
                let label = model.read(cx).ui_i18n_text_for_key(key).to_owned();
                menu = menu.item(PopupMenuItem::new(label).disabled(!available).on_click(
                    move |_, _, cx| {
                        model.update(cx, |s, cx| {
                            perform_output_action(cx, s, &path, action);
                            cx.notify()
                        })
                    },
                ));
            }
            menu
        }))
    } else {
        line.child(button.on_click(move |_, _, cx| {
            model.update(cx, |s, cx| {
                perform_output_action(
                    cx,
                    s,
                    &path,
                    if mode == OutputFileActionMode::OpenFolder {
                        OutputAction::OpenFolder
                    } else {
                        OutputAction::OpenFile
                    },
                );
                cx.notify()
            })
        }))
    }
}
#[derive(Clone, Copy)]
enum OutputAction {
    OpenFile,
    OpenFolder,
    CopyPath,
}

fn perform_output_action(
    cx: &mut App,
    state: &mut AppState,
    output_path: &str,
    action: OutputAction,
) {
    match action {
        OutputAction::OpenFile => match open_output_file(output_path) {
            Ok(()) => state.set_last_action_message("Opened output file."),
            Err(file_error) => match open_output_folder(output_path) {
                Ok(()) => state.set_last_action_message(
                    state.ui_i18n_text_for_key("item.file_not_found_opened_the_output_location"),
                ),
                Err(folder_error) => {
                    state.set_last_action_message(format!("{file_error}; {folder_error}"));
                }
            },
        },
        OutputAction::OpenFolder => match open_output_folder(output_path) {
            Ok(()) => state
                .set_last_action_message(state.ui_i18n_text_for_key("item.opened_output_location")),
            Err(error) => state.set_last_action_message(error),
        },
        OutputAction::CopyPath => {
            cx.write_to_clipboard(ClipboardItem::new_string(output_path.to_owned()));
            state.set_last_action_message(state.ui_i18n_text_for_key("item.copied_output_path"));
        }
    }
}
