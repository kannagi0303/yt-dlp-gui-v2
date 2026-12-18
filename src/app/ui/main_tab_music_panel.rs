use super::music_aura_frame::MusicAuraPresentation;
use super::semantic_ui_metrics;
use super::xaml_ui_nodes::*;
use crate::app::state::{MusicLyricsDisplayLine, MusicPlayerAuraDisplay};
type MusicPanelTemplate = TemplateNode<MusicPanelNode>;
const MUSIC_PLAYER_BACKGROUND_GLASS_ALPHA: u8 = 216;
const LIGHT_MUSIC_PLAYER_GLASS_ALPHA: u8 = 226;
fn panel_rgba(
    dark: bool,
    base: [u8; 3],
    aura_presentation: MusicAuraPresentation,
    material_progress: f32,
) -> [u8; 4] {
    if aura_presentation.background_glass_enabled() {
        if dark {
            [
                0,
                0,
                0,
                lerp_u8(255, MUSIC_PLAYER_BACKGROUND_GLASS_ALPHA, material_progress),
            ]
        } else {
            [
                250,
                252,
                255,
                lerp_u8(255, LIGHT_MUSIC_PLAYER_GLASS_ALPHA, material_progress),
            ]
        }
    } else if dark {
        [0, 0, 0, 196]
    } else {
        [base[0], base[1], base[2], 208]
    }
}
fn lerp_u8(from: u8, to: u8, progress: f32) -> u8 {
    (f32::from(from) + (f32::from(to) - f32::from(from)) * progress.clamp(0.0, 1.0)).round() as u8
}
enum MusicPanelNode {
    Lyrics {
        line: MusicLyricsDisplayLine,
        height: f32,
        aura_display: MusicPlayerAuraDisplay,
    },
    Player {
        height: f32,
        aura_display: MusicPlayerAuraDisplay,
    },
}
impl MusicPanelNode {
    fn height(&self) -> f32 {
        match self {
            Self::Lyrics { height, .. } | Self::Player { height, .. } => height.max(1.0),
        }
    }
}
fn music_panel_template(
    lyrics_line: Option<MusicLyricsDisplayLine>,
    lyrics_row_height: f32,
    player_row_height: f32,
    aura_display: MusicPlayerAuraDisplay,
) -> MusicPanelTemplate {
    let mut children = Vec::new();

    if let Some(line) = lyrics_line {
        children.push(auto(block(MusicPanelNode::Lyrics {
            line,
            height: lyrics_row_height,
            aura_display,
        })));
        children.push(gap(
            semantic_ui_metrics::main_music_control_to_lyrics_vertical_spacing(),
        ));
    }

    children.push(auto(block(MusicPanelNode::Player {
        height: player_row_height,
        aura_display,
    })));
    rows(children)
}
#[path = "gpui_music_panel.rs"]
pub(super) mod gpui_panel;
