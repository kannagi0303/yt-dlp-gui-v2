//! Opt-in native yt-dlp precise cutting. No v2 encoder selection or FFmpeg overrides.
use std::process::Command;

pub(super) fn apply_precise_cuts(command: &mut Command) {
    command.arg("--force-keyframes-at-cuts");
}
