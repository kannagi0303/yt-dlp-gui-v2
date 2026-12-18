// Shared crate-root modules and protocol dispatch for both Cargo binaries.
// UI-independent download/export engine, used by both executable editions.
mod domain;
#[path = "app/download_resilience.rs"]
pub(crate) mod download_resilience;
#[path = "app/download_worker.rs"]
pub(crate) mod download_worker;
mod i18n;
mod infrastructure;
#[path = "app/media_probe.rs"]
pub(crate) mod media_probe;
#[path = "app/post_process_worker.rs"]
pub(crate) mod post_process_worker;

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

fn run_headless_entry() -> bool {
    if std::env::args_os()
        .skip(1)
        .eq([std::ffi::OsStr::new("--mcp")])
    {
        if let Err(error) = infrastructure::mcp::serve() {
            eprintln!("[mcp] {error}");
            std::process::exit(1);
        }
        return true;
    }
    apply_update_if_requested()
        || infrastructure::browser_native_messaging::run_native_host_if_requested()
}
