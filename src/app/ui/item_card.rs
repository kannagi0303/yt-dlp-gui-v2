use super::xaml_layout_contracts::RowMeasurements as _;
use crate::app::ui::rell_host::{LayoutSpec, RellUi};
use eframe::egui::{
    self, RichText, Sense, Spinner, TextEdit, TextStyle, TextWrapMode, Ui, WidgetText,
};

use crate::app::site_icon::{SiteIcon, site_icon_image, yt_dlp_site_icon};
use crate::app::state::{AppState, FormatPickerKind, ItemTitleVisualState, ThumbnailRenderSource};
use crate::app::widgets::icon::{AppIcon, icon_image, standard_icon_color};
use crate::app::widgets::url_input::{accent_blue_for_ui, accent_green_for_ui, accent_red_for_ui};
use crate::domain::DownloadContainerPreference;
use crate::infrastructure::DownloadTargetKind;

use super::common::{UiText, cell_label_right};
pub(super) use super::item_card_output_actions::open_export_dialog;
use super::item_card_output_actions::{draw_output_action_arrow_button, row_output_action_button};
use super::item_card_template::{item_detail_column_style, item_thumbnail_column_style};
use super::item_card_thumbnail::paint_thumbnail_image_layers;
use super::xaml_layout_contracts::{LayoutLength, LayoutSize, SingleLineControlRowContract};
use super::{semantic_ui_metrics, xaml_rell_styles};

pub(super) fn item_card_field_row_contract() -> SingleLineControlRowContract {
    semantic_ui_metrics::xaml_single_line_control_row_contract_from_height(
        semantic_ui_metrics::item_card_field_row_height(),
    )
}

fn item_card_action_icon_button_size_for_row(row: SingleLineControlRowContract) -> LayoutSize {
    row.measure_auto_width_ui_element(
        semantic_ui_metrics::xaml_icon_button_ui_element_from_row_contract(row),
    )
}

pub(super) fn item_card_action_column_width_for_row(row: SingleLineControlRowContract) -> f32 {
    item_card_action_icon_button_size_for_row(row).width
}

fn item_card_stretch_width_action_icon_button_size_for_available_width(
    row: SingleLineControlRowContract,
    available_width: f32,
) -> LayoutSize {
    row.measure_stretch_width_ui_element(
        semantic_ui_metrics::xaml_icon_button_ui_element_from_row_contract(row)
            .width(LayoutLength::Star(1.0)),
        available_width,
    )
}

fn item_card_field_label_size_for_available_width(
    row: SingleLineControlRowContract,
    available_width: f32,
) -> LayoutSize {
    let label_width =
        semantic_ui_metrics::item_card_label_inner_width_for_available_width(available_width);
    row.measure_stretch_width_ui_element(
        semantic_ui_metrics::xaml_label_ui_element_from_row_contract_and_width(row, 0.0),
        label_width,
    )
}

fn item_card_stretch_width_field_size_for_available_width(
    row: SingleLineControlRowContract,
    available_width: f32,
) -> LayoutSize {
    row.measure_stretch_width_ui_element(
        semantic_ui_metrics::xaml_stretch_width_ui_element_from_row_contract(row),
        available_width,
    )
}

fn item_card_single_line_text_input_size_for_available_width(
    row: SingleLineControlRowContract,
    available_width: f32,
) -> LayoutSize {
    row.measure_stretch_width_ui_element(
        semantic_ui_metrics::xaml_single_line_text_input_ui_element_from_row_contract(row),
        available_width,
    )
}

fn item_card_layout_size_to_vec2(size: LayoutSize) -> egui::Vec2 {
    egui::vec2(size.width, size.height)
}

pub(super) fn render_video_queue_item(
    layout_ui: &mut RellUi,
    state: &mut AppState,
    index: usize,
) -> super::batch_list_template::QueueCardActions {
    let mut pending_remove_item_id = None;
    let mut pending_cancel_item_id = None;
    let mut pending_export = None;
    let item_id = state.queue_items[index].id;
    let ui = layout_ui.egui_ui();
    let title = state.item_title_text(index);
    let title_hover = title.clone();
    let title_state = state.item_title_visual_state(index);
    let title_loading = state.item_title_is_loading(index);
    let site_icon = state.queue_items[index]
        .metadata()
        .and_then(|metadata| yt_dlp_site_icon(&metadata.extractor_key));
    let item_locked = state.item_is_busy(index);
    let item_cancellable = state.item_has_cancellable_download_workflow(item_id);
    let video_summary = state.selected_format_summary(index, FormatPickerKind::Video);
    let audio_summary = state.selected_format_summary(index, FormatPickerKind::Audio);
    let subtitle_summary = state.selected_format_summary(index, FormatPickerKind::Subtitle);
    let audio_locked = state.item_uses_muxed_video(index);
    let use_seed_compact_layout = state.item_uses_seed_compact_layout(index);
    let show_audio_row = state.item_shows_audio_format_row(index);
    let show_subtitle_row = state.item_shows_subtitle_row(index);
    let video_progress = state.item_progress(index, FormatPickerKind::Video);
    let audio_progress = state.item_progress(index, FormatPickerKind::Audio);
    let subtitle_progress = state.item_progress(index, FormatPickerKind::Subtitle);
    let show_av_progress = state.item_av_progress_visible(index);
    let show_subtitle_progress = state.item_subtitle_progress_visible(index);
    let show_section_row = state.item_shows_download_section_row(index);
    let section_summary = state.selected_download_section_summary(index);
    let item_error_text = state.item_error_text(index);
    let awaiting_delivery = !item_locked
        && item_error_text.is_none()
        && state.queue_items[index].pending_delivery.is_some();
    let item_label_width = visible_item_label_width(
        ui,
        state,
        use_seed_compact_layout,
        show_audio_row,
        show_subtitle_row,
        show_section_row,
    );

    super::item_card_template::show_queue_card(
        layout_ui,
        ("normal-item-card", item_id),
        |layout_ui, item_hovered| {
            super::item_card_template::show_card_thumbnail(layout_ui, site_icon, |ui| {
                let thumbnail_url = state.item_thumbnail_url(index).to_owned();
                let thumbnail_hint = state
                    .localized_thumbnail_hint(state.item_thumbnail_hint(index))
                    .into_owned();
                let duration_text = state.item_duration_text(index).to_owned();
                let thumbnail_source = state.queue_thumbnail_render_source(
                    ui.ctx(),
                    item_id,
                    &[thumbnail_url.clone()],
                    semantic_ui_metrics::item_card_thumbnail_size(),
                );
                row_thumbnail(
                    ui,
                    state,
                    &thumbnail_url,
                    &thumbnail_hint,
                    &duration_text,
                    thumbnail_source,
                );
            });

            layout_ui
                .style(item_detail_column_style())
                .add(|layout_ui| {
                    let ui = layout_ui.egui_ui();
                    let header_height =
                        item_header_height(ui, &title, title_loading, None, ui.available_width());
                    let visible_body_rows = visible_item_body_rows(
                        use_seed_compact_layout,
                        show_audio_row,
                        show_subtitle_row,
                        show_section_row,
                        item_error_text.is_some() || awaiting_delivery,
                    );
                    let body_target_height =
                        semantic_ui_metrics::item_card_body_target_height_for_header_height(
                            header_height,
                        );
                    let body_content_height =
                        semantic_ui_metrics::item_card_body_content_height_for_visible_row_count(
                            visible_body_rows,
                        );
                    let body_spacer =
                        semantic_ui_metrics::item_card_body_spacer_height_for_target_and_content(
                            body_target_height,
                            body_content_height,
                        );
                    let error_color = accent_red_for_ui(ui);
                    let pending_color = ui.visuals().text_color();

                    if item_header_row(
                        layout_ui,
                        &title,
                        &title_hover,
                        title_state,
                        title_loading,
                        None,
                        header_height,
                        state.item_can_remove(index),
                        item_hovered,
                        item_cancellable,
                        state.item_download_stopping(item_id),
                        state.ui_i18n_text_for_key(if state.item_download_stopping(item_id) {
                            "action.stopping"
                        } else if item_cancellable {
                            "action.stop"
                        } else {
                            "action.clear"
                        }),
                    ) {
                        if item_cancellable {
                            pending_cancel_item_id = Some(item_id);
                        } else {
                            pending_remove_item_id = Some(item_id);
                        }
                    }
                    if !use_seed_compact_layout {
                        item_format_summary_row(
                            layout_ui,
                            item_label_width,
                            state.ui_i18n_text_for_key(UiText::VIDEO),
                            &state.localize_message(&video_summary),
                            video_progress,
                            show_av_progress,
                            !item_locked,
                            state.item_can_export(index, DownloadTargetKind::Video),
                            || state.open_format_picker(index, FormatPickerKind::Video),
                            || pending_export = Some((item_id, DownloadTargetKind::Video)),
                        );
                        if show_audio_row {
                            item_format_summary_row(
                                layout_ui,
                                item_label_width,
                                state.ui_i18n_text_for_key(UiText::AUDIO),
                                &state.localize_message(&audio_summary),
                                audio_progress,
                                show_av_progress,
                                !audio_locked && !item_locked,
                                state.item_can_export(index, DownloadTargetKind::Audio),
                                || state.open_format_picker(index, FormatPickerKind::Audio),
                                || pending_export = Some((item_id, DownloadTargetKind::Audio)),
                            );
                        }
                        if show_subtitle_row {
                            item_format_summary_row(
                                layout_ui,
                                item_label_width,
                                state.ui_i18n_text_for_key(UiText::SUBTITLE),
                                &state.localize_message(&subtitle_summary),
                                subtitle_progress,
                                show_subtitle_progress,
                                !item_locked,
                                state.item_can_export(index, DownloadTargetKind::Subtitle),
                                || state.open_format_picker(index, FormatPickerKind::Subtitle),
                                || pending_export = Some((item_id, DownloadTargetKind::Subtitle)),
                            );
                        }
                        if show_section_row {
                            item_download_section_summary_row(
                                layout_ui,
                                item_label_width,
                                state.ui_i18n_text_for_key(UiText::SECTION),
                                &state.localize_message(&section_summary),
                                !item_locked,
                                || state.open_format_picker(index, FormatPickerKind::Section),
                            );
                        }
                    }
                    if let Some(error_text) = item_error_text.as_deref() {
                        item_status_message_row(
                            layout_ui,
                            item_label_width,
                            state.ui_i18n_text_for_key("item.error"),
                            &state.localize_message(error_text),
                            error_color,
                        );
                    } else if awaiting_delivery {
                        item_status_message_row(
                            layout_ui,
                            item_label_width,
                            "",
                            state.ui_i18n_text_for_key("item.status.awaiting_delivery"),
                            pending_color,
                        );
                    }
                    item_rell_spacer(layout_ui, body_spacer);
                    item_file_name_input_row(
                        layout_ui,
                        state,
                        index,
                        !item_locked,
                        item_label_width,
                    );
                });
        },
    );
    super::batch_list_template::QueueCardActions {
        remove: pending_remove_item_id,
        cancel: pending_cancel_item_id,
        export: pending_export,
        ..Default::default()
    }
}

pub(super) fn render_queue_summary(ui: &mut Ui, state: &AppState) {
    let summary = state.queue_summary();
    ui.label(
        RichText::new(format!(
            "{} {}  {} {}  {} {}  {} {}",
            state.ui_i18n_text_for_key("item.all"),
            summary.total,
            state.ui_i18n_text_for_key("item.queued"),
            summary.queued,
            state.ui_i18n_text_for_key("item.done"),
            summary.completed,
            state.ui_i18n_text_for_key("item.failed"),
            summary.failed,
        ))
        .strong(),
    );
}
pub(super) fn render_clear_queue_button(ui: &mut Ui, state: &mut AppState) {
    let response = ui.add_enabled(
        !state.queue_items.is_empty(),
        super::common::icon_text_button(
            ui,
            AppIcon::Eraser,
            state.ui_i18n_text_for_key("item.clear_all"),
        ),
    );
    if response.clicked() {
        state.clear_queue();
    }
}

pub(super) fn render_empty_batch_item_card(
    layout_ui: &mut RellUi,
    state: &AppState,
    metadata: &crate::domain::VideoMetadata,
) {
    let item_label_width =
        visible_item_label_width(layout_ui.egui_ui(), state, false, true, false, false);
    super::item_card_template::show_queue_card(
        layout_ui,
        "empty-batch-item-card",
        |layout_ui, _| {
            layout_ui.style(item_thumbnail_column_style()).ui(|ui| {
                row_thumbnail(
                    ui,
                    state,
                    &metadata.thumbnail_url,
                    state
                        .localized_thumbnail_hint(&metadata.thumbnail_hint)
                        .as_ref(),
                    &metadata.duration_text,
                    ThumbnailRenderSource::DirectUrl,
                );
            });
            layout_ui
                .style(item_detail_column_style())
                .add(|layout_ui| {
                    let ui = layout_ui.egui_ui();
                    let header_title = state.ui_i18n_text_for_key("item.add_a_video_url");
                    let header_height =
                        item_header_height(ui, header_title, false, None, ui.available_width());
                    let visible_body_rows = 3usize;
                    let body_target_height =
                        semantic_ui_metrics::item_card_body_target_height_for_header_height(
                            header_height,
                        );
                    let body_content_height =
                        semantic_ui_metrics::item_card_body_content_height_for_visible_row_count(
                            visible_body_rows,
                        );
                    let body_spacer =
                        semantic_ui_metrics::item_card_body_spacer_height_for_target_and_content(
                            body_target_height,
                            body_content_height,
                        );

                    item_header_row(
                        layout_ui,
                        header_title,
                        "",
                        ItemTitleVisualState::Pending,
                        false,
                        None,
                        header_height,
                        false,
                        false,
                        false,
                        false,
                        "",
                    );
                    for (key, summary) in [
                        (
                            UiText::VIDEO,
                            "item.after_adding_choose_the_video_format_here",
                        ),
                        (
                            UiText::AUDIO,
                            "item.after_adding_choose_the_audio_format_here",
                        ),
                    ] {
                        empty_field_row(
                            layout_ui,
                            item_label_width,
                            state.ui_i18n_text_for_key(key),
                            Some(state.ui_i18n_text_for_key(summary)),
                        );
                    }
                    item_rell_spacer(layout_ui, body_spacer);
                    empty_field_row(
                        layout_ui,
                        item_label_width,
                        state.ui_i18n_text_for_key(UiText::FILE_NAME),
                        None,
                    );
                });
        },
    );
}

fn empty_field_row(tree: &mut RellUi, label_width: f32, label: &str, summary: Option<&str>) {
    let row = item_card_field_row_contract();
    let action = item_card_action_column_width_for_row(row);
    tree.style(item_row_style(row.height, action)).add(|cells| {
        cells
            .style(item_fixed_cell_style(label_width))
            .ui(|ui| cell_label_right(ui, label));
        cells.style(item_flex_cell_style()).ui(|ui| {
            if let Some(text) = summary {
                let _ = draw_picker_summary(ui, text, 0., false, row.height, false);
            } else {
                let _ = draw_file_name_display(ui, "", row.height, 0., false);
            }
        });
        cells.style(item_fixed_cell_style(action)).ui(|ui| {
            if summary.is_some() {
                draw_download_icon_button(ui, row.height, false);
            } else {
                draw_output_action_arrow_button(ui, row.height, false);
            }
        });
    });
}

pub(super) fn item_header_row(
    layout_ui: &mut RellUi,
    title: &str,
    hover_url: &str,
    state: ItemTitleVisualState,
    loading: bool,
    site_icon: Option<SiteIcon>,
    row_height: f32,
    delete_enabled: bool,
    _item_hovered: bool,
    cancellable: bool,
    stopping: bool,
    action_tooltip: &str,
) -> bool {
    let action_size = item_card_action_icon_button_size_for_row(item_card_field_row_contract());
    let mut delete_clicked = false;

    layout_ui
        .style(item_row_style(row_height, action_size.width))
        .add(|layout_ui| {
            if let Some(icon) = site_icon {
                layout_ui
                    .style(item_fixed_cell_style(
                        semantic_ui_metrics::item_card_title_site_icon_column_width(),
                    ))
                    .ui(|ui| {
                        ui.add(site_icon_image(
                            icon,
                            semantic_ui_metrics::item_card_title_site_icon_size(),
                        ));
                    });
            }
            if loading {
                let width = semantic_ui_metrics::item_card_title_spinner_width_from_current_spacing(
                    layout_ui.egui_ui(),
                );
                let mut spinner = item_fixed_cell_style(width);
                spinner.layout.vertical_alignment = egui_rell::VerticalAlignment::Center;
                layout_ui.style(spinner).ui(|ui| {
                    ui.add(
                        Spinner::new().size(semantic_ui_metrics::item_card_title_spinner_size()),
                    );
                });
            }
            layout_ui.style(item_flex_cell_style()).ui(|ui| {
                let color = match state {
                    ItemTitleVisualState::Default => ui.visuals().text_color(),
                    ItemTitleVisualState::Pending => ui.visuals().weak_text_color(),
                    ItemTitleVisualState::Ready => accent_blue_for_ui(ui),
                    ItemTitleVisualState::Completed => accent_green_for_ui(ui),
                    ItemTitleVisualState::Failed => accent_red_for_ui(ui),
                };
                row_item_title_text(ui, title, hover_url, color);
            });
            layout_ui
                .style(xaml_rell_styles::xaml_fixed_size_flex_cell_style(
                    action_size.width,
                    action_size.height,
                ))
                .ui(|ui| {
                    let (icon, color, enabled) = if cancellable {
                        (AppIcon::Stop, ui.visuals().text_color(), !stopping)
                    } else {
                        (AppIcon::WindowClose, accent_red_for_ui(ui), delete_enabled)
                    };
                    let response = ui
                        .add_enabled_ui(enabled, |ui| {
                            // Image-only controls use the compact template slot.
                            ui.spacing_mut().button_padding = egui::Vec2::ZERO;
                            ui.add_sized(
                                item_card_layout_size_to_vec2(action_size),
                                egui::Button::new(icon_image(
                                    icon,
                                    semantic_ui_metrics::item_card_delete_icon_size(),
                                    color,
                                ))
                                .small()
                                .corner_radius(
                                    semantic_ui_metrics::item_card_icon_button_corner_radius(),
                                ),
                            )
                        })
                        .inner
                        .on_hover_text(action_tooltip);
                    if response.clicked() {
                        delete_clicked = true;
                    }
                });
        });

    delete_clicked
}

fn item_format_row_style(row_height: f32, action_width: f32) -> LayoutSpec {
    item_row_style(row_height, action_width)
}

pub(super) fn item_row_style(height: f32, _action_width: f32) -> LayoutSpec {
    xaml_rell_styles::xaml_fixed_height_row_style(
        SingleLineControlRowContract::new(height),
        semantic_ui_metrics::item_card_detail_column_gap(),
    )
}

pub(super) fn item_fixed_cell_style(width: f32) -> LayoutSpec {
    xaml_rell_styles::xaml_fixed_width_stretch_height_gap_style(width)
}

pub(super) fn item_flex_cell_style() -> LayoutSpec {
    xaml_rell_styles::xaml_flex_spacer_cell_style(SingleLineControlRowContract::new(1.0))
}

fn item_rell_spacer(layout_ui: &mut RellUi, height: f32) {
    if height <= 0.0 {
        return;
    }
    layout_ui
        .style(xaml_rell_styles::xaml_fixed_height_block_style(height))
        .ui(|_| {});
}

fn visible_item_body_rows(
    use_seed_compact_layout: bool,
    show_audio_row: bool,
    show_subtitle_row: bool,
    show_section_row: bool,
    show_error_row: bool,
) -> usize {
    let mut rows = 1usize;
    if !use_seed_compact_layout {
        rows += 1;
        if show_audio_row {
            rows += 1;
        }
        if show_subtitle_row {
            rows += 1;
        }
        if show_section_row {
            rows += 1;
        }
    }
    if show_error_row {
        rows += 1;
    }
    rows
}

pub(super) fn item_row_block_height() -> f32 {
    semantic_ui_metrics::item_card_row_block_height()
}

pub(super) fn item_detail_row_gap() -> f32 {
    semantic_ui_metrics::item_card_detail_row_gap()
}

pub(super) fn item_header_height(
    ui: &Ui,
    title: &str,
    loading: bool,
    site_icon: Option<SiteIcon>,
    available_width: f32,
) -> f32 {
    let action_size = item_card_action_icon_button_size_for_row(item_card_field_row_contract());
    let spinner_width = if loading {
        semantic_ui_metrics::item_card_title_spinner_width_from_current_spacing(ui)
    } else {
        0.0
    };
    let site_icon_width = if site_icon.is_some() {
        semantic_ui_metrics::item_card_title_site_icon_occupied_width()
    } else {
        0.0
    };
    let title_width = (available_width
        - action_size.width
        - semantic_ui_metrics::item_card_detail_column_gap()
        - spinner_width
        - site_icon_width)
        .max(0.0);
    let title_height =
        measure_two_line_title_height(ui, title, title_width).min(max_two_line_title_height(ui));
    let spinner_height = if loading {
        semantic_ui_metrics::item_card_loading_spinner_height()
    } else {
        0.0
    };
    let leading_height = if site_icon.is_some() {
        spinner_height.max(semantic_ui_metrics::item_card_title_site_icon_size())
    } else {
        spinner_height
    };

    semantic_ui_metrics::item_card_title_height_for_measured_parts(
        title_height,
        leading_height.max(action_size.height),
    )
}

pub(super) fn visible_item_label_width(
    ui: &Ui,
    state: &AppState,
    use_seed_compact_layout: bool,
    show_audio_row: bool,
    show_subtitle_row: bool,
    show_section_row: bool,
) -> f32 {
    let mut labels = vec![UiText::FILE_NAME];
    if !use_seed_compact_layout {
        labels.push(UiText::VIDEO);
        if show_audio_row {
            labels.push(UiText::AUDIO);
        }
        if show_subtitle_row {
            labels.push(UiText::SUBTITLE);
        }
        if show_section_row {
            labels.push(UiText::SECTION);
        }
    }

    semantic_ui_metrics::item_card_visible_label_width_for_translated_label_keys(ui, state, &labels)
}

fn row_item_title_text(ui: &mut Ui, title: &str, _hover_url: &str, color: egui::Color32) {
    ui.vertical(|ui| {
        ui.add_space(semantic_ui_metrics::item_card_title_text_top_padding());
        let available_width = ui.available_width();
        let job = two_line_title_job(
            title,
            available_width,
            semantic_ui_metrics::item_card_title_font_size(),
            color,
        );
        ui.add(
            egui::Label::new(job)
                .wrap_mode(TextWrapMode::Wrap)
                .selectable(false)
                .sense(Sense::hover()),
        );
    });
}

fn item_title_font_id() -> egui::FontId {
    egui::FontId::new(
        semantic_ui_metrics::item_card_title_font_size(),
        egui::FontFamily::Proportional,
    )
}

fn two_line_title_job(
    text: &str,
    max_width: f32,
    size: f32,
    color: egui::Color32,
) -> egui::text::LayoutJob {
    let font_id = egui::FontId::new(size, egui::FontFamily::Proportional);
    let mut job = egui::text::LayoutJob::simple(text.to_owned(), font_id, color, max_width);
    job.wrap.max_rows = 2;
    job.wrap.break_anywhere = true;
    job.wrap.overflow_character = Some('…');
    job
}

fn measure_two_line_title_height(ui: &Ui, text: &str, max_width: f32) -> f32 {
    semantic_ui_metrics::item_card_two_line_title_height_for_visible_text_and_width(
        ui,
        text,
        max_width,
        item_title_font_id(),
    )
}

fn max_two_line_title_height(ui: &Ui) -> f32 {
    semantic_ui_metrics::item_card_maximum_two_line_title_height_for_font(ui, item_title_font_id())
}

pub(super) fn row_thumbnail(
    ui: &mut Ui,
    state: &AppState,
    thumbnail_url: &str,
    thumbnail_hint: &str,
    duration_text: &str,
    thumbnail_source: ThumbnailRenderSource,
) {
    let size = semantic_ui_metrics::item_card_thumbnail_size();
    let (rect, _) = ui.allocate_exact_size(size, egui::Sense::hover());
    let visuals = &ui.style().visuals.widgets.noninteractive;

    ui.painter()
        .rect_filled(rect, 0.0, ui.visuals().faint_bg_color);
    if !paint_thumbnail_image_layers(ui, rect, &thumbnail_source, thumbnail_url) {
        match thumbnail_source {
            ThumbnailRenderSource::Loading => {
                paint_thumbnail_placeholder(
                    ui,
                    rect,
                    state.ui_i18n_text_for_key("item.loading_thumbnail"),
                    visuals.fg_stroke.color,
                );
            }
            ThumbnailRenderSource::Failed(_error) => {
                paint_thumbnail_placeholder(ui, rect, thumbnail_hint, visuals.fg_stroke.color);
            }
            ThumbnailRenderSource::None
            | ThumbnailRenderSource::DirectUrl
            | ThumbnailRenderSource::Texture(_) => {
                paint_thumbnail_placeholder(ui, rect, thumbnail_hint, visuals.fg_stroke.color);
            }
        }
    }
    ui.painter()
        .rect_stroke(rect, 0.0, visuals.bg_stroke, egui::StrokeKind::Inside);
    paint_duration_badge(ui, rect, duration_text);
}

fn paint_thumbnail_placeholder(ui: &Ui, rect: egui::Rect, text: &str, color: egui::Color32) {
    ui.painter().text(
        rect.center(),
        egui::Align2::CENTER_CENTER,
        text,
        TextStyle::Body.resolve(ui.style()),
        color,
    );
}

pub(super) fn paint_duration_badge(ui: &Ui, rect: egui::Rect, duration_text: &str) {
    let text = duration_text.trim();
    if text.is_empty() {
        return;
    }

    let galley = WidgetText::from(text).into_galley(
        ui,
        Some(TextWrapMode::Extend),
        f32::INFINITY,
        TextStyle::Small,
    );
    let padding = semantic_ui_metrics::item_card_duration_badge_padding();
    let badge_size = galley.size() + padding * 2.0;
    let badge_rect =
        semantic_ui_metrics::item_card_duration_badge_rect_for_container_and_content_size(
            rect, badge_size,
        );

    ui.painter().rect_filled(
        badge_rect,
        semantic_ui_metrics::item_card_duration_badge_corner_radius(),
        egui::Color32::from_rgba_unmultiplied(0, 0, 0, 220),
    );
    ui.painter()
        .galley(badge_rect.min + padding, galley, egui::Color32::WHITE);
}

// RELL clips each control to its slot. Keep the frame inside that slot,
// including when the theme changes the stroke on hover or focus.
fn format_control_stroke(ui: &Ui, response: &egui::Response) -> egui::Stroke {
    let stroke = ui.style().interact(response).bg_stroke;
    if stroke.is_empty() {
        ui.visuals().widgets.noninteractive.bg_stroke
    } else {
        stroke
    }
}

fn draw_download_icon_button(ui: &mut Ui, row_height: f32, enabled: bool) -> egui::Response {
    let row_contract =
        semantic_ui_metrics::xaml_single_line_control_row_contract_from_height(row_height);
    let desired_size = item_card_layout_size_to_vec2(
        item_card_stretch_width_action_icon_button_size_for_available_width(
            row_contract,
            ui.available_width(),
        ),
    );
    let sense = if enabled {
        Sense::click()
    } else {
        Sense::hover()
    };
    let (rect, response) = ui.allocate_exact_size(desired_size, sense);
    let visuals = ui.style().interact(&response);
    let stroke_color = if enabled {
        standard_icon_color(ui)
    } else {
        ui.visuals().weak_text_color()
    };

    ui.painter().rect(
        rect,
        semantic_ui_metrics::item_card_icon_button_corner_radius(),
        visuals.bg_fill,
        format_control_stroke(ui, &response),
        egui::StrokeKind::Inside,
    );
    let icon_size = semantic_ui_metrics::item_card_download_icon_size_for_row_height(rect.height());
    let icon_rect = egui::Rect::from_center_size(rect.center(), egui::vec2(icon_size, icon_size));
    icon_image(AppIcon::Download, icon_size, stroke_color).paint_at(ui, icon_rect);

    response
}

fn draw_picker_summary(
    ui: &mut Ui,
    summary: &str,
    progress: f32,
    show_progress: bool,
    row_height: f32,
    enabled: bool,
) -> egui::Response {
    let row_contract =
        semantic_ui_metrics::xaml_single_line_control_row_contract_from_height(row_height);
    let desired_size = item_card_layout_size_to_vec2(
        item_card_stretch_width_field_size_for_available_width(row_contract, ui.available_width()),
    );
    let sense = if enabled {
        Sense::click()
    } else {
        Sense::hover()
    };
    let (rect, response) = ui.allocate_exact_size(desired_size, sense);
    let response = if enabled {
        response.on_hover_cursor(egui::CursorIcon::PointingHand)
    } else {
        response
    };
    let visuals = ui.style().interact(&response);
    let fill_ratio = if show_progress {
        (progress / 100.0).clamp(0.0, 1.0)
    } else {
        0.0
    };
    let fill_width = rect.width() * fill_ratio;
    let fill_rect =
        egui::Rect::from_min_max(rect.min, egui::pos2(rect.min.x + fill_width, rect.max.y));
    let fill_color = egui::Color32::from_rgb(90, 168, 108);
    let normal_text = visuals.text_color();
    let inverted_text = egui::Color32::from_rgb(15, 28, 18);
    let bg_fill = if enabled {
        ui.visuals().text_edit_bg_color()
    } else {
        item_surface_bg_color(ui)
    };

    let corner_radius = semantic_ui_metrics::item_card_field_corner_radius();
    let border = format_control_stroke(ui, &response);
    ui.painter().rect_filled(rect, corner_radius, bg_fill);
    if fill_width > 0.0 {
        ui.painter()
            .rect_filled(fill_rect, corner_radius, fill_color);
    }
    ui.painter().rect(
        rect,
        corner_radius,
        egui::Color32::TRANSPARENT,
        border,
        egui::StrokeKind::Inside,
    );

    let galley = WidgetText::from(summary).into_galley(
        ui,
        Some(TextWrapMode::Truncate),
        semantic_ui_metrics::item_card_field_text_available_width(rect),
        TextStyle::Body,
    );
    let text_pos =
        semantic_ui_metrics::item_card_field_text_position_for_galley(rect, galley.size());
    ui.painter().galley(text_pos, galley.clone(), normal_text);
    if fill_width > 0.0 {
        ui.painter()
            .with_clip_rect(fill_rect)
            .galley(text_pos, galley, inverted_text);
    }
    response
}

fn draw_status_message(
    ui: &mut Ui,
    message: &str,
    row_height: f32,
    color: egui::Color32,
) -> egui::Response {
    let row_contract =
        semantic_ui_metrics::xaml_single_line_control_row_contract_from_height(row_height);
    let desired_size = item_card_layout_size_to_vec2(
        item_card_stretch_width_field_size_for_available_width(row_contract, ui.available_width()),
    );
    let (rect, response) = ui.allocate_exact_size(desired_size, Sense::hover());
    let bg_fill = item_surface_bg_color(ui);

    ui.painter().rect(
        rect,
        semantic_ui_metrics::item_card_field_corner_radius(),
        bg_fill,
        egui::Stroke::new(
            semantic_ui_metrics::item_card_status_message_stroke_width(),
            color,
        ),
        egui::StrokeKind::Inside,
    );

    let galley = WidgetText::from(message).into_galley(
        ui,
        Some(TextWrapMode::Truncate),
        semantic_ui_metrics::item_card_field_text_available_width(rect),
        TextStyle::Body,
    );
    let text_pos =
        semantic_ui_metrics::item_card_field_text_position_for_galley(rect, galley.size());
    ui.painter().galley(text_pos, galley, color);
    response
}

fn item_surface_bg_color(ui: &Ui) -> egui::Color32 {
    ui.visuals().panel_fill
}

fn file_name_text_edit(
    ui: &mut Ui,
    value: &mut String,
    row_height: f32,
    enabled: bool,
    predicted_conflict: bool,
) -> egui::Response {
    let bg_fill = if enabled {
        ui.visuals().text_edit_bg_color()
    } else {
        item_surface_bg_color(ui)
    };

    let row_contract =
        semantic_ui_metrics::xaml_single_line_control_row_contract_from_height(row_height);
    let size = item_card_single_line_text_input_size_for_available_width(
        row_contract,
        ui.available_width(),
    );
    let mut edit = TextEdit::singleline(value)
        .desired_width(size.width)
        .background_color(bg_fill)
        .margin(semantic_ui_metrics::item_card_field_text_edit_margin());
    if predicted_conflict {
        edit = edit.text_color(accent_red_for_ui(ui));
    }
    ui.add_enabled_ui(enabled, |ui| {
        ui.spacing_mut().interact_size.y = size.height;
        ui.add_sized(size.to_array(), edit)
    })
    .inner
}

fn draw_file_name_display(
    ui: &mut Ui,
    value: &str,
    row_height: f32,
    progress: f32,
    show_progress: bool,
) -> egui::Response {
    let row_contract =
        semantic_ui_metrics::xaml_single_line_control_row_contract_from_height(row_height);
    let desired_size = item_card_layout_size_to_vec2(
        item_card_stretch_width_field_size_for_available_width(row_contract, ui.available_width()),
    );
    let (rect, response) = ui.allocate_exact_size(desired_size, Sense::hover());
    let visuals = ui.style().interact(&response);
    let fill_ratio = if show_progress {
        (progress / 100.0).clamp(0.0, 1.0)
    } else {
        0.0
    };
    let fill_width = rect.width() * fill_ratio;
    let fill_rect =
        egui::Rect::from_min_max(rect.min, egui::pos2(rect.min.x + fill_width, rect.max.y));

    let corner_radius = semantic_ui_metrics::item_card_field_corner_radius();
    ui.painter()
        .rect_filled(rect, corner_radius, item_surface_bg_color(ui));
    if fill_width > 0.0 {
        ui.painter()
            .rect_filled(fill_rect, corner_radius, accent_green_for_ui(ui));
    }
    ui.painter().rect(
        rect,
        corner_radius,
        egui::Color32::TRANSPARENT,
        visuals.bg_stroke,
        egui::StrokeKind::Inside,
    );

    if !value.is_empty() {
        let galley = WidgetText::from(value).into_galley(
            ui,
            Some(TextWrapMode::Truncate),
            semantic_ui_metrics::item_card_field_text_available_width(rect),
            TextStyle::Body,
        );
        let text_pos =
            semantic_ui_metrics::item_card_field_text_position_for_galley(rect, galley.size());
        ui.painter()
            .galley(text_pos, galley.clone(), visuals.text_color());
        if fill_width > 0.0 {
            ui.painter().with_clip_rect(fill_rect).galley(
                text_pos,
                galley,
                egui::Color32::from_rgb(15, 28, 18),
            );
        }
    }

    response
}

pub(super) fn item_download_section_summary_row(
    layout_ui: &mut RellUi,
    label_width: f32,
    label: &str,
    summary: &str,
    enabled: bool,
    on_choose: impl FnOnce(),
) {
    let row_contract = item_card_field_row_contract();
    let row_height = row_contract.height;
    let action_width = item_card_action_column_width_for_row(row_contract);
    let mut choose_clicked = false;

    layout_ui
        .style(item_format_row_style(row_height, action_width))
        .add(|layout_ui| {
            layout_ui
                .style(item_fixed_cell_style(label_width))
                .ui(|ui| {
                    cell_label_right(ui, label);
                });
            layout_ui.style(item_flex_cell_style()).ui(|ui| {
                if draw_picker_summary(ui, summary, 0.0, false, row_height, enabled).clicked() {
                    choose_clicked = true;
                }
            });
            layout_ui
                .style(item_fixed_cell_style(action_width))
                .ui(|ui| {
                    ui.set_max_width(action_width);
                });
        });

    if choose_clicked {
        on_choose();
    }
}

pub(super) fn item_format_summary_row(
    layout_ui: &mut RellUi,
    label_width: f32,
    label: &str,
    summary: &str,
    progress: f32,
    show_progress: bool,
    picker_enabled: bool,
    download_enabled: bool,
    on_choose: impl FnOnce(),
    on_download: impl FnOnce(),
) {
    let row_contract = item_card_field_row_contract();
    let row_height = row_contract.height;
    let action_width = item_card_action_column_width_for_row(row_contract);
    let mut choose_clicked = false;
    let mut download_clicked = false;

    layout_ui
        .style(item_format_row_style(row_height, action_width))
        .add(|layout_ui| {
            layout_ui
                .style(item_fixed_cell_style(label_width))
                .ui(|ui| {
                    cell_label_right(ui, label);
                });
            layout_ui.style(item_flex_cell_style()).ui(|ui| {
                if draw_picker_summary(
                    ui,
                    summary,
                    progress,
                    show_progress,
                    row_height,
                    picker_enabled,
                )
                .clicked()
                {
                    choose_clicked = true;
                }
            });
            layout_ui
                .style(item_fixed_cell_style(action_width))
                .ui(|ui| {
                    ui.set_max_width(action_width);
                    if draw_download_icon_button(ui, row_height, download_enabled).clicked() {
                        download_clicked = true;
                    }
                });
        });

    if choose_clicked {
        on_choose();
    }
    if download_clicked {
        on_download();
    }
}

fn item_status_message_row(
    layout_ui: &mut RellUi,
    label_width: f32,
    label: &str,
    message: &str,
    color: egui::Color32,
) {
    let row_contract = item_card_field_row_contract();
    let row_height = row_contract.height;
    let action_width = item_card_action_column_width_for_row(row_contract);

    layout_ui
        .style(item_format_row_style(row_height, action_width))
        .add(|layout_ui| {
            layout_ui
                .style(item_fixed_cell_style(label_width))
                .ui(|ui| {
                    cell_label_right(ui, label);
                });
            layout_ui.style(item_flex_cell_style()).ui(|ui| {
                let _ = draw_status_message(ui, message, row_height, color);
            });
            layout_ui
                .style(item_fixed_cell_style(action_width))
                .ui(|ui| {
                    ui.set_max_width(action_width);
                });
        });
}

fn item_file_name_input_row(
    layout_ui: &mut RellUi,
    state: &mut AppState,
    index: usize,
    enabled: bool,
    label_width: f32,
) {
    let row_contract = item_card_field_row_contract();
    let row_height = row_contract.height;
    let action_width = item_card_action_column_width_for_row(row_contract);
    let output_path = state.item_output_file_path(index);
    let output_action_mode = state.config.output_file_action_mode;
    let predicted_conflict = if enabled {
        state.predicted_item_filename_conflict(index)
    } else {
        None
    };
    let file_name_progress = state.item_file_name_progress(index);
    let show_file_name_progress = state.item_file_name_progress_visible(index);
    let container_preference = state.queue_items[index].selection.container_preference;
    let resolved_container = state.resolved_item_download_container_extension(index);
    let container_picker_enabled = enabled && state.item_download_container_is_selectable(index);
    let supports_mp4_container = state.item_supports_mp4_download_container(index);
    let supports_webm_container = state.item_supports_webm_download_container(index);
    let item_id = state.queue_items[index].id;
    let mut pending_container = None;

    layout_ui
        .style(item_format_row_style(row_height, action_width))
        .add(|layout_ui| {
            layout_ui
                .style(item_fixed_cell_style(label_width))
                .ui(|ui| {
                    cell_label_right(ui, state.ui_i18n_text_for_key(UiText::FILE_NAME));
                });
            layout_ui.style(item_flex_cell_style()).ui(|ui| {
                if enabled {
                    let response = file_name_text_edit(
                        ui,
                        &mut state.queue_items[index].selection.file_name,
                        row_height,
                        true,
                        predicted_conflict.is_some(),
                    );
                    if response.changed() {
                        state.normalize_item_download_base_name(index);
                        ui.ctx().request_repaint();
                    } else if let Some(path) = predicted_conflict.as_ref() {
                        let _ = response.on_hover_text(path.display().to_string());
                    }
                } else {
                    let _ = draw_file_name_display(
                        ui,
                        &state.queue_items[index].selection.file_name,
                        row_height,
                        file_name_progress,
                        show_file_name_progress,
                    );
                }
            });
            layout_ui
                .style(item_fixed_cell_style(
                    semantic_ui_metrics::item_card_output_container_picker_width(),
                ))
                .ui(|ui| {
                    pending_container = draw_item_output_container_picker(
                        ui,
                        item_id,
                        container_preference,
                        resolved_container.as_deref(),
                        container_picker_enabled,
                        supports_mp4_container,
                        supports_webm_container,
                    );
                });
            layout_ui
                .style(item_fixed_cell_style(action_width))
                .ui(|ui| {
                    ui.set_max_width(action_width);
                    if enabled {
                        if let Some(output_path) = output_path.as_deref() {
                            row_output_action_button(
                                ui,
                                state,
                                output_path,
                                output_action_mode,
                                row_height,
                            );
                        }
                    } else {
                        draw_output_action_arrow_button(ui, row_height, false);
                    }
                });
        });

    if let Some(container) = pending_container {
        state.set_item_download_container_preference(index, container);
    }
}

pub(super) fn draw_item_output_container_picker(
    ui: &mut Ui,
    item_id: crate::domain::QueueItemId,
    preference: DownloadContainerPreference,
    resolved_extension: Option<&str>,
    enabled: bool,
    supports_mp4: bool,
    supports_webm: bool,
) -> Option<DownloadContainerPreference> {
    let slot_size = ui.available_size_before_wrap();
    let label = resolved_extension
        .map(|extension| format!(".{}", extension.trim_start_matches('.')))
        .unwrap_or_else(|| "Auto".to_owned());
    ui.add_enabled_ui(enabled, |ui| {
        ui.spacing_mut().interact_size.y = slot_size.y;
        ui.spacing_mut().button_padding.y = 0.0;
        egui::ComboBox::from_id_salt(("item-output-container", item_id))
            .selected_text(label)
            .width(slot_size.x)
            .truncate()
            .show_ui(ui, |ui| {
                let mut pending = None;
                for (container, label, supported) in [
                    (DownloadContainerPreference::Auto, "Auto", true),
                    (DownloadContainerPreference::Mkv, ".mkv", true),
                    (DownloadContainerPreference::Mp4, ".mp4", supports_mp4),
                    (DownloadContainerPreference::Webm, ".webm", supports_webm),
                ] {
                    let clicked = ui
                        .add_enabled_ui(supported, |ui| {
                            ui.selectable_label(preference == container, label)
                        })
                        .inner
                        .clicked();
                    if clicked {
                        pending = (container != preference).then_some(container);
                        ui.close();
                    }
                }
                pending
            })
            .inner
            .flatten()
    })
    .inner
}
