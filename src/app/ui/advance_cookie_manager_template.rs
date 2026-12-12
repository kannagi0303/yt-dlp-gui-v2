use crate::app::ui::rell_host::RellUi;
use eframe::egui::{Grid, Ui};

use crate::app::state::{AppState, SavedCookieFile};

use super::semantic_ui_metrics;
use super::settings_detail_template::{
    SettingsDetailNode, render_settings_detail_header, render_settings_detail_page,
};
use super::xaml_rell_styles::xaml_auto_height_block_style;
use super::xaml_template_renderer::{TemplateBlockSlot, show_template_branch_block};

pub(super) fn render_cookie_manager_detail_page(ui: &mut Ui, state: &mut AppState) {
    let mut show_block = |slot, node, layout_ui: &mut RellUi| {
        show_cookie_manager_detail_block(slot, node, layout_ui, state);
    };
    render_settings_detail_page(
        ui,
        "advance-cookie-manager-page-scroll",
        "advance-cookie-manager-detail-rell",
        semantic_ui_metrics::download_conversion_detail_header_to_body_vertical_spacing(),
        &mut show_block,
    );
}

fn show_cookie_manager_detail_block(
    slot: TemplateBlockSlot,
    node: SettingsDetailNode,
    layout_ui: &mut RellUi,
    state: &mut AppState,
) {
    match node {
        SettingsDetailNode::Header => {
            show_template_branch_block(slot, layout_ui, |layout_ui| render_header(layout_ui, state))
        }
        SettingsDetailNode::Body => {
            show_template_branch_block(slot, layout_ui, |layout_ui| render_body(layout_ui, state));
        }
    }
}

fn render_header(layout_ui: &mut RellUi, state: &mut AppState) {
    render_settings_detail_header(
        layout_ui,
        state,
        "advance.cookie_manager_title",
        AppState::close_advance_detail_page,
    );
}

fn render_body(layout_ui: &mut RellUi, state: &mut AppState) {
    layout_ui.style(xaml_auto_height_block_style()).ui(|ui| {
        if ui
            .button(state.ui_i18n_text_for_key("advance.add_cookie"))
            .clicked()
        {
            state.open_youtube_login_rescue_prompt();
        }
    });
    layout_ui.style(xaml_auto_height_block_style()).ui(|ui| {
        ui.separator();
    });
    layout_ui.style(xaml_auto_height_block_style()).ui(|ui| {
        render_cookie_file_table(ui, state);
    });
}

fn render_cookie_file_table(ui: &mut Ui, state: &mut AppState) {
    let entries = state.saved_cookie_files();
    if entries.is_empty() {
        ui.label(state.ui_i18n_text_for_key("advance.cookie_manager_empty"));
        return;
    }

    Grid::new("advance-cookie-manager-files-grid")
        .num_columns(3)
        .striped(true)
        .show(ui, |ui| {
            ui.strong(state.ui_i18n_text_for_key("advance.cookie_manager_name"));
            ui.strong(state.ui_i18n_text_for_key("advance.cookie_manager_updated"));
            ui.strong(state.ui_i18n_text_for_key("advance.cookie_manager_actions"));
            ui.end_row();

            for entry in entries {
                render_cookie_file_row(ui, state, &entry);
            }
        });
}

fn render_cookie_file_row(ui: &mut Ui, state: &mut AppState, entry: &SavedCookieFile) {
    ui.label(entry.display_name.as_str());
    ui.label(super::file_display_time::format_unix_time_utc(
        entry.updated_unix,
    ));
    ui.horizontal_wrapped(|ui| {
        if ui
            .button(state.ui_i18n_text_for_key("advance.cookie_manager_refresh"))
            .clicked()
        {
            state.refresh_saved_cookie_file(&entry.id);
        }
        if ui
            .button(state.ui_i18n_text_for_key("advance.cookie_manager_delete"))
            .clicked()
        {
            state.delete_saved_cookie_file(&entry.id);
        }
    });
    ui.end_row();
}
