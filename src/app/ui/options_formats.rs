use crate::app::ui::rell_host::RellUi;

use crate::app::state::AppState;
use crate::infrastructure::UnknownFilesizeFormatPolicy;

use super::settings_components::{
    SettingsFormLayout, SettingsSelectOption, settings_section, settings_select_row,
};

pub(super) fn render_format_list_group(
    layout_ui: &mut RellUi,
    state: &mut AppState,
    form: SettingsFormLayout,
) {
    settings_section(
        layout_ui,
        state.ui_i18n_text_for_key("options.format_list"),
        |layout_ui| {
            let policy = state.config.unknown_filesize_format_policy;
            let options = UnknownFilesizeFormatPolicy::variants().map(|candidate| {
                SettingsSelectOption::new(
                    candidate,
                    state.ui_i18n_text_for_key(candidate.label_key()),
                )
            });
            if let Some(candidate) = settings_select_row(
                layout_ui,
                form,
                state.ui_i18n_text_for_key("options.unknown_filesize_formats"),
                "unknown-filesize-format-policy",
                policy,
                state.ui_i18n_text_for_key(policy.label_key()),
                &options,
            ) {
                state.set_unknown_filesize_format_policy(candidate);
            }
        },
    );
}
