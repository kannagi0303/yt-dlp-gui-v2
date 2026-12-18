use crate::app::state::{MusicPlayerAuraDisplay, MusicPlayerAuraTrackField};
#[derive(Clone, Copy, Debug, Default)]
pub(super) struct MusicLyricsVisual {
    outline_drive: f32,
    brightness: f32,
    sheen: f32,
    hue: f32,
}
impl MusicLyricsVisual {
    pub(super) fn advance(&mut self, target: Self, dt: f32) {
        self.outline_drive = smooth(self.outline_drive, target.outline_drive, dt, 0.18);
        self.brightness = smooth(self.brightness, target.brightness, dt, 0.34);
        self.sheen = smooth(self.sheen, target.sheen, dt, 0.48);
        self.hue = smooth_unit(self.hue, target.hue, dt, 0.90);
    }
}
pub(super) fn music_lyrics_visual_target(display: MusicPlayerAuraDisplay) -> MusicLyricsVisual {
    let Some(primary) = display.primary else {
        return MusicLyricsVisual::default();
    };
    let secondary = display.secondary;
    let progress = display.mix_progress.clamp(0.0, 1.0);
    let weight_a = (progress * std::f32::consts::FRAC_PI_2).cos();
    let weight_b = (progress * std::f32::consts::FRAC_PI_2).sin();
    let blend = |a: f32, b: f32| {
        if secondary.is_some() {
            (a * weight_a + b * weight_b) / (weight_a + weight_b).max(0.001)
        } else {
            a
        }
    };
    let secondary = secondary.unwrap_or(primary);
    let bass = blend(non_vocal_bass(primary), non_vocal_bass(secondary));
    let air = blend(non_vocal_air(primary), non_vocal_air(secondary));
    let energy = blend(primary.energy, secondary.energy).clamp(0.0, 1.0);
    let hue = smooth_unit_phase(
        primary.chroma_hue,
        secondary.chroma_hue,
        weight_b / (weight_a + weight_b).max(0.001),
    );

    MusicLyricsVisual {
        outline_drive: (bass * 0.72 + energy * 0.28).clamp(0.0, 1.0),
        brightness: (energy * 0.68 + air * 0.32).clamp(0.0, 1.0),
        sheen: (air * 0.74
            + blend(
                primary.section_color_strength,
                secondary.section_color_strength,
            ) * 0.26)
            .clamp(0.0, 1.0),
        hue,
    }
}
fn non_vocal_bass(field: MusicPlayerAuraTrackField) -> f32 {
    (field.spectrum_peaks[0].max(field.spectrum_peaks[1]) * 0.72
        + field.spectrum_bands[0].max(field.spectrum_bands[1]) * 0.28)
        .clamp(0.0, 1.0)
}
fn non_vocal_air(field: MusicPlayerAuraTrackField) -> f32 {
    (field.spectrum_peaks[6].max(field.spectrum_peaks[7]) * 0.66
        + field.spectrum_bands[6].max(field.spectrum_bands[7]) * 0.34)
        .clamp(0.0, 1.0)
}
fn smooth(current: f32, target: f32, dt: f32, time_constant: f32) -> f32 {
    let alpha = if dt > 0.0 {
        1.0 - (-dt / time_constant.max(0.001)).exp()
    } else {
        0.0
    };
    current + (target - current) * alpha
}
fn smooth_unit(current: f32, target: f32, dt: f32, time_constant: f32) -> f32 {
    smooth_unit_phase(
        current,
        target,
        if dt > 0.0 {
            1.0 - (-dt / time_constant.max(0.001)).exp()
        } else {
            0.0
        },
    )
}
fn smooth_unit_phase(current: f32, target: f32, alpha: f32) -> f32 {
    let delta = (target - current + 0.5).rem_euclid(1.0) - 0.5;
    (current + delta * alpha.clamp(0.0, 1.0)).rem_euclid(1.0)
}
fn saturated_hue_color(hue: f32) -> [u8; 3] {
    let h = hue.rem_euclid(1.0) * 6.0;
    let x = 1.0 - (h.rem_euclid(2.0) - 1.0).abs();
    let (r, g, b) = match h as u32 {
        0 => (1.0, x, 0.0),
        1 => (x, 1.0, 0.0),
        2 => (0.0, 1.0, x),
        3 => (0.0, x, 1.0),
        4 => (x, 0.0, 1.0),
        _ => (1.0, 0.0, x),
    };
    [
        (r * 255.0).round() as u8,
        (g * 255.0).round() as u8,
        (b * 255.0).round() as u8,
    ]
}
fn mix_color(from: [u8; 3], to: [u8; 3], amount: f32) -> [u8; 3] {
    let amount = amount.clamp(0.0, 1.0);
    let channel =
        |a: u8, b: u8| (f32::from(a) + (f32::from(b) - f32::from(a)) * amount).round() as u8;
    std::array::from_fn(|i| channel(from[i], to[i]))
}
impl MusicLyricsVisual {
    pub(super) fn color(self, base: [u8; 3]) -> [u8; 3] {
        let visual = self;
        let brighter = mix_color(base, [255; 3], 0.02 + visual.brightness * 0.025);
        let aura_tint = saturated_hue_color(visual.hue);
        let text_color = mix_color(brighter, aura_tint, visual.sheen * 0.045);
        text_color
    }
    pub(super) fn outline_alpha(self, alpha: f32) -> f32 {
        alpha * (0.22 + self.outline_drive * 0.13)
    }
}
