//! Dev control dimensions shared by GPUI page templates.
pub(super) fn main_section_vertical_spacing() -> f32 {
    MAIN_SECTION_VERTICAL_SPACING
}
pub(super) fn main_bottom_trailing_vertical_spacing() -> f32 {
    MAIN_BOTTOM_TRAILING_VERTICAL_SPACING
}
pub(super) fn main_content_to_output_vertical_spacing_for_origin_mode() -> f32 {
    (MAIN_SECTION_VERTICAL_SPACING - MAIN_ORIGIN_CONTENT_OUTPUT_GAP_REDUCTION).max(0.0)
}
pub(super) fn main_music_panel_height_for_content(
    control_row_height: f32,
    lyrics_row_height: Option<f32>,
) -> f32 {
    MAIN_MUSIC_PANEL_VERTICAL_PADDING * 2.0
        + control_row_height
        + lyrics_row_height
            .map(|height| height + MAIN_MUSIC_PANEL_CONTROL_TO_LYRICS_VERTICAL_SPACING)
            .unwrap_or(0.0)
}
pub(super) fn main_music_panel_corner_radius() -> f32 {
    MAIN_MUSIC_PANEL_CORNER_RADIUS
}
pub(super) fn main_music_control_to_lyrics_vertical_spacing() -> f32 {
    MAIN_MUSIC_PANEL_CONTROL_TO_LYRICS_VERTICAL_SPACING
}
pub(super) fn main_music_player_control_row_height(base_height: f32) -> f32 {
    base_height.max(MAIN_MUSIC_PLAYER_CONTROL_ROW_HEIGHT_MINIMUM)
}
pub(super) fn main_music_player_height_from_control_row(control_row_height: f32) -> f32 {
    MAIN_MUSIC_PLAYER_SEEK_ROW_HEIGHT
        + MAIN_MUSIC_PLAYER_SEEK_TO_CONTROLS_SPACING
        + control_row_height.max(1.0)
}
pub(super) fn main_music_player_seek_row_height() -> f32 {
    MAIN_MUSIC_PLAYER_SEEK_ROW_HEIGHT
}
pub(super) fn main_music_player_seek_to_controls_spacing() -> f32 {
    MAIN_MUSIC_PLAYER_SEEK_TO_CONTROLS_SPACING
}
pub(super) fn main_music_player_time_text_width() -> f32 {
    MAIN_MUSIC_PLAYER_TIME_TEXT_WIDTH
}
pub(super) fn main_music_player_bpm_width() -> f32 {
    MAIN_MUSIC_PLAYER_BPM_WIDTH
}
pub(super) fn main_music_player_analysis_pearls_width() -> f32 {
    MAIN_MUSIC_PLAYER_ANALYSIS_PEARLS_WIDTH
}
pub(super) fn main_music_player_analysis_pearl_radius(value: f32) -> f32 {
    MAIN_MUSIC_PLAYER_ANALYSIS_PEARL_RADIUS
        + value.clamp(0.0, 1.0) * MAIN_MUSIC_PLAYER_ANALYSIS_PEARL_RADIUS_GAIN
}
pub(super) fn main_music_player_analysis_pearl_max_lift() -> f32 {
    MAIN_MUSIC_PLAYER_ANALYSIS_PEARL_MAX_LIFT
}
pub(super) fn main_music_player_volume_popup_width() -> f32 {
    MAIN_MUSIC_PLAYER_VOLUME_POPUP_WIDTH
}
pub(super) fn music_button_fill_alpha(active: bool, pressed: bool, hovered: bool) -> u8 {
    match (active, pressed, hovered) {
        (true, true, _) => MAIN_MUSIC_BUTTON_ACTIVE_PRESSED_FILL_ALPHA,
        (true, false, true) => MAIN_MUSIC_BUTTON_ACTIVE_HOVER_FILL_ALPHA,
        (true, false, false) => MAIN_MUSIC_BUTTON_ACTIVE_FILL_ALPHA,
        (false, true, _) => MAIN_MUSIC_BUTTON_PRESSED_FILL_ALPHA,
        (false, false, true) => MAIN_MUSIC_BUTTON_HOVER_FILL_ALPHA,
        (false, false, false) => MAIN_MUSIC_BUTTON_IDLE_FILL_ALPHA,
    }
}
pub(super) fn main_missing_yt_dlp_callout_width() -> f32 {
    MAIN_MISSING_YT_DLP_CALLOUT_WIDTH
}
pub(super) fn main_missing_tool_callout_stroke_width() -> f32 {
    standard_paint_hairline_stroke_width()
}
pub(super) fn music_compact_row_height() -> f32 {
    MUSIC_COMPACT_ROW_HEIGHT
}
pub(super) fn music_compact_cover_size() -> f32 {
    MUSIC_COMPACT_COVER_SIZE
}
pub(super) fn music_compact_row_corner_radius() -> f32 {
    MUSIC_COMPACT_ROW_CORNER_RADIUS
}
pub(super) fn music_compact_row_horizontal_padding() -> f32 {
    MUSIC_COMPACT_ROW_HORIZONTAL_PADDING
}
pub(super) fn single_mode_title_field_height_for_control_height(control_height: f32) -> f32 {
    control_height.max(24.0) + SINGLE_MODE_TITLE_FIELD_EXTRA_HEIGHT_FROM_CONTROL_METRICS
}
pub(super) fn single_mode_thumbnail_row_height_for_right_column_width(
    right_column_width: f32,
) -> f32 {
    if right_column_width <= 0.0 || SINGLE_MODE_THUMBNAIL_ASPECT_RATIO <= 0.0 {
        return 0.0;
    }
    (right_column_width / SINGLE_MODE_THUMBNAIL_ASPECT_RATIO)
        + SINGLE_MODE_FIELD_TOP_VERTICAL_MARGIN
        + SINGLE_MODE_THUMBNAIL_ROW_EXTRA_HEIGHT_FOR_FIELD_MARGIN
}
pub(super) fn single_mode_right_info_slot_height() -> f32 {
    SINGLE_MODE_RIGHT_INFO_VISIBLE_LINE_COUNT as f32 * SINGLE_MODE_INFO_LINE_HEIGHT
        + SINGLE_MODE_INFO_BOTTOM_MARGIN
}
pub(super) fn item_card_thumbnail_size() -> [f32; 2] {
    [item_card_thumbnail_width(), item_card_thumbnail_height()]
}
pub(super) fn item_card_field_row_height() -> f32 {
    ITEM_CARD_FIELD_ROW_HEIGHT
}
pub(super) fn item_card_row_block_height() -> f32 {
    ITEM_CARD_FIELD_ROW_HEIGHT + ITEM_CARD_FIELD_ROW_VERTICAL_PADDING * 2.0
}
pub(super) fn item_card_detail_row_gap() -> f32 {
    ITEM_CARD_DETAIL_ROW_GAP
}
pub(super) fn item_card_output_container_picker_width() -> f32 {
    ITEM_CARD_OUTPUT_CONTAINER_PICKER_WIDTH
}
pub(super) fn playlist_prompt_content_width() -> f32 {
    PLAYLIST_PROMPT_CONTENT_WIDTH
}
pub(super) fn titlebar_height() -> f32 {
    TITLEBAR_HEIGHT
}
pub(super) fn titlebar_app_icon_cell_width() -> f32 {
    TITLEBAR_APP_ICON_CELL_WIDTH
}
pub(super) fn titlebar_app_icon_left_margin() -> f32 {
    TITLEBAR_APP_ICON_LEFT_MARGIN
}
pub(super) fn titlebar_app_icon_size() -> f32 {
    TITLEBAR_APP_ICON_SIZE
}
pub(super) fn titlebar_title_left_padding() -> f32 {
    TITLEBAR_TITLE_LEFT_PADDING
}
pub(super) fn titlebar_window_button_width() -> f32 {
    TITLEBAR_WINDOW_BUTTON_WIDTH
}
pub(super) fn titlebar_window_button_icon_size() -> f32 {
    TITLEBAR_WINDOW_BUTTON_ICON_SIZE
}
pub(super) fn titlebar_context_action_button_width() -> f32 {
    TITLEBAR_ESCAPE_BUTTON_WIDTH
}
pub(super) fn titlebar_home_icon_size() -> f32 {
    TITLEBAR_HOME_ICON_SIZE
}
pub(super) fn titlebar_update_signal_icon_size() -> f32 {
    TITLEBAR_UPDATE_SIGNAL_ICON_SIZE
}
pub(super) fn titlebar_escape_button_width() -> f32 {
    TITLEBAR_ESCAPE_BUTTON_WIDTH
}
pub(super) fn titlebar_app_title_font_size() -> f32 {
    TITLEBAR_APP_TITLE_FONT_SIZE
}
pub(super) fn titlebar_separator_stroke_width() -> f32 {
    standard_paint_hairline_stroke_width()
}
pub(super) const ACTION_HEIGHT: f32 = 25.0;
pub(super) const STANDARD_ICON_TEXT_BUTTON_WIDTH_MINIMUM: f32 = 64.0;
pub(super) const MAIN_INLINE_CONTROL_GAP_SCALE_FROM_ITEM_SPACING: f32 = 0.5;
// Dev uses egui 0.37 Spacing::interact_size.y for the player and volume slider.
// Keep all player geometry in logical points until the GPUI element boundary.
pub(super) const DEV_INTERACT_HEIGHT: f32 = 20.0;
pub(super) const MAIN_MUSIC_PANEL_HORIZONTAL_PADDING: f32 = 8.0;
pub(super) const MAIN_MUSIC_PANEL_VERTICAL_PADDING: f32 = 5.0;
pub(super) const MAIN_MUSIC_LYRICS_FONT_SIZE_DELTA_FROM_BODY: f32 = 4.5;
pub(super) const MAIN_MUSIC_LYRICS_ROW_EXTRA_HEIGHT_FROM_TEXT_METRICS: f32 = 8.0;
pub(super) const MAIN_MUSIC_SEEK_BAR_HORIZONTAL_INSET: f32 = 2.0;
pub(super) const MAIN_MUSIC_PLAYER_CONTROL_SPACING_MINIMUM: f32 = 8.0;
pub(super) const MAIN_MUSIC_ROUND_BUTTON_RADIUS_INSET: f32 = 1.0;
pub(super) const MAIN_MUSIC_PLAYBACK_ICON_SCALE_FROM_BUTTON: f32 = 0.64;
pub(super) const MAIN_MUSIC_STAGE_LABEL_SCALE_FROM_BUTTON: f32 = 0.46;
pub(super) const MAIN_MUSIC_BUTTON_IDLE_STROKE_ALPHA: u8 = 54;
pub(super) const MAIN_MUSIC_BUTTON_HOVER_STROKE_ALPHA: u8 = 88;
pub(super) const MAIN_MUSIC_BUTTON_ACTIVE_STROKE_ALPHA: u8 = 154;
pub(super) const MAIN_MUSIC_BUTTON_IDLE_FOREGROUND_ALPHA: u8 = 216;
pub(super) const MAIN_MUSIC_BUTTON_HOVER_FOREGROUND_ALPHA: u8 = 244;
pub(super) const MAIN_MISSING_YT_DLP_CALLOUT_VERTICAL_OFFSET_FROM_ANCHOR: f32 = 6.0;
pub(super) fn item_card_thumbnail_width() -> f32 {
    ITEM_CARD_THUMBNAIL_WIDTH
}
pub(super) fn item_card_thumbnail_height() -> f32 {
    ITEM_CARD_THUMBNAIL_WIDTH * ITEM_CARD_THUMBNAIL_HEIGHT_RATIO_FROM_WIDTH
}
pub(super) fn standard_paint_hairline_stroke_width() -> f32 {
    STANDARD_PAINT_HAIRLINE_STROKE_WIDTH
}
const PLAYLIST_PROMPT_CONTENT_WIDTH: f32 = 320.0;
const TITLEBAR_HEIGHT: f32 = 26.0;
const TITLEBAR_APP_ICON_CELL_WIDTH: f32 = 25.0;
const TITLEBAR_APP_ICON_LEFT_MARGIN: f32 = 8.0;
const TITLEBAR_APP_ICON_SIZE: f32 = 16.0;
const TITLEBAR_TITLE_LEFT_PADDING: f32 = 5.0;
const TITLEBAR_WINDOW_BUTTON_WIDTH: f32 = 40.0;
const TITLEBAR_WINDOW_BUTTON_ICON_SIZE: f32 = 13.0;
const TITLEBAR_HOME_ICON_SIZE: f32 = 17.0;
const TITLEBAR_UPDATE_SIGNAL_ICON_SIZE: f32 = 18.0;
const TITLEBAR_ESCAPE_BUTTON_WIDTH: f32 = 40.0;
const TITLEBAR_APP_TITLE_FONT_SIZE: f32 = 12.0;
pub(super) const CLASSIC_GAP: f32 = 4.;
const MAIN_SECTION_VERTICAL_SPACING: f32 = 6.0;
const MAIN_BOTTOM_TRAILING_VERTICAL_SPACING: f32 = 2.0;
const MAIN_ORIGIN_CONTENT_OUTPUT_GAP_REDUCTION: f32 = 4.0;
const MAIN_MUSIC_PANEL_CORNER_RADIUS: f32 = 7.0;
const MAIN_MUSIC_PANEL_CONTROL_TO_LYRICS_VERTICAL_SPACING: f32 = 4.0;
const MAIN_MUSIC_PLAYER_CONTROL_ROW_HEIGHT_MINIMUM: f32 = 28.0;
const MAIN_MUSIC_PLAYER_SEEK_ROW_HEIGHT: f32 = 12.0;
const MAIN_MUSIC_PLAYER_SEEK_TO_CONTROLS_SPACING: f32 = 6.0;
const MAIN_MUSIC_PLAYER_BPM_WIDTH: f32 = 72.0;
const MAIN_MUSIC_PLAYER_ANALYSIS_PEARLS_WIDTH: f32 = 58.0;
const MAIN_MUSIC_PLAYER_ANALYSIS_PEARL_RADIUS: f32 = 1.25;
const MAIN_MUSIC_PLAYER_ANALYSIS_PEARL_RADIUS_GAIN: f32 = 1.35;
const MAIN_MUSIC_PLAYER_ANALYSIS_PEARL_MAX_LIFT: f32 = 6.5;
const MAIN_MUSIC_PLAYER_TIME_TEXT_WIDTH: f32 = 108.0;
const MAIN_MUSIC_PLAYER_VOLUME_POPUP_WIDTH: f32 = 144.0;
const MAIN_MUSIC_BUTTON_IDLE_FILL_ALPHA: u8 = 42;
const MAIN_MUSIC_BUTTON_HOVER_FILL_ALPHA: u8 = 76;
const MAIN_MUSIC_BUTTON_PRESSED_FILL_ALPHA: u8 = 104;
const MAIN_MUSIC_BUTTON_ACTIVE_FILL_ALPHA: u8 = 68;
const MAIN_MUSIC_BUTTON_ACTIVE_HOVER_FILL_ALPHA: u8 = 96;
const MAIN_MUSIC_BUTTON_ACTIVE_PRESSED_FILL_ALPHA: u8 = 124;
const MAIN_MISSING_YT_DLP_CALLOUT_WIDTH: f32 = 320.0;
const MUSIC_COMPACT_ROW_HEIGHT: f32 = 40.0;
const MUSIC_COMPACT_COVER_SIZE: f32 = 32.0;
const MUSIC_COMPACT_ROW_CORNER_RADIUS: f32 = 6.0;
const MUSIC_COMPACT_ROW_HORIZONTAL_PADDING: f32 = 6.0;
const SINGLE_MODE_TITLE_FIELD_EXTRA_HEIGHT_FROM_CONTROL_METRICS: f32 = 8.0;
const SINGLE_MODE_FIELD_TOP_VERTICAL_MARGIN: f32 = 2.0;
const SINGLE_MODE_THUMBNAIL_ROW_EXTRA_HEIGHT_FOR_FIELD_MARGIN: f32 = 1.0;
pub(super) const SINGLE_MODE_INFO_LINE_HEIGHT: f32 = 14.0;
pub(super) const SINGLE_MODE_INFO_TEXT_FONT_SIZE: f32 = 10.0;
pub(super) const SINGLE_MODE_INFO_LABEL_WIDTH: f32 = 66.0;
pub(super) const SINGLE_MODE_INFO_LABEL_TO_VALUE_HORIZONTAL_GAP: f32 = 2.0;
const SINGLE_MODE_INFO_BOTTOM_MARGIN: f32 = 4.0;
const SINGLE_MODE_RIGHT_INFO_VISIBLE_LINE_COUNT: usize = 8;
const SINGLE_MODE_THUMBNAIL_ASPECT_RATIO: f32 = 16.0 / 9.0;
const ITEM_CARD_FIELD_ROW_HEIGHT: f32 = 18.0;
const ITEM_CARD_FIELD_ROW_VERTICAL_PADDING: f32 = 0.0;
const ITEM_CARD_DETAIL_ROW_GAP: f32 = 3.0;
const ITEM_CARD_OUTPUT_CONTAINER_PICKER_WIDTH: f32 = 68.0;
const STANDARD_PAINT_HAIRLINE_STROKE_WIDTH: f32 = 1.0;
const ITEM_CARD_THUMBNAIL_WIDTH: f32 = 128.0;
const ITEM_CARD_THUMBNAIL_HEIGHT_RATIO_FROM_WIDTH: f32 = 9.0 / 16.0;

const SETTINGS_FORM_SECTION_BEFORE_TITLE_VERTICAL_SPACING: f32 = 2.0;
const SETTINGS_FORM_SECTION_AFTER_SEPARATOR_VERTICAL_SPACING: f32 = 2.0;
const SETTINGS_FORM_SECTION_AFTER_BODY_VERTICAL_SPACING: f32 = 8.0;
const ITEM_CARD_DETAIL_COLUMN_GAP: f32 = 3.0;
const ITEM_CARD_ICON_BUTTON_CORNER_RADIUS: f32 = 2.0;
const ITEM_CARD_DOWNLOAD_ICON_HEIGHT_REDUCTION_FROM_ROW_HEIGHT: f32 = 2.0;
const ITEM_CARD_DOWNLOAD_ICON_SIZE_MINIMUM: f32 = 10.0;
pub(super) fn item_card_detail_column_gap() -> f32 {
    ITEM_CARD_DETAIL_COLUMN_GAP
}
pub(super) fn item_card_icon_button_corner_radius() -> f32 {
    ITEM_CARD_ICON_BUTTON_CORNER_RADIUS
}
pub(super) fn item_card_download_icon_size_for_row_height(row_height: f32) -> f32 {
    (row_height - ITEM_CARD_DOWNLOAD_ICON_HEIGHT_REDUCTION_FROM_ROW_HEIGHT)
        .max(ITEM_CARD_DOWNLOAD_ICON_SIZE_MINIMUM)
}

const ADVANCE_FORM_STANDARD_TEXT_FIELD_WIDTH: f32 = 280.0;
pub(super) fn settings_form_section_before_title_vertical_spacing() -> f32 {
    SETTINGS_FORM_SECTION_BEFORE_TITLE_VERTICAL_SPACING
}
pub(super) fn settings_form_section_after_separator_vertical_spacing() -> f32 {
    SETTINGS_FORM_SECTION_AFTER_SEPARATOR_VERTICAL_SPACING
}
pub(super) fn settings_form_section_after_body_vertical_spacing() -> f32 {
    SETTINGS_FORM_SECTION_AFTER_BODY_VERTICAL_SPACING
}
pub(super) fn advance_form_standard_text_field_width() -> f32 {
    ADVANCE_FORM_STANDARD_TEXT_FIELD_WIDTH
}
pub(super) fn about_component_card_vertical_gap() -> f32 {
    6.0
}
