use super::{common::UiText, semantic_ui_metrics};
use crate::app::{
    state::{AboutDetailTarget, AppMode, AppState, AppTab},
    widgets::icon::AppIcon,
};
const APP_LOGO_BYTES: &[u8] = include_bytes!("../../../assets/logo.ico");
fn should_show_escape_menu(state: &AppState) -> bool {
    !state.should_show_prepare_tab()
}
#[derive(Clone, Copy)]
enum TitlebarContextAction {
    Home,
    UpdateSignal,
}
fn titlebar_context_action(state: &AppState) -> Option<TitlebarContextAction> {
    if state.should_show_prepare_tab() {
        None
    } else if state.active_tab != AppTab::Main {
        Some(TitlebarContextAction::Home)
    } else if state.component_update_attention_signal_visible() {
        Some(TitlebarContextAction::UpdateSignal)
    } else {
        None
    }
}
fn choose_mode(state: &mut AppState, mode: AppMode) {
    state.set_app_mode(mode);
    state.active_tab = AppTab::Main;
}
fn choose_tab(state: &mut AppState, tab: AppTab) {
    if tab == AppTab::Log {
        state.enter_log_tab();
    } else {
        if tab == AppTab::Options {
            state.refresh_auto_update_dependencies();
        }
        state.active_tab = tab;
    }
}
fn perform_context_action(state: &mut AppState, action: TitlebarContextAction) {
    match action {
        TitlebarContextAction::Home => state.active_tab = AppTab::Main,
        TitlebarContextAction::UpdateSignal => {
            state.select_about_detail(AboutDetailTarget::App);
            state.active_tab = AppTab::About;
        }
    }
}
fn navigation_tabs(state: &AppState) -> impl Iterator<Item = (AppTab, &'static str)> + use<> {
    let prepare = state.should_show_prepare_tab();
    let log = state.config.show_log_tab;
    [
        (AppTab::Advance, UiText::TAB_ADVANCE),
        (AppTab::Options, UiText::TAB_OPTIONS),
        (AppTab::About, UiText::TAB_ABOUT),
        (AppTab::Log, UiText::TAB_LOG),
    ]
    .into_iter()
    .filter(move |(tab, _)| match tab {
        AppTab::Advance => !prepare,
        AppTab::Log => log,
        _ => true,
    })
}
#[path = "gpui_titlebar.rs"]
mod gpui_titlebar;
pub(super) use gpui_titlebar::Titlebar;
