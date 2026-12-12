use crate::app::ui::rell_host::RellUi;
use eframe::egui::Ui;

use crate::app::state::{AppMode, AppState};
use crate::app::widgets::url_input::app_textbox_single_line_height;

use super::batch_list_template::show_batch_list;
use super::main_tab_controls::{MainTabButtonRole, MainTabControls, MainTabTextBoxRole};
use super::main_tab_music_panel::MusicPlayerPanel;
use super::main_tab_output_actions::DownloadContainerPicker;
use super::single_mode::build_single_mode_item;
use super::xaml_template_renderer::{TemplateBlockSlot, show_full_height_page_template};
use super::xaml_ui_nodes::{auto, block, fill, gap, rows};
use super::{UiRenderResources, semantic_ui_metrics, xaml_rell_styles, xaml_ui_nodes};

type MainTabTemplateTree = xaml_ui_nodes::TemplateNode<MainTabNode>;

pub(super) fn render_main_tab(
    ui: &mut Ui,
    state: &mut AppState,
    render_resources: &UiRenderResources,
) {
    state.refresh_url_source_preview(ui.ctx());
    let template = MainTabTemplate::resolve(ui, state, render_resources);
    template.show(ui, state);
}

struct MainTabTemplate {
    context: MainTabTemplateContext,
    root: MainTabTemplateTree,
}

enum MainTabNode {
    UrlInputRow {
        url: MainTabTextBoxRole,
        monitor_toggle: MainTabButtonRole,
        start: MainTabButtonRole,
    },
    MainContent {
        music_player_panel: Option<MusicPlayerPanel>,
    },
    OutputRow {
        target_select: MainTabButtonRole,
        path: MainTabTextBoxRole,
        download_container: Option<DownloadContainerPicker>,
        download: MainTabButtonRole,
    },
}

#[derive(Debug, Clone, Copy)]
struct MainTabTemplateContext {
    row: xaml_rell_styles::XamlSingleLineRowLayout,
    row_height: f32,
    section_spacing: f32,
    content_output_gap: f32,
    bottom_trailing_spacing: f32,
    music_window_material_progress: f32,
}

impl MainTabTemplate {
    fn resolve(ui: &mut Ui, state: &mut AppState, render_resources: &UiRenderResources) -> Self {
        let context = MainTabTemplateContext::resolve(
            ui,
            state,
            render_resources.music_window_material_progress(),
        );
        let controls = MainTabControls::resolve(ui, state, context.row);
        let music_player_panel = MusicPlayerPanel::resolve(
            ui,
            state,
            context.row_height,
            render_resources.music_player_aura(),
            render_resources.music_aura_presentation(),
            context.music_window_material_progress,
        );
        let root = main_tab_root_template(context, controls, music_player_panel);

        Self { context, root }
    }

    fn show(self, ui: &mut Ui, state: &mut AppState) {
        let context = self.context;
        let mut show_block = |slot, node, layout_ui: &mut RellUi| {
            show_main_tab_block(slot, node, layout_ui, state, context);
        };
        show_full_height_page_template(ui, "main-tab-template", self.root, &mut show_block);
    }
}

impl MainTabTemplateContext {
    fn resolve(ui: &Ui, state: &AppState, music_window_material_progress: f32) -> Self {
        let row_height = ui.spacing().interact_size.y;
        let section_spacing = semantic_ui_metrics::main_section_vertical_spacing();
        let content_output_gap = if state.app_mode() == AppMode::Origin {
            semantic_ui_metrics::main_content_to_output_vertical_spacing_for_origin_mode()
        } else {
            section_spacing
        };
        let bottom_trailing_spacing = semantic_ui_metrics::main_bottom_trailing_vertical_spacing();

        Self {
            row: main_single_line_row_layout(ui, row_height),
            row_height,
            section_spacing,
            content_output_gap,
            bottom_trailing_spacing,
            music_window_material_progress,
        }
    }
}

fn main_tab_root_template(
    context: MainTabTemplateContext,
    controls: MainTabControls,
    music_player_panel: Option<MusicPlayerPanel>,
) -> MainTabTemplateTree {
    let MainTabControls {
        url,
        monitor_toggle,
        start,
        target_select,
        path,
        download_container,
        download,
    } = controls;

    let mut root_rows = vec![
        auto(block(MainTabNode::UrlInputRow {
            url,
            monitor_toggle,
            start,
        })),
        gap(context.section_spacing),
        fill(block(MainTabNode::MainContent { music_player_panel })),
        gap(context.content_output_gap),
    ];

    root_rows.push(auto(block(MainTabNode::OutputRow {
        target_select,
        path,
        download_container,
        download,
    })));

    if context.bottom_trailing_spacing > 0.0 {
        root_rows.push(gap(context.bottom_trailing_spacing));
    }

    rows(root_rows)
}

fn show_main_tab_block(
    slot: TemplateBlockSlot,
    node: MainTabNode,
    layout_ui: &mut RellUi,
    state: &mut AppState,
    context: MainTabTemplateContext,
) {
    match node {
        MainTabNode::UrlInputRow {
            url,
            monitor_toggle,
            start,
        } => show_main_tab_single_line_row_block(slot, layout_ui, context, |layout_ui| {
            show_main_tab_url_input_row(url, monitor_toggle, start, layout_ui, state);
        }),
        MainTabNode::MainContent { music_player_panel } => {
            show_main_tab_content(slot, layout_ui, state, context, music_player_panel)
        }
        MainTabNode::OutputRow {
            target_select,
            path,
            download_container,
            download,
        } => show_main_tab_single_line_row_block(slot, layout_ui, context, |layout_ui| {
            show_main_tab_output_row(
                target_select,
                path,
                download_container,
                download,
                layout_ui,
                state,
            );
        }),
    }
}

fn show_main_tab_single_line_row_block(
    slot: TemplateBlockSlot,
    layout_ui: &mut RellUi,
    context: MainTabTemplateContext,
    add_contents: impl FnOnce(&mut RellUi),
) {
    match slot {
        TemplateBlockSlot::Root => add_contents(layout_ui),
        TemplateBlockSlot::Child { .. } => layout_ui.style(context.row.style()).add(add_contents),
    }
}

fn show_main_tab_url_input_row(
    url: MainTabTextBoxRole,
    monitor_toggle: MainTabButtonRole,
    start: MainTabButtonRole,
    layout_ui: &mut RellUi,
    state: &mut AppState,
) {
    url.show(layout_ui, state);
    monitor_toggle.show(layout_ui, state);
    start.show(layout_ui, state);
}

fn show_main_tab_output_row(
    target_select: MainTabButtonRole,
    path: MainTabTextBoxRole,
    download_container: Option<DownloadContainerPicker>,
    download: MainTabButtonRole,
    layout_ui: &mut RellUi,
    state: &mut AppState,
) {
    target_select.show(layout_ui, state);
    path.show(layout_ui, state);
    if let Some(download_container) = download_container {
        download_container.show(layout_ui, state);
    }
    download.show(layout_ui, state);
}

fn show_main_tab_content(
    slot: TemplateBlockSlot,
    layout_ui: &mut RellUi,
    state: &mut AppState,
    context: MainTabTemplateContext,
    music_player_panel: Option<MusicPlayerPanel>,
) {
    match slot {
        TemplateBlockSlot::Root => {
            show_main_tab_content_layers(layout_ui, state, context, music_player_panel);
        }
        TemplateBlockSlot::Child { style, .. } => {
            layout_ui.style(style).add(|layout_ui| {
                show_main_tab_content_layers(layout_ui, state, context, music_player_panel);
            });
        }
    }
}

fn show_main_tab_content_layers(
    layout_ui: &mut RellUi,
    state: &mut AppState,
    context: MainTabTemplateContext,
    music_player_panel: Option<MusicPlayerPanel>,
) {
    let overlay_height = music_player_panel
        .as_ref()
        .map(MusicPlayerPanel::height)
        .unwrap_or(0.0);
    let bottom_safe_area =
        overlay_height + f32::from(overlay_height > 0.0) * context.section_spacing;

    layout_ui
        .style(xaml_rell_styles::xaml_overlay_host_style())
        .add(|layout_ui| {
            layout_ui
                .style(xaml_rell_styles::xaml_overlay_content_style())
                .add(|layout_ui| {
                    show_main_tab_content_body(layout_ui, state, context, bottom_safe_area);
                });
            if let Some(music_player_panel) = music_player_panel {
                layout_ui
                    .style(xaml_rell_styles::xaml_bottom_overlay_style(overlay_height))
                    .add(|layout_ui| music_player_panel.show(layout_ui, state));
            }
        });
}

fn show_main_tab_content_body(
    layout_ui: &mut RellUi,
    state: &mut AppState,
    context: MainTabTemplateContext,
    bottom_safe_area: f32,
) {
    match state.app_mode() {
        AppMode::Origin => build_single_mode_item(layout_ui, state, context.row_height),
        _ => show_batch_list(
            layout_ui,
            state,
            bottom_safe_area,
            context.music_window_material_progress,
        ),
    }
}

pub(super) fn main_single_line_row_layout(
    ui: &Ui,
    row_height: f32,
) -> xaml_rell_styles::XamlSingleLineRowLayout {
    let control_height = app_textbox_single_line_height(ui).max(row_height);
    let row_contract =
        semantic_ui_metrics::xaml_single_line_control_row_contract_from_height(control_height);
    xaml_rell_styles::XamlSingleLineRowLayout::new(row_contract)
        .with_column_gap(main_inline_control_gap(ui))
}

fn main_inline_control_gap(ui: &Ui) -> f32 {
    semantic_ui_metrics::main_inline_control_gap_from_current_spacing(ui)
}
