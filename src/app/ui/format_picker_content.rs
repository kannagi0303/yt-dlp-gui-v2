use crate::app::state::{AppState, FormatPickerKind, FormatPickerViewMode};
use crate::app::ui::rell_host::RellUi;
use crate::domain::FormatOption;
use eframe::egui::Ui;

use super::common::UiText;
use super::xaml_template_renderer::TemplateBlockSlot;
use super::{
    format_picker_filters, format_picker_section, format_picker_subtitle, format_picker_table,
    semantic_ui_metrics, xaml_rell_styles,
};

pub(super) fn show_content_block(
    slot: TemplateBlockSlot,
    layout_ui: &mut RellUi,
    state: &mut AppState,
) {
    super::xaml_template_renderer::show_template_branch_block(slot, layout_ui, |tree| {
        tree.style(Default::default()).ui(|ui| {
            ui.separator();
        });
        let Some(kind) = state.format_picker.kind else {
            state.cancel_format_picker();
            return;
        };
        let fill = xaml_rell_styles::xaml_vertical_grow_root_style();
        match kind {
            FormatPickerKind::Subtitle => tree
                .style(fill)
                .ui(|ui| format_picker_subtitle::render_subtitle_picker_contents(ui, state)),
            FormatPickerKind::Section => tree
                .style(fill)
                .ui(|ui| format_picker_section::render_section_picker_contents(ui, state)),
            FormatPickerKind::Audio | FormatPickerKind::Video => {
                let options = state.format_picker_options(kind);
                let filtered =
                    format_picker_filters::filtered_rows(&options, &state.format_picker.filters);
                sanitize_selected_row(state, options.len());
                auto_select_single_filtered_row(state, &filtered);
                match state.format_picker.view_mode {
                    FormatPickerViewMode::Filter => {
                        if filtered.is_empty() {
                            tree.style(Default::default())
                                .ui(|ui| show_empty_table_message(ui, state));
                        }
                        format_picker_filters::render_format_picker_filters(
                            tree, state, kind, &options,
                        );
                    }
                    FormatPickerViewMode::Table => tree
                        .style(fill)
                        .ui(|ui| render_table_view(ui, state, kind, &options)),
                }
            }
        }
    });
}

fn sanitize_selected_row(state: &mut AppState, options_len: usize) {
    if let Some(selected_row) = state.format_picker.selected_row {
        if selected_row >= options_len {
            state.format_picker.selected_row = None;
        }
    }
}

fn auto_select_single_filtered_row(state: &mut AppState, filtered_rows: &[usize]) {
    if state.format_picker.view_mode == FormatPickerViewMode::Filter && filtered_rows.len() == 1 {
        state.format_picker.selected_row = filtered_rows.first().copied();
    }
}

fn render_table_view(
    ui: &mut Ui,
    state: &mut AppState,
    kind: FormatPickerKind,
    options: &[FormatOption],
) {
    if options.is_empty() {
        show_empty_table_message(ui, state);
    } else {
        format_picker_table::render_format_picker_table(ui, state, kind, options);
    }
}

fn show_empty_table_message(ui: &mut Ui, state: &AppState) {
    ui.add_space(semantic_ui_metrics::format_picker_empty_message_top_vertical_spacing());
    ui.label(state.ui_i18n_text_for_key(UiText::EMPTY_TABLE));
}
