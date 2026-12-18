use crate::app::state::AppState;
use crate::i18n::LanguageSelection;
use crate::infrastructure::{DependencyTool, PrepareRequirement, PrepareStatus};
pub(super) fn language_choice_label(state: &AppState, language: LanguageSelection) -> String {
    match language {
        LanguageSelection::Auto => {
            let auto_detect_text = state.ui_i18n_text_for_key("prepare.auto_detect");
            format!(
                "{} ({})",
                auto_detect_text,
                language.resolve().native_name()
            )
        }
        _ => language.native_name().to_owned(),
    }
}
pub(super) fn tool_requirement<'a>(
    state: &'a AppState,
    tool: DependencyTool,
) -> Option<&'a PrepareRequirement> {
    state
        .prepare_requirements()
        .iter()
        .find(|item| item.has_install_action(tool))
}
pub(super) fn has_environment_issues(state: &AppState) -> bool {
    state
        .prepare_requirements()
        .iter()
        .any(|item| item.action.is_none() && item.needs_attention())
}
pub(super) fn status_symbol(status: PrepareStatus) -> &'static str {
    match status {
        PrepareStatus::Ok => "✓",
        PrepareStatus::Warning => "!",
        PrepareStatus::Missing | PrepareStatus::Failed => "×",
    }
}
pub(super) fn tool_status_text(
    state: &AppState,
    item: &PrepareRequirement,
    tool: DependencyTool,
) -> String {
    if let Some(status) = state.dependency_tool_update_status_text(tool) {
        return status;
    }

    match item.status {
        PrepareStatus::Ok => state
            .ui_i18n_text_for_key("prepare.status.ready")
            .to_owned(),
        PrepareStatus::Missing => state
            .ui_i18n_text_for_key("prepare.status.missing")
            .to_owned(),
        PrepareStatus::Warning => state
            .ui_i18n_text_for_key("prepare.status.warning")
            .to_owned(),
        PrepareStatus::Failed => state
            .ui_i18n_text_for_key("prepare.status.failed")
            .to_owned(),
    }
}
