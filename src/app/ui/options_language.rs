use crate::app::ui::rell_host::RellUi;
use eframe::egui::{self, Ui};

use crate::app::state::{AppState, OptionsDetailPage};
use crate::i18n::LanguageSelection;

use super::rell_host::LayoutSpec;
use super::semantic_ui_metrics;
use super::settings_components::{
    SettingsFormLayout, settings_navigation_row, settings_section as settings_rell_section,
};
use super::settings_detail_template::{
    SettingsDetailNode, render_settings_detail_header, render_settings_detail_page,
};
use super::xaml_template_renderer::{TemplateBlockSlot, show_template_branch_block};

pub(super) fn render_language_group(
    layout_ui: &mut RellUi,
    state: &mut AppState,
    form: SettingsFormLayout,
) {
    settings_rell_section(
        layout_ui,
        state.ui_i18n_text_for_key("options.language"),
        |layout_ui| {
            let label = language_choice_label(state, state.language_selection());
            if settings_navigation_row(
                layout_ui,
                form,
                state.ui_i18n_text_for_key("options.language"),
                &label,
            ) {
                state.open_options_detail_page(OptionsDetailPage::Language);
            }
        },
    );
}

pub(super) fn render_language_detail_page(ui: &mut Ui, state: &mut AppState) {
    let mut show_block = |slot, node, layout_ui: &mut RellUi| {
        show_language_detail_block(slot, node, layout_ui, state);
    };
    render_settings_detail_page(
        ui,
        "options-language-page-scroll",
        "options-language-detail-template",
        semantic_ui_metrics::options_language_detail_header_to_body_vertical_spacing(),
        &mut show_block,
    );
}

fn show_language_detail_block(
    slot: TemplateBlockSlot,
    node: SettingsDetailNode,
    layout_ui: &mut RellUi,
    state: &mut AppState,
) {
    match node {
        SettingsDetailNode::Header => {
            show_template_branch_block(slot, layout_ui, |layout_ui| render_header(layout_ui, state))
        }
        SettingsDetailNode::Body => show_template_branch_block(slot, layout_ui, |ui| {
            render_language_detail_body(ui, state);
        }),
    }
}

fn render_header(layout_ui: &mut RellUi, state: &mut AppState) {
    render_settings_detail_header(
        layout_ui,
        state,
        "options.language",
        AppState::close_options_detail_page,
    );
}

fn render_language_detail_body(tree: &mut RellUi, state: &mut AppState) {
    settings_rell_section(
        tree,
        state.ui_i18n_text_for_key("options.language"),
        |list| {
            let gap = list.egui_ui().spacing().item_spacing.y;
            list.style(LayoutSpec {
                gap,
                ..Default::default()
            })
            .add(|list| {
                for language in LanguageSelection::PICKER_ORDER {
                    render_language_choice_row(
                        list,
                        state,
                        language,
                        semantic_ui_metrics::options_language_checkmark_column_width(),
                        language_choice_label(state, language),
                    );
                }
            });
        },
    );
}

pub(super) fn render_language_choice_row(
    tree: &mut RellUi,
    state: &mut AppState,
    language: LanguageSelection,
    check_width: f32,
    label: String,
) {
    use egui_rell::LayoutLength::{Auto, Pixel, Star};
    let selected = state.language_selection() == language;
    let gap = tree.egui_ui().spacing().item_spacing.x;
    tree.style(LayoutSpec::columns(gap)).add(|row| {
        row.style(LayoutSpec::new(Pixel(check_width), Auto))
            .ui(|ui| {
                ui.add_sized(
                    [check_width, ui.spacing().interact_size.y],
                    egui::Label::new(if selected { "✓" } else { "" }),
                );
            });
        row.style(LayoutSpec::new(Star(1.), Auto)).ui(|ui| {
            if ui.selectable_label(selected, label).clicked() {
                state.set_language_selection(language);
            }
        });
    });
}

fn language_choice_label(state: &AppState, language: LanguageSelection) -> String {
    match language {
        LanguageSelection::Auto => format!(
            "{} ({})",
            state.ui_i18n_text_for_key("options.auto_detect"),
            language.resolve().native_name()
        ),
        _ => language.native_name().to_owned(),
    }
}
