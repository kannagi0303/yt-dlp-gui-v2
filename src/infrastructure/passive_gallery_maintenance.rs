//! One-shot gallery-dl version checks after real use, shared by GUI and Host.
use std::{path::Path, process::{Command, Stdio}, time::{SystemTime, UNIX_EPOCH}};

use super::{
    component_update::{ComponentUpdateSnapshot, ComponentUpdateStatus, ManagedComponentId, check_gallery_release,
        install_gallery_release},
    component_update_workspace::try_component_update_access,
    config::{passive_runtime_tools, read_runtime_component_update_cache, try_merge_passive_component_history},
    passive_dependency_update::UseOutcome,
    tool_install::{DependencyTool, dependency_tool_path_is_managed, resolve_support_path},
    tools::ToolPaths,
};

const WORKER_ARG: &str = "--passive-gallery-check";

fn now() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default().as_secs()
}

fn selected_tools() -> Option<ToolPaths> {
    let tools = passive_runtime_tools()?;
    dependency_tool_path_is_managed(DependencyTool::GalleryDl, &tools.gallery_dl).then_some(tools)
}

fn due() -> bool {
    read_runtime_component_update_cache()
        .and_then(|value| serde_yaml::from_value::<ComponentUpdateSnapshot>(value).ok())
        .unwrap_or_default().gallery_passive_times.remote_due(now(), UseOutcome::Success)
}

pub(crate) fn schedule_after_use(path: &Path) {
    let managed = resolve_support_path(DependencyTool::GalleryDl.default_portable_path());
    if !super::yt_dlp_use_access::matches_target(path, &managed) || selected_tools().is_none() || !due() {
        return;
    }
    let Ok(claim) = try_component_update_access() else { return; };
    drop(claim);
    let Ok(executable) = std::env::current_exe() else { return; };
    let mut command = Command::new(executable);
    super::configure_background_command(&mut command);
    command.arg(WORKER_ARG).stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::null());
    if let Err(error) = command.spawn() {
        eprintln!("[passive-gallery-dl] Could not launch background check: {error}");
    }
}

fn edit_history(edit: impl FnOnce(&mut ComponentUpdateSnapshot) -> Option<()>) -> bool {
    try_merge_passive_component_history(|current| {
        let mut history = current.map_or_else(|| Some(ComponentUpdateSnapshot::default()),
            |value| serde_yaml::from_value(value.clone()).ok())?;
        edit(&mut history)?;
        serde_yaml::to_value(history).ok()
    })
}

fn check() -> Option<()> {
    let tools = selected_tools()?;
    let _claim = try_component_update_access().ok()?;
    let at = now();
    if !edit_history(|history| {
        if !history.gallery_passive_times.remote_due(at, UseOutcome::Success) { return None; }
        history.gallery_passive_times.record_attempt(at);
        Some(())
    }) { return None; }
    let result = check_gallery_release(&tools);
    if selected_tools().is_none() { return None; }
    let (mut entry, candidate) = match result {
        Ok(result) => result,
        Err(error) => {
            edit_history(|history| {
                history.gallery_passive_times.record_failure(now(), error.retry_not_before_unix);
                Some(())
            });
            super::operation_diagnostics::record("dependency.gallery.passive_check", serde_json::json!({"status": "failed"}));
            return None;
        }
    };
    let recorded = edit_history(|history| {
        history.gallery_passive_times.record_success(now());
        *history.ensure_entry_mut(ManagedComponentId::GalleryDl) = entry.clone();
        Some(())
    });
    super::operation_diagnostics::record("dependency.gallery.passive_check", serde_json::json!({"status": "checked"}));
    let Some(candidate) = candidate.filter(|_| recorded) else { return Some(()); };
    let status = if let Ok(version) = install_gallery_release(candidate, &tools, || selected_tools().is_some()) {
        entry.status = ComponentUpdateStatus::Installed;
        entry.local_version = Some(version);
        entry.message = "installed".to_owned();
        edit_history(|history| {
            *history.ensure_entry_mut(ManagedComponentId::GalleryDl) = entry;
            Some(())
        });
        "installed"
    } else {
        "deferred"
    };
    super::operation_diagnostics::record("dependency.gallery.passive_install", serde_json::json!({"status": status}));
    Some(())
}

pub(super) fn run_worker_if_requested() -> bool {
    let mut args = std::env::args_os().skip(1);
    if args.next().as_deref() != Some(std::ffi::OsStr::new(WORKER_ARG)) { return false; }
    if args.next().is_some() || super::runtime_paths::set_application_current_dir().is_err() { return true; }
    let Ok(_instance) = super::register_app_instance() else { return true; };
    super::install_process_cleanup_panic_hook();
    let _ = check();
    true
}
