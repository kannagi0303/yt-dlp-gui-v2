use crate::app::ui::rell_host::RellUi;
use eframe::egui::Ui;

use crate::app::state::AppState;

use super::semantic_ui_metrics;
use super::settings_detail_template::{
    SettingsDetailNode, render_settings_detail_header, render_settings_detail_page,
};
use super::xaml_template_renderer::{TemplateBlockSlot, show_template_branch_block};

pub(super) fn render_download_conversion_detail_page(ui: &mut Ui, state: &mut AppState) {
    let mut show_block = |slot, node, layout_ui: &mut RellUi| {
        show_conversion_detail_block(slot, node, layout_ui, state);
    };
    render_settings_detail_page(
        ui,
        "advance-download-conversion-page-scroll",
        "advance-download-conversion-detail-rell",
        semantic_ui_metrics::download_conversion_detail_header_to_body_vertical_spacing(),
        &mut show_block,
    );
}

fn show_conversion_detail_block(
    slot: TemplateBlockSlot,
    node: SettingsDetailNode,
    layout_ui: &mut RellUi,
    state: &mut AppState,
) {
    match node {
        SettingsDetailNode::Header => {
            show_template_branch_block(slot, layout_ui, |layout_ui| render_header(layout_ui, state))
        }
        SettingsDetailNode::Body => show_template_branch_block(slot, layout_ui, |layout_ui| {
            super::processing_conversion_template::render_processing_settings_content_branch(
                layout_ui, state,
            );
        }),
    }
}

fn render_header(layout_ui: &mut RellUi, state: &mut AppState) {
    render_settings_detail_header(
        layout_ui,
        state,
        "advance.download_conversion",
        AppState::close_advance_detail_page,
    );
}
