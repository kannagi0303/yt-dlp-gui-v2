#![cfg_attr(all(windows, not(debug_assertions)), windows_subsystem = "windows")]
#![allow(
    dead_code,
    reason = "staged Rust rewrite keeps planned UI/domain/integration surfaces compiled before they are fully wired"
)]

#[cfg(windows)]
mod host_tui;
include!("shared_runtime.rs");

fn main() {
    if run_headless_entry() {
        return;
    }
    #[cfg(windows)]
    if std::env::args_os().nth(1).is_none() {
        let _instance = match infrastructure::register_app_instance() {
            Ok(instance) => instance,
            Err(error) => {
                eprintln!("[instance-registration] {error}");
                std::process::exit(1);
            }
        };
        if let Err(error) = host_tui::run() {
            eprintln!("Host menu unavailable: {error}");
            std::process::exit(1);
        }
        return;
    }
    eprintln!("yt-dlp-host requires a Native Messaging connection or --mcp.");
    std::process::exit(2);
}
