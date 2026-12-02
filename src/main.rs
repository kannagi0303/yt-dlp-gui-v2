#![cfg_attr(all(windows, not(debug_assertions)), windows_subsystem = "windows")]
#![allow(
    dead_code,
    reason = "staged Rust rewrite keeps planned UI/domain/integration surfaces compiled before they are fully wired"
)]

#[cfg(feature = "desktop")]
mod app;
#[cfg(feature = "desktop")]
mod desktop_main;
mod domain;
mod i18n;
mod infrastructure;

#[cfg(feature = "desktop")]
fn main() -> eframe::Result<()> {
    if infrastructure::browser_native_messaging::run_native_host_if_requested() {
        return Ok(());
    }
    desktop_main::run()
}

#[cfg(not(feature = "desktop"))]
fn main() {
    if infrastructure::browser_native_messaging::run_native_host_if_requested() {
        return;
    }
    if infrastructure::apply_update_args_requested() {
        eprintln!("[self-update] This Host build cannot apply application updates.");
        std::process::exit(2);
    }
    #[cfg(windows)]
    if std::env::args_os().nth(1).is_none() {
        if !infrastructure::native_host_registration::show_registration_result() {
            std::process::exit(1);
        }
        return;
    }
    eprintln!("yt-dlp-host requires a Native Messaging connection from the browser extension.");
    std::process::exit(2);
}
