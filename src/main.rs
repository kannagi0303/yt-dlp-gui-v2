#![cfg_attr(all(windows, not(debug_assertions)), windows_subsystem = "windows")]
#![allow(
    dead_code,
    reason = "staged Rust rewrite keeps planned UI/domain/integration surfaces compiled before they are fully wired"
)]

#[cfg(feature = "desktop")]
mod app;
#[cfg(feature = "desktop")]
mod desktop_main;
// UI-independent download/export engine, used by both executable editions.
#[path = "app/download_worker.rs"]
pub(crate) mod download_worker;
#[path = "app/download_resilience.rs"]
pub(crate) mod download_resilience;
#[path = "app/post_process_worker.rs"]
pub(crate) mod post_process_worker;
#[path = "app/media_probe.rs"]
pub(crate) mod media_probe;
mod domain;
mod i18n;
mod infrastructure;

fn apply_update_if_requested() -> bool {
    if !infrastructure::apply_update_args_requested() {
        return false;
    }
    let Some(args) = infrastructure::parse_apply_update_args() else {
        eprintln!("[self-update] invalid --apply-update arguments");
        std::process::exit(1);
    };
    if let Err(error) = infrastructure::run_apply_update(args) {
        eprintln!("[self-update] {error}");
        std::process::exit(1);
    }
    true
}

#[cfg(feature = "desktop")]
fn main() -> Result<(),String> {
    if run_headless_entry() {
        return Ok(());
    }
    desktop_main::run()
}

#[cfg(not(feature = "desktop"))]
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
        if !infrastructure::native_host_registration::show_registration_result() {
            std::process::exit(1);
        }
        return;
    }
    eprintln!("yt-dlp-host requires a Native Messaging connection or --mcp.");
    std::process::exit(2);
}

fn run_headless_entry() -> bool {
    if std::env::args_os().skip(1).eq([std::ffi::OsStr::new("--mcp")]) {
        if let Err(error) = infrastructure::mcp::serve() {
            eprintln!("[mcp] {error}");
            std::process::exit(1);
        }
        return true;
    }
    apply_update_if_requested() || infrastructure::browser_native_messaging::run_native_host_if_requested()
}
