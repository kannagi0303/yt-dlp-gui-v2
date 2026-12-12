use crate::app::ui::rell_host::RellUi;

use crate::{
    app::state::AppState, infrastructure::browser_native_messaging::browser_integration_status,
};

use super::settings_components::{
    SettingsFormLayout, settings_flexible_form_row, settings_section, settings_toggle_row,
};

pub(super) fn render_browser_integration_section(
    layout_ui: &mut RellUi,
    state: &mut AppState,
    form: SettingsFormLayout,
) {
    settings_section(
        layout_ui,
        state.ui_i18n_text_for_key("advance.browser_integration"),
        |layout_ui| match browser_integration_status() {
            Ok(status) => {
                let registered = [
                    status.chrome_registered.then_some("Chrome"),
                    status.brave_registered.then_some("Brave"),
                    status.edge_registered.then_some("Edge"),
                ]
                .into_iter()
                .flatten()
                .collect::<Vec<_>>()
                .join(" / ");
                let detail = if status.enabled {
                    state.ui_i18n_text_with_replacements(
                        "advance.browser_connection_enabled",
                        &[("{browsers}", registered.as_str())],
                    )
                } else {
                    state
                        .ui_i18n_text_for_key("advance.browser_connection_disabled")
                        .to_owned()
                };
                if let Some(enabled) = settings_toggle_row(
                    layout_ui,
                    form,
                    state.ui_i18n_text_for_key("advance.browser_connection"),
                    status.enabled,
                    &detail,
                ) {
                    state.set_browser_integration_enabled(enabled);
                }
                if status.owned_by_host {
                    let mut select_gui = false;
                    settings_flexible_form_row(
                        layout_ui,
                        form,
                        state.ui_i18n_text_for_key("advance.browser_owner_host"),
                        |ui| {
                            select_gui = ui
                                .button(state.ui_i18n_text_for_key("advance.browser_use_gui"))
                                .clicked();
                        },
                    );
                    if select_gui {
                        state.select_gui_browser_integration();
                    }
                }
            }
            Err(error) => {
                settings_flexible_form_row(
                    layout_ui,
                    form,
                    state.ui_i18n_text_for_key("advance.browser_connection"),
                    |ui| {
                        ui.label(error);
                    },
                );
            }
        },
    );
}
