use crate::app::ui::rell_host::RellUi;
use eframe::egui;

use crate::app::state::AppState;
use crate::infrastructure::CacheLocationMode;

use super::common::{settings_rell_form_row, settings_rell_section};

fn cache_location_mode_label(state: &AppState, mode: CacheLocationMode) -> &'static str {
    match mode {
        CacheLocationMode::YtDlpDefault => {
            state.ui_i18n_text_for_key("options.cache_location.default")
        }
        CacheLocationMode::V2Cache => state.ui_i18n_text_for_key("options.cache_location.custom"),
        CacheLocationMode::WindowsTemp => "Windows",
    }
}

pub(super) fn render_cache_group(layout_ui: &mut RellUi, state: &mut AppState, label_width: f32) {
    settings_rell_section(
        layout_ui,
        state.ui_i18n_text_for_key("options.cache"),
        |layout_ui| {
            settings_rell_form_row(
                layout_ui,
                label_width,
                state.ui_i18n_text_for_key("options.cache_location"),
                |ui| {
                    let configured = state.configured_cache_location_mode();
                    let mut selected = cache_location_mode_label(state, configured).to_owned();
                    if state.cache_location_restart_required() {
                        selected.push_str(" — ");
                        selected.push_str(
                            state.ui_i18n_text_for_key("options.cache_location.restart_required"),
                        );
                    }
                    egui::ComboBox::from_id_salt("cache-location-mode")
                        .selected_text(selected)
                        .show_ui(ui, |ui| {
                            for mode in state.available_cache_location_modes() {
                                let ui_text = cache_location_mode_label(state, mode);
                                let response = ui.selectable_label(configured == mode, ui_text);
                                if response.clicked() && configured != mode {
                                    state.set_cache_location_mode(mode);
                                }
                            }
                        })
                        .response
                        .on_hover_text(state.ui_i18n_text_with_replacements(
                            "options.cache_location.active_path",
                            &[("{path}", &state.cache_location_display())],
                        ));
                },
            );

            if state.configured_cache_location_mode() == CacheLocationMode::V2Cache {
                settings_rell_form_row(
                    layout_ui,
                    label_width,
                    state.ui_i18n_text_for_key("options.cache_location.custom"),
                    |ui| {
                        if ui
                            .button(state.ui_i18n_text_for_key("options.choose"))
                            .on_hover_text(
                                state
                                    .config
                                    .configured_cache_directory()
                                    .display()
                                    .to_string(),
                            )
                            .clicked()
                        {
                            state.choose_custom_cache_directory();
                        }
                    },
                );
            }

            state.refresh_cache_management_summary_if_stale();

            settings_rell_form_row(
                layout_ui,
                label_width,
                state.ui_i18n_text_for_key("options.cache_usage"),
                |ui| {
                    ui.label(state.cache_management_usage_display());
                },
            );

            settings_rell_form_row(
                layout_ui,
                label_width,
                state.ui_i18n_text_for_key("options.cache_cleanup"),
                |ui| {
                    ui.horizontal_wrapped(|ui| {
                        if ui
                            .button(state.ui_i18n_text_for_key("options.cache_refresh"))
                            .clicked()
                        {
                            state.refresh_cache_management_summary();
                        }
                        if ui
                            .button(state.ui_i18n_text_for_key("options.cache_clear_expired"))
                            .clicked()
                        {
                            state.clear_expired_music_cache();
                        }
                        if ui
                            .button(state.ui_i18n_text_for_key("options.cache_clear_audio"))
                            .clicked()
                        {
                            state.clear_music_stream_cache();
                        }
                        if ui
                            .button(state.ui_i18n_text_for_key("options.cache_clear_all"))
                            .on_hover_text(
                                state.ui_i18n_text_for_key("options.cache_clear_all_help"),
                            )
                            .clicked()
                        {
                            state.clear_app_cache();
                        }
                    });
                },
            );
        },
    );
}
