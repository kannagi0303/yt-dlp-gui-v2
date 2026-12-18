use super::main_tab_music_stage_controls::music_stage_bpm_display;
use super::semantic_ui_metrics;
use super::xaml_ui_nodes::*;
use crate::app::{
    state::{AppState, MusicPlaybackMode, MusicPlayerAuraDisplay, MusicPlayerAuraTrackField},
    widgets::icon::AppIcon,
};
type MusicPlayerTemplate = TemplateNode<MusicPlayerNode>;
#[derive(Debug, Clone, Copy)]
enum MusicPlayerRowNode {
    Seek,
    Controls,
}
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum MusicSeekRangeKind {
    Playable,
    Mix,
}
#[derive(Debug, Clone, Copy)]
struct MusicSeekRange {
    kind: MusicSeekRangeKind,
    start_seconds: f64,
    end_seconds: f64,
}
#[derive(Debug, Clone, Copy)]
enum MusicPlayerNode {
    Button(MusicButtonRole),
    ContentPresenter(MusicContentRole),
}
#[derive(Debug, Clone, Copy)]
enum MusicButtonRole {
    Previous,
    PlayToggle,
    Next,
    PlaybackMode,
}
#[derive(Debug, Clone, Copy)]
enum MusicContentRole {
    Bpm,
    AnalysisPearls,
    Spacer,
    Time,
    StageControls,
    Volume,
}
impl MusicPlayerNode {
    fn button(role: MusicButtonRole) -> Self {
        Self::Button(role)
    }

    fn content_presenter(role: MusicContentRole) -> Self {
        Self::ContentPresenter(role)
    }

    fn auto_width(self, row_height: f32) -> f32 {
        match self {
            Self::Button(_) => row_height.max(1.0),
            Self::ContentPresenter(role) => role.auto_width(row_height),
        }
    }
}
impl MusicButtonRole {
    fn icon(self, state: &AppState) -> AppIcon {
        match self {
            Self::Previous => AppIcon::SkipPrevious,
            Self::PlayToggle => {
                if state.music_player_is_playing() {
                    AppIcon::Pause
                } else {
                    AppIcon::Play
                }
            }
            Self::Next => AppIcon::SkipNext,
            Self::PlaybackMode => music_playback_mode_icon(state.music_playback_mode_kind()),
        }
    }

    fn id_salt(self) -> &'static str {
        match self {
            Self::Previous => "music-previous",
            Self::PlayToggle => "music-play-toggle",
            Self::Next => "music-next",
            Self::PlaybackMode => "music-playback-mode",
        }
    }

    fn activate(self, state: &mut AppState) {
        match self {
            Self::Previous => state.previous_music_item(),
            Self::PlayToggle => state.toggle_music_playback(),
            Self::Next => state.next_music_item(),
            Self::PlaybackMode => {}
        }
    }
}
impl MusicContentRole {
    fn auto_width(self, row_height: f32) -> f32 {
        match self {
            Self::Bpm => semantic_ui_metrics::main_music_player_bpm_width(),
            Self::AnalysisPearls => semantic_ui_metrics::main_music_player_analysis_pearls_width(),
            Self::Spacer => 0.0,
            Self::Time => semantic_ui_metrics::main_music_player_time_text_width(),
            Self::StageControls => row_height.max(1.0),
            Self::Volume => row_height.max(1.0),
        }
    }
}
fn player_columns(control_gap: f32) -> MusicPlayerTemplate {
    cols([
        auto(block(MusicPlayerNode::button(MusicButtonRole::Previous))),
        gap(control_gap),
        auto(block(MusicPlayerNode::button(MusicButtonRole::PlayToggle))),
        gap(control_gap),
        auto(block(MusicPlayerNode::button(MusicButtonRole::Next))),
        gap(control_gap),
        auto(block(MusicPlayerNode::content_presenter(
            MusicContentRole::Volume,
        ))),
        gap(control_gap),
        auto(block(MusicPlayerNode::content_presenter(
            MusicContentRole::Time,
        ))),
        gap(control_gap),
        auto(block(MusicPlayerNode::content_presenter(
            MusicContentRole::Bpm,
        ))),
        gap(control_gap),
        auto(block(MusicPlayerNode::content_presenter(
            MusicContentRole::AnalysisPearls,
        ))),
        gap(control_gap),
        star(
            1.0,
            block(MusicPlayerNode::content_presenter(MusicContentRole::Spacer)),
        ),
        gap(control_gap),
        auto(block(MusicPlayerNode::content_presenter(
            MusicContentRole::StageControls,
        ))),
        gap(control_gap),
        auto(block(MusicPlayerNode::button(
            MusicButtonRole::PlaybackMode,
        ))),
    ])
}
#[derive(Clone, Copy, Debug, Default)]
struct MusicAnalysisPearlEnvelope {
    item_id: Option<u64>,
    fast: [f32; 4],
    slow: [f32; 4],
}
impl MusicAnalysisPearlEnvelope {
    fn advance(&mut self, targets: [f32; 4], dt: f32) {
        for index in 0..4 {
            let target = targets[index];
            let fast_time = if target > self.fast[index] {
                0.05
            } else {
                0.18
            };
            let slow_time = if target > self.slow[index] {
                0.24
            } else {
                0.32
            };
            self.fast[index] += (target - self.fast[index]) * envelope_alpha(dt, fast_time);
            self.slow[index] += (target - self.slow[index]) * envelope_alpha(dt, slow_time);
        }
    }

    fn signed_motion(&self, index: usize) -> f32 {
        ((self.fast[index] - self.slow[index]) * 3.0).clamp(-1.0, 1.0)
    }
}
fn envelope_alpha(dt: f32, time_constant: f32) -> f32 {
    if dt > 0.0 {
        1.0 - (-dt / time_constant).exp()
    } else {
        0.0
    }
}
fn music_analysis_pearl_targets(display: MusicPlayerAuraDisplay) -> [f32; 4] {
    fn bands(field: MusicPlayerAuraTrackField) -> [f32; 4] {
        [
            field.spectrum_bands[0].max(field.spectrum_bands[1]),
            field.spectrum_bands[2].max(field.spectrum_bands[3]),
            field.spectrum_bands[4].max(field.spectrum_bands[5]),
            field.spectrum_bands[6].max(field.spectrum_bands[7]),
        ]
    }

    let Some(primary) = display.primary else {
        return [0.0; 4];
    };
    let primary = bands(primary);
    let combined = if let Some(secondary) = display.secondary {
        let secondary = bands(secondary);
        let progress = display.mix_progress.clamp(0.0, 1.0);
        let weight_a = (progress * std::f32::consts::FRAC_PI_2).cos();
        let weight_b = (progress * std::f32::consts::FRAC_PI_2).sin();
        std::array::from_fn(|index| {
            ((primary[index] * weight_a).powi(2) + (secondary[index] * weight_b).powi(2)).sqrt()
        })
    } else {
        primary
    };
    combined.map(|value| {
        ((value.clamp(0.0, 1.0) - 0.035) / 0.965)
            .clamp(0.0, 1.0)
            .powf(0.62)
    })
}
fn music_playback_mode_icon(mode: MusicPlaybackMode) -> AppIcon {
    match mode {
        MusicPlaybackMode::Sequential => AppIcon::ArrowRight,
        MusicPlaybackMode::RepeatAll => AppIcon::Repeat,
        MusicPlaybackMode::Shuffle => AppIcon::Shuffle,
        MusicPlaybackMode::RepeatOne => AppIcon::RepeatOnce,
    }
}
fn current_music_seek_ranges(state: &AppState) -> Vec<MusicSeekRange> {
    let mut ranges = Vec::with_capacity(2);
    if (state.music_automix_enabled()
        || state.music_chorus_flow_enabled()
        || state.music_trim_enabled())
        && let Some((start_seconds, end_seconds)) =
            state.music_chorus_current_display_highlight_range()
    {
        ranges.push(MusicSeekRange {
            kind: MusicSeekRangeKind::Playable,
            start_seconds,
            end_seconds,
        });
    }
    if let Some((start_seconds, end_seconds)) = state.music_current_mix_window_seconds() {
        ranges.push(MusicSeekRange {
            kind: MusicSeekRangeKind::Mix,
            start_seconds,
            end_seconds,
        });
    }
    ranges
}
fn seek_range_ratios(
    ranges: &[MusicSeekRange],
    duration_seconds: f64,
    kind: MusicSeekRangeKind,
) -> Option<(f32, f32)> {
    let range = ranges.iter().find(|range| range.kind == kind)?;
    normalized_seek_range_ratios(range.start_seconds, range.end_seconds, duration_seconds)
}
fn played_seek_fill_ratios(
    playback_ratio: f32,
    playable_range: Option<(f32, f32)>,
) -> Option<(f32, f32)> {
    let (start, limit) = playable_range.unwrap_or((0.0, 1.0));
    let start = start.clamp(0.0, 1.0);
    let end = playback_ratio.clamp(start, limit.clamp(start, 1.0));
    (end > start).then_some((start, end))
}
fn normalized_seek_range_ratios(
    start_seconds: f64,
    end_seconds: f64,
    duration_seconds: f64,
) -> Option<(f32, f32)> {
    if !duration_seconds.is_finite()
        || duration_seconds <= 0.0
        || !start_seconds.is_finite()
        || !end_seconds.is_finite()
        || end_seconds <= start_seconds
    {
        return None;
    }
    let start = (start_seconds / duration_seconds).clamp(0.0, 1.0) as f32;
    let end = (end_seconds / duration_seconds).clamp(0.0, 1.0) as f32;
    (end > start).then_some((start, end))
}
fn seek_range_hover_text(ranges: &[MusicSeekRange], duration_seconds: f64) -> String {
    ranges
        .iter()
        .filter(|range| {
            normalized_seek_range_ratios(range.start_seconds, range.end_seconds, duration_seconds)
                .is_some()
        })
        .map(|range| {
            format!(
                "{}  {} – {}",
                music_seek_range_label(range.kind),
                format_marker_time(range.start_seconds),
                format_marker_time(range.end_seconds)
            )
        })
        .collect::<Vec<_>>()
        .join("\n")
}
fn music_seek_range_label(kind: MusicSeekRangeKind) -> &'static str {
    match kind {
        MusicSeekRangeKind::Playable => "Playback range",
        MusicSeekRangeKind::Mix => "Mix range",
    }
}
fn format_marker_time(seconds: f64) -> String {
    let total = seconds.max(0.0).round() as u64;
    format!("{}:{:02}", total / 60, total % 60)
}
fn player_rows() -> TemplateNode<MusicPlayerRowNode> {
    rows([
        fixed_px(
            semantic_ui_metrics::main_music_player_seek_row_height(),
            block(MusicPlayerRowNode::Seek),
        ),
        gap(semantic_ui_metrics::main_music_player_seek_to_controls_spacing()),
        fill(block(MusicPlayerRowNode::Controls)),
    ])
}
#[path = "gpui_music_controls.rs"]
pub(super) mod gpui_controls;
