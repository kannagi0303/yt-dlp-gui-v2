use crate::app::ui::rell_host::RellUi;
use eframe::egui::Ui;

use crate::app::state::AppState;

use super::common::settings_rell_scroll_content;
use super::semantic_ui_metrics;
use super::settings_components::SettingsFormLayout;
use super::xaml_template_renderer::show_auto_height_branch_template;
use super::xaml_ui_nodes::{TemplateNode, auto_block_rows};

#[derive(Clone, Copy)]
enum AdvanceRootNode {
    ConfigSource,
    Network,
    PostProcessing,
    DownloadProcessing,
    Aria2,
}

type AdvanceRootTemplate = TemplateNode<AdvanceRootNode>;

#[derive(Clone, Copy)]
struct AdvanceLayoutMetrics {
    label_width: f32,
    form: SettingsFormLayout,
}

pub(super) fn render_advance_root_page(ui: &mut Ui, state: &mut AppState) {
    let id = ui.scope_id().with("advance-tab-scroll");
    let restored = state.advance_root_scroll_offset();
    if let Some(offset) = egui_rell::scroll_offset(ui.ctx(), id) {
        state.remember_advance_root_scroll_offset(offset);
    }
    let metrics = advance_layout_metrics(ui, state);
    settings_rell_scroll_content(ui, id, restored, |layout_ui| {
        show_advance_root_template(advance_root_template(), layout_ui, state, metrics)
    });
}

fn advance_root_template() -> AdvanceRootTemplate {
    auto_block_rows([
        AdvanceRootNode::ConfigSource,
        AdvanceRootNode::Network,
        AdvanceRootNode::PostProcessing,
        AdvanceRootNode::DownloadProcessing,
        AdvanceRootNode::Aria2,
    ])
}

fn show_advance_root_template(
    template: AdvanceRootTemplate,
    layout_ui: &mut RellUi,
    state: &mut AppState,
    metrics: AdvanceLayoutMetrics,
) {
    let mut show_block = |node, layout_ui: &mut RellUi| {
        show_advance_root_block(node, layout_ui, state, metrics);
    };
    show_auto_height_branch_template(template, layout_ui, &mut show_block);
}

fn show_advance_root_block(
    node: AdvanceRootNode,
    layout_ui: &mut RellUi,
    state: &mut AppState,
    metrics: AdvanceLayoutMetrics,
) {
    let label_width = metrics.label_width;
    let form = metrics.form;
    match node {
        AdvanceRootNode::ConfigSource => {
            super::advance_source::render_config_source_section(layout_ui, state, form)
        }
        AdvanceRootNode::Network => {
            super::advance_network::render_network_section(layout_ui, state, label_width)
        }
        AdvanceRootNode::PostProcessing => {
            super::advance_post_processing::render_post_processing_section(
                layout_ui,
                state,
                label_width,
            )
        }
        AdvanceRootNode::DownloadProcessing => {
            super::advance_download_controls::render_download_processing_section(
                layout_ui, state, form,
            )
        }
        AdvanceRootNode::Aria2 => {
            super::advance_download_controls::render_aria2_section(layout_ui, state, form)
        }
    }
}

fn advance_layout_metrics(ui: &Ui, state: &AppState) -> AdvanceLayoutMetrics {
    let label_width = advance_label_width(ui, state);
    AdvanceLayoutMetrics {
        label_width,
        form: SettingsFormLayout::resolve(ui, label_width),
    }
}

fn advance_label_width(ui: &Ui, state: &AppState) -> f32 {
    semantic_ui_metrics::settings_form_label_column_width_for_translated_label_keys(
        ui,
        state,
        &[
            "advance.config",
            "advance.proxy",
            "advance.certificate",
            "advance.cookie",
            "advance.cookie_file_source",
            "advance.cookie_manager_row",
            "advance.file",
            "advance.browser",
            "advance.external_downloader",
            "advance.concurrent_fragments",
            "advance.rate_limit",
            "advance.chapters",
            "advance.file_time",
            "advance.thumbnail",
            "advance.subtitles",
            "advance.download_conversion",
        ],
    )
}
