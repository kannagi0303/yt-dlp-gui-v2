use super::controls::SolidButtonColors;
use gpui::{Rgba, rgb};

pub(super) const MISSING_YT_DLP_CALLOUT_KEY: &str = "main.missing_yt_dlp_callout";
pub(super) const CALLOUT_STROKE: u32 = 0xeb5858;

pub(super) fn missing_tool_callout_fill(dark: bool) -> Rgba {
    rgb(if dark { 0x2a1010 } else { 0xffe2e2 })
}

pub(super) fn button_colors(dark: bool) -> SolidButtonColors {
    SolidButtonColors {
        fill: rgb(if dark { 0x601818 } else { 0xffd6d6 }),
        foreground: rgb(if dark { 0xffe1e1 } else { 0xbe001c }),
        stroke: rgb(0xdc4848),
    }
}
