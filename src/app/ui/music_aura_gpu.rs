//! Uniform layout for the original Dev shader.
use super::music_aura_frame::{MusicAuraLayer, PackedAuraTrackField};
use crate::app::state::MusicPlayerAuraDisplay;

#[derive(Clone, Copy)]
pub(super) struct AuraFrame {
    pub(super) radius: f32,
    pub(super) accent: [f32; 3],
    pub(super) dark: bool,
    pub(super) display: MusicPlayerAuraDisplay,
    pub(super) layer: MusicAuraLayer,
}

impl AuraFrame {
    pub(super) fn uniform_bytes(&self, width: u32, height: u32, scale: f32) -> Vec<u8> {
        let primary = self.display.primary.expect("Aura requires a primary track");
        let secondary = self.display.secondary.unwrap_or(primary);

        let mut groups = vec![
            [
                width.max(1) as f32,
                height.max(1) as f32,
                (self.radius * scale).max(1.0),
                0.0,
            ],
            [self.accent[0], self.accent[1], self.accent[2], 0.0],
            [
                if self.display.secondary.is_some() {
                    self.display.mix_progress.clamp(0.0, 1.0)
                } else {
                    0.0
                },
                f32::from(self.display.animating),
                f32::from(self.dark),
                self.layer.uniform_value(),
            ],
        ];
        for track in [primary, secondary] {
            let packed = PackedAuraTrackField::from(track);
            groups.extend([
                packed.a,
                packed.b,
                packed.c,
                packed.spectrum_low,
                packed.spectrum_high,
            ]);
            groups.extend(packed.pulses);
        }
        groups
            .into_iter()
            .flatten()
            .flat_map(f32::to_le_bytes)
            .collect()
    }
}
