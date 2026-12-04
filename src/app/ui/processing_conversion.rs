use crate::app::state::AppState;
use crate::infrastructure::conversion_choice::ConversionChoice;
use crate::infrastructure::{
    AudioPolicy, ContainerPolicy, SubtitlePolicy, TranscodeIntentSettings, VideoCodecPolicy,
};
use eframe::egui::{self, Ui};

use super::common::form_row_label;
use super::semantic_ui_metrics;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum ConversionNode {
    Video,
    Audio,
    Container,
    Subtitle,
}

pub(super) fn conversion_nodes() -> [ConversionNode; 4] {
    [
        ConversionNode::Video,
        ConversionNode::Audio,
        ConversionNode::Container,
        ConversionNode::Subtitle,
    ]
}

pub(super) fn render_processing_settings_content(ui: &mut Ui, state: &mut AppState) {
    // The enable switch lives in Advance > Post-processing; this page only edits conversion details.
    let mut settings = state.config.transcode_intent.clone();
    let before = settings.clone();

    render_post_download_conversion(ui, state, &mut settings);

    if before != settings {
        state.set_transcode_intent(settings);
    }
}

pub(super) fn conversion_label(state: &AppState, node: ConversionNode) -> String {
    let key = match node {
        ConversionNode::Video => "processing.video",
        ConversionNode::Audio => "processing.audio",
        ConversionNode::Container => "processing.container",
        ConversionNode::Subtitle => "processing.subtitle",
    };
    state.ui_i18n_text_for_key(key).to_string()
}

pub(super) fn conversion_label_width(ui: &Ui, state: &AppState) -> f32 {
    let labels = [
        state.ui_i18n_text_for_key("processing.video"),
        state.ui_i18n_text_for_key("processing.audio"),
        state.ui_i18n_text_for_key("processing.container"),
        state.ui_i18n_text_for_key("processing.subtitle"),
    ];
    semantic_ui_metrics::settings_form_label_column_width_for_visible_texts(ui, &labels)
}

fn render_post_download_conversion(
    ui: &mut Ui,
    state: &mut AppState,
    settings: &mut TranscodeIntentSettings,
) {
    let label_width = conversion_label_width(ui, state);

    for node in conversion_nodes() {
        let label = conversion_label(state, node);
        form_row_label(ui, label_width, label.as_str(), |ui| {
            render_conversion_choices(ui, state, settings, node);
        });
    }
}

pub(super) fn render_conversion_choices(
    ui: &mut Ui,
    state: &AppState,
    settings: &mut TranscodeIntentSettings,
    node: ConversionNode,
) {
    match node {
        ConversionNode::Video => render_video_codec_choices(ui, state, settings),
        ConversionNode::Audio => render_audio_choices(ui, state, settings),
        ConversionNode::Container => render_container_choices(ui, state, settings),
        ConversionNode::Subtitle => render_subtitle_choices(ui, state, settings),
    }
}

fn render_video_codec_choices(
    ui: &mut Ui,
    state: &AppState,
    settings: &mut TranscodeIntentSettings,
) {
    let options = [
        (
            VideoCodecPolicy::Auto,
            state.ui_i18n_text_for_key("processing.choice.source"),
        ),
        (VideoCodecPolicy::H264, "H.264"),
        (VideoCodecPolicy::Hevc, "HEVC"),
        (VideoCodecPolicy::Av1, "AV1"),
    ];
    ui.horizontal_wrapped(|ui| {
        for (value, label) in options {
            let choice = ConversionChoice::Video(value);
            if choice_button(ui, choice.is_selected(settings), choice.is_compatible(settings), label).clicked() {
                choice.clicked_value(settings).apply(settings);
            }
        }
    });
}

fn render_audio_choices(ui: &mut Ui, state: &AppState, settings: &mut TranscodeIntentSettings) {
    let options = [
        (
            AudioPolicy::Auto,
            state.ui_i18n_text_for_key("processing.choice.source"),
        ),
        (AudioPolicy::Aac, "AAC"),
        (AudioPolicy::Opus, "Opus"),
        (AudioPolicy::Flac, "FLAC"),
    ];
    ui.horizontal_wrapped(|ui| {
        for (value, label) in options {
            let choice = ConversionChoice::Audio(value);
            if choice_button(ui, choice.is_selected(settings), choice.is_compatible(settings), label).clicked() {
                choice.clicked_value(settings).apply(settings);
            }
        }
    });
}

fn render_container_choices(ui: &mut Ui, state: &AppState, settings: &mut TranscodeIntentSettings) {
    let options = [
        (
            ContainerPolicy::Auto,
            state.ui_i18n_text_for_key("processing.choice.source"),
        ),
        (ContainerPolicy::Mp4, "MP4"),
        (ContainerPolicy::Mkv, "MKV"),
        (ContainerPolicy::Mov, "MOV"),
    ];
    ui.horizontal_wrapped(|ui| {
        for (value, label) in options {
            let choice = ConversionChoice::Container(value);
            if choice_button(ui, choice.is_selected(settings), choice.is_compatible(settings), label).clicked() {
                choice.clicked_value(settings).apply(settings);
            }
        }
    });
}

fn render_subtitle_choices(ui: &mut Ui, state: &AppState, settings: &mut TranscodeIntentSettings) {
    let preserve_text = state.ui_i18n_text_for_key("processing.subtitle.preserve");
    let embed_text = state.ui_i18n_text_for_key("processing.subtitle.embed");
    let burn_text = state.ui_i18n_text_for_key("processing.subtitle.burn");
    let options = [
        (SubtitlePolicy::Preserve, preserve_text),
        (SubtitlePolicy::Embed, embed_text),
        (SubtitlePolicy::Burn, burn_text),
    ];
    ui.horizontal_wrapped(|ui| {
        for (value, label) in options {
            let choice = ConversionChoice::Subtitle(value);
            if choice_button(ui, choice.is_selected(settings), choice.is_compatible(settings), label).clicked() {
                choice.clicked_value(settings).apply(settings);
            }
        }
    });
}

fn choice_button(ui: &mut Ui, selected: bool, compatible: bool, label: &str) -> egui::Response {
    let mut button = egui::Button::new(label)
        .frame(true)
        .min_size(semantic_ui_metrics::processing_conversion_choice_button_minimum_size_from_current_control_metrics(ui));
    if !compatible && !selected {
        button = button.fill(incompatible_choice_fill(ui));
    }
    ui.add(button.selected(selected))
}

fn incompatible_choice_fill(ui: &Ui) -> egui::Color32 {
    if ui.visuals().dark_mode {
        egui::Color32::BLACK
    } else {
        ui.visuals().widgets.noninteractive.bg_fill
    }
}
