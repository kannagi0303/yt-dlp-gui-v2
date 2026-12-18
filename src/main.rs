#![cfg_attr(all(windows, not(debug_assertions)), windows_subsystem = "windows")]
#![allow(
    dead_code,
    reason = "staged Rust rewrite keeps planned UI/domain/integration surfaces compiled before they are fully wired"
)]

mod app;
mod desktop_main;
include!("shared_runtime.rs");

fn main() -> Result<(), String> {
    if run_headless_entry() {
        return Ok(());
    }
    desktop_main::run()
}
