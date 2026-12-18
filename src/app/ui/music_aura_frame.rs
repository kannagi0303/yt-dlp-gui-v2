//! Shared track dynamics and shader inputs for both Aura layers.
use super::main_tab_music_aura_dynamics::MusicPlayerAuraDynamics;
use crate::app::state::{MusicPlayerAuraDisplay, MusicPlayerAuraTrackField};
use std::time::{Duration, Instant};
pub(super) const AURA_TARGET_FRAME_INTERVAL: Duration = Duration::from_micros(33_333);
pub(super) const WINDOW_MATERIAL_TRANSITION_SECONDS: f32 = 0.72;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) enum MusicAuraPresentation {
    PlayerOnly,
    WindowAmbient,
    WindowBackground,
}

impl Default for MusicAuraPresentation {
    fn default() -> Self {
        Self::WindowBackground
    }
}

impl MusicAuraPresentation {
    pub(super) fn toggled(self) -> Self {
        match self {
            Self::PlayerOnly => Self::WindowAmbient,
            Self::WindowAmbient => Self::WindowBackground,
            Self::WindowBackground => Self::PlayerOnly,
        }
    }

    pub(super) fn window_layer_enabled(self) -> bool {
        matches!(self, Self::WindowAmbient | Self::WindowBackground)
    }

    pub(super) fn player_layer_enabled(self) -> bool {
        true
    }

    pub(super) fn background_glass_enabled(self) -> bool {
        self == Self::WindowBackground
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) enum MusicAuraLayer {
    Player,
    WindowAmbient,
    IdleWindow,
}

impl MusicAuraLayer {
    pub(super) fn uniform_value(self) -> f32 {
        match self {
            Self::Player => 0.0,
            Self::WindowAmbient => 1.0,
            Self::IdleWindow => 2.0,
        }
    }
}

pub(super) struct AuraAnimationState {
    dynamics: MusicPlayerAuraDynamics,
    last_dynamics_update: Instant,
    last_track_identity: (Option<u64>, Option<u64>),
    cached_display: Option<MusicPlayerAuraDisplay>,
}

impl AuraAnimationState {
    pub(super) fn new() -> Self {
        Self {
            dynamics: MusicPlayerAuraDynamics::new(),
            last_dynamics_update: Instant::now(),
            last_track_identity: (None, None),
            cached_display: None,
        }
    }
    pub(super) fn resolve(&mut self, display: MusicPlayerAuraDisplay) -> MusicPlayerAuraDisplay {
        let now = Instant::now();
        let elapsed = now.duration_since(self.last_dynamics_update);
        let identity = (display.primary_item_id, display.secondary_item_id);
        if aura_dynamics_should_advance(
            elapsed,
            self.cached_display.is_none(),
            identity != self.last_track_identity,
        ) {
            self.cached_display = Some(self.dynamics.advance(display, elapsed.as_secs_f32()));
            self.last_dynamics_update = now;
            self.last_track_identity = identity;
        }
        self.cached_display.unwrap_or(display)
    }
}

fn aura_dynamics_should_advance(
    elapsed: Duration,
    cache_empty: bool,
    track_identity_changed: bool,
) -> bool {
    cache_empty || track_identity_changed || elapsed >= AURA_TARGET_FRAME_INTERVAL
}

pub(super) struct PackedAuraTrackField {
    pub(super) a: [f32; 4],
    pub(super) b: [f32; 4],
    pub(super) c: [f32; 4],
    pub(super) spectrum_low: [f32; 4],
    pub(super) spectrum_high: [f32; 4],
    pub(super) pulses: [[f32; 4]; 4],
}

impl From<MusicPlayerAuraTrackField> for PackedAuraTrackField {
    fn from(field: MusicPlayerAuraTrackField) -> Self {
        Self {
            a: [
                field.bar_phase,
                field.beat_phase,
                field.downbeat_strength,
                field.energy,
            ],
            b: [
                field.energy_momentum,
                field.boundary,
                field.novelty,
                field.recurrence,
            ],
            c: [
                field.chorusness,
                field.chroma_hue,
                field.chroma_coherence,
                0.0,
            ],
            spectrum_low: [
                field.spectrum_bands[0],
                field.spectrum_bands[1],
                field.spectrum_bands[2],
                field.spectrum_bands[3],
            ],
            spectrum_high: [
                field.spectrum_bands[4],
                field.spectrum_bands[5],
                field.spectrum_bands[6],
                field.spectrum_bands[7],
            ],
            pulses: field
                .pulses
                .map(|pulse| [pulse.origin, pulse.age, pulse.strength, pulse.air]),
        }
    }
}

const WINDOW_BACKDROP_DIM_MAX_ALPHA: u8 = 88;
const LIGHT_WINDOW_PAPER_TINT: [u8; 3] = [220, 228, 238];
const LIGHT_WINDOW_PAPER_TINT_ALPHA: u8 = 72;

pub(super) fn window_backdrop(dark: bool, progress: f32) -> [u8; 4] {
    let ([r, g, b], alpha) = if dark {
        ([0; 3], WINDOW_BACKDROP_DIM_MAX_ALPHA)
    } else {
        (LIGHT_WINDOW_PAPER_TINT, LIGHT_WINDOW_PAPER_TINT_ALPHA)
    };
    [
        r,
        g,
        b,
        (f32::from(alpha) * progress.clamp(0., 1.)).round() as u8,
    ]
}
