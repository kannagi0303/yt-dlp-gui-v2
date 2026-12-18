use crate::app::state::AppState;
use crate::i18n::LanguageSelection;
pub(super) fn language_choice_label(state: &AppState, language: LanguageSelection) -> String {
    match language {
        LanguageSelection::Auto => format!(
            "{} ({})",
            state.ui_i18n_text_for_key("options.auto_detect"),
            language.resolve().native_name()
        ),
        _ => language.native_name().to_owned(),
    }
}
