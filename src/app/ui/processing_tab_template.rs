use super::xaml_template_renderer::{show_full_height_page_template, show_template_ui_block};
use crate::app::state::AppState;
use eframe::egui::Ui;
use egui_rell::template::{block, fill, rows};

pub(super) fn render_log_tab(ui: &mut Ui, state: &mut AppState) {
    show_full_height_page_template(
        ui,
        "processing-log",
        rows([fill(block(()))]),
        &mut |slot, (), layout_ui| {
            show_template_ui_block(slot, layout_ui, |ui| {
                super::processing_log_viewer::render_log_tab(ui, state)
            });
        },
    );
}
