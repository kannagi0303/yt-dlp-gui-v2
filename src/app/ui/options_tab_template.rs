use crate::app::ui::rell_host::RellUi;
use eframe::egui::Ui;

use crate::app::state::AppState;

use super::common::settings_rell_scroll_content;
use super::options_layout::OptionsLayoutMetrics;
use super::xaml_template_renderer::show_auto_height_branch_template;
use super::xaml_ui_nodes::{TemplateNode, auto_block_rows};

#[derive(Clone, Copy)]
enum OptionsRootNode {
    Language,
    BrowserIntegration,
    Behavior,
    FormatList,
    Tabs,
    Playlist,
    FileAction,
    Cache,
    Window,
}

type OptionsRootTemplate = TemplateNode<OptionsRootNode>;

pub(super) fn render_options_root_page(ui: &mut Ui, state: &mut AppState) {
    let id = ui.scope_id().with("options-tab-scroll");
    let restored = state.options_root_scroll_offset();
    if let Some(offset) = egui_rell::scroll_offset(ui.ctx(), id) {
        state.remember_options_root_scroll_offset(offset);
    }
    let metrics = OptionsLayoutMetrics::new(ui, state);
    settings_rell_scroll_content(ui, id, restored, |layout_ui| {
        show_options_root_template(options_root_template(), layout_ui, state, metrics)
    });
}

fn options_root_template() -> OptionsRootTemplate {
    auto_block_rows([
        OptionsRootNode::Language,
        OptionsRootNode::BrowserIntegration,
        OptionsRootNode::Behavior,
        OptionsRootNode::FormatList,
        OptionsRootNode::Tabs,
        OptionsRootNode::Playlist,
        OptionsRootNode::FileAction,
        OptionsRootNode::Cache,
        OptionsRootNode::Window,
    ])
}

fn show_options_root_template(
    template: OptionsRootTemplate,
    layout_ui: &mut RellUi,
    state: &mut AppState,
    metrics: OptionsLayoutMetrics,
) {
    let mut show_block = |node, layout_ui: &mut RellUi| {
        show_options_root_block(node, layout_ui, state, metrics);
    };
    show_auto_height_branch_template(template, layout_ui, &mut show_block);
}

fn show_options_root_block(
    node: OptionsRootNode,
    layout_ui: &mut RellUi,
    state: &mut AppState,
    metrics: OptionsLayoutMetrics,
) {
    let label_width = metrics.label_width;
    let form = metrics.form;
    match node {
        OptionsRootNode::BrowserIntegration => {
            super::options_browser_integration::render_browser_integration_section(
                layout_ui, state, form,
            )
        }
        OptionsRootNode::Language => {
            super::options_language::render_language_group(layout_ui, state, form)
        }
        OptionsRootNode::Behavior => {
            super::options_behavior::render_behavior_group(layout_ui, state, form)
        }
        OptionsRootNode::FormatList => {
            super::options_formats::render_format_list_group(layout_ui, state, form)
        }
        OptionsRootNode::Tabs => super::options_behavior::render_tabs_group(layout_ui, state, form),
        OptionsRootNode::Playlist => {
            super::options_behavior::render_playlist_group(layout_ui, state, form)
        }
        OptionsRootNode::FileAction => {
            super::options_behavior::render_file_action_group(layout_ui, state, form)
        }
        OptionsRootNode::Cache => {
            super::options_cache::render_cache_group(layout_ui, state, label_width)
        }
        OptionsRootNode::Window => {
            super::options_window::render_window_group(layout_ui, state, form)
        }
    }
}
