//! Desktop view composition. Only GPUI modules participate in the window lifecycle.
use crate::app::state::{AppState, AppTab};
mod about_tab;
mod about_tool_version;
mod advance_tab_template;
mod batch_list_template;
mod common;
mod controls;
mod delivery_conflict_properties;
mod file_display_time;
mod format_picker_filters;
mod format_picker_selection;
mod format_picker_subtitle;
mod gallery_range_filter;
mod gallery_range_text;
mod gpui_aura;
mod gpui_backdrop;
mod gpui_frame;
pub(super) mod material;
mod gpui_main;
mod gpui_main_url;
mod gpui_template;
mod gpui_wheel;
mod item_card;
mod item_card_gallery;
mod main_tab_dependency_notice;
mod main_tab_music_aura_dynamics;
mod main_tab_music_controls;
mod main_tab_music_lyrics;
mod main_tab_music_panel;
mod main_tab_music_stage_controls;
mod main_tab_output_actions;
mod main_tab_template;
mod main_tab_text_fields;
mod main_tab_url_action;
mod music_aura_frame;
mod music_aura_gpu;
mod options_behavior;
mod options_cache;
mod options_language;
mod options_prompts;
mod options_tab_template;
mod options_window;
mod prepare_tab;
mod processing_conversion;
mod semantic_ui_metrics;
mod single_mode;
mod single_mode_format_rows;
mod single_mode_gallery;
mod single_mode_preview;
mod single_mode_template;
mod titlebar;
mod xaml_ui_nodes;
fn music_window_ambient_visible(state: &AppState, presentation_enabled: bool) -> bool {
    presentation_enabled
        && !state.format_picker.open
        && !state.should_show_prepare_tab()
        && state.music_player_visible()
        && matches!(state.active_tab, AppTab::Prepare | AppTab::Main)
}

pub(crate) mod desktop;

struct ContentMargin {
    left: i8,
    right: i8,
    top: i8,
    bottom: i8,
}
const CONTENT_MARGIN: ContentMargin = ContentMargin {
    left: 6,
    right: 6,
    top: 3,
    bottom: 4,
};
