//! Browser dependency operations reuse the desktop's managed update engine.
use std::{collections::HashMap, path::{Path, PathBuf}};

use serde_json::{Value, json};

use super::{
    component_update::{
        ComponentUpdateAction, ComponentUpdateEvent, ComponentUpdateStatus, ManagedComponentId,
        probe_dependency_tool_version, read_component_update_history, run_component_update_action,
    },
    config::{AppConfig, runtime_config_file_path, update_cache},
    tool_install::{DependencyTool, dependency_tool_is_available, dependency_tool_path_is_managed},
    tools::{ToolPaths, resolve_tool_path},
};

const TOOLS: [DependencyTool; 5] = [
    DependencyTool::YtDlp,
    DependencyTool::GalleryDl,
    DependencyTool::Ffmpeg,
    DependencyTool::Deno,
    DependencyTool::Aria2c,
];

fn selected_tool(request: &Value) -> Result<DependencyTool, String> {
    TOOLS
        .into_iter()
        .find(|tool| Some(tool.install_dir_name()) == request["tool"].as_str())
        .ok_or_else(|| "Unknown dependency tool.".into())
}

fn path_for(tools: &ToolPaths, tool: DependencyTool) -> &str {
    match tool {
        DependencyTool::YtDlp => &tools.yt_dlp,
        DependencyTool::GalleryDl => &tools.gallery_dl,
        DependencyTool::Ffmpeg => &tools.ffmpeg,
        DependencyTool::Deno => &tools.deno,
        DependencyTool::Aria2c => &tools.aria2c,
    }
}

fn managed_ffmpeg_needs_recovery(tool: DependencyTool, managed: bool) -> bool {
    managed && tool == DependencyTool::Ffmpeg
        && !matches!(super::tool_update_recovery::has_pending_ffmpeg(), Ok(false))
}

pub(super) fn rows(tools: &ToolPaths) -> Value {
    let history = read_component_update_history();
    json!(TOOLS.map(|tool| {
        let path = path_for(tools, tool);
        let id = ManagedComponentId::for_dependency_tool(tool);
        let managed = dependency_tool_path_is_managed(tool, path);
        let recovery_pending = managed_ffmpeg_needs_recovery(tool, managed);
        let available = !recovery_pending && dependency_tool_is_available(tool, path);
        // About history is informational. Availability is independent of the
        // last remote check, and an old record has no remote provenance.
        // Do not run version subprocesses on every shared-settings notification.
        let entry = (available && managed).then(|| history.entry(id)).flatten();
        let remote_known = entry.is_some_and(|entry| entry.remote_metadata_known);
        let update_available = remote_known && entry.is_some_and(|entry| entry.has_update());
        let check_status = match entry.map(|entry| entry.status) {
            Some(ComponentUpdateStatus::Failed) => "failed",
            Some(ComponentUpdateStatus::UpdateAvailable) if remote_known => "updateAvailable",
            Some(ComponentUpdateStatus::UpToDate) if remote_known => "upToDate",
            Some(ComponentUpdateStatus::Installed) => "installed",
            _ => "unknown",
        };
        let display_path = (available || !managed).then(|| {
            let resolved = resolve_tool_path(path);
            resolved.components().collect::<PathBuf>().display().to_string()
        });
        json!({
            "id": tool.install_dir_name(), "name": tool.label(), "required": !id.is_optional(),
            "path": display_path,
            "available": available, "updateAvailable": update_available,
            "managed": managed, "checkStatus": check_status,
            "localVersion": entry.and_then(|entry| entry.local_version.as_deref()),
            "latestVersion": entry.filter(|entry| entry.remote_metadata_known)
                .and_then(|entry| entry.latest_version.as_deref()),
        })
    }))
}

fn refreshed_rows() -> Result<Value, String> {
    let (_, tools) = AppConfig::load_runtime()?;
    Ok(json!({ "dependencies": rows(&tools) }))
}

fn commit_selection(tool: DependencyTool, previous: &str, path: String) -> Result<(), String> {
    let guard = update_cache::lock_config_file(&runtime_config_file_path())?;
    let mut latest = update_cache::read_config_locked(&guard)?.unwrap_or_default();
    if latest.selected_dependency_path(tool) != previous {
        return Err("The tool path changed while the operation was running. Reopen the options and try again.".into());
    }
    latest.set_dependency_path(tool, path);
    update_cache::write_config_to_path_locked(&guard, &latest)
}

pub(super) fn select_path(request: &Value) -> Result<Value, String> {
    let tool = selected_tool(request)?;
    let (config, tools) = AppConfig::load_runtime()?;
    let current = resolve_tool_path(path_for(&tools, tool));
    let dialog = rfd::FileDialog::new()
        .set_title(format!("Select {}", tool.label()))
        .set_file_name(tool.executable_name())
        .add_filter("Executable", &["exe"]);
    let dialog = if let Some(parent) = current.parent().filter(|path| path.is_dir()) {
        dialog.set_directory(parent)
    } else {
        dialog
    };
    let Some(path) = dialog.pick_file() else {
        return refreshed_rows();
    };
    let filename_matches = path
        .file_name()
        .is_some_and(|name| name.eq_ignore_ascii_case(tool.executable_name()));
    let path = path
        .to_str()
        .ok_or("The selected path cannot be saved as text.")?;
    if !filename_matches || !dependency_tool_is_available(tool, path) {
        return Err(match tool {
            DependencyTool::Ffmpeg => {
                "Choose ffmpeg.exe in a folder that also contains ffprobe.exe.".into()
            }
            _ => format!("Choose an existing {}.", tool.executable_name()),
        });
    }
    let (_, tools) = AppConfig::load_runtime_with_cache()?;
    if probe_dependency_tool_version(tool, path, &tools.effective_cache_root()).is_none() {
        return Err(format!("Could not read the version of {}.", tool.label()));
    }
    commit_selection(tool, config.selected_dependency_path(tool), path.to_owned())?;
    refreshed_rows()
}

pub(super) fn run(request: &Value, mut progress: impl FnMut(Value)) -> Result<Value, String> {
    let (config, tools) = AppConfig::load_runtime_with_cache()?;
    let checking = request["action"] == "checkDependencyTools";
    let target = if checking {
        None
    } else {
        Some(selected_tool(request)?)
    };
    let ids: Vec<_> = if let Some(tool) = target {
        let path = path_for(&tools, tool);
        let managed = dependency_tool_path_is_managed(tool, path);
        let available = !managed_ffmpeg_needs_recovery(tool, managed)
            && dependency_tool_is_available(tool, path);
        if request["action"] == "installDependencyTool" && available {
            return Err(format!("{} is already available.", tool.label()));
        }
        if request["action"] == "updateDependencyTool"
            && (!available || !managed)
        {
            return Err("Only an installed application-managed dependency can be updated.".into());
        }
        vec![ManagedComponentId::for_dependency_tool(tool)]
    } else {
        TOOLS
            .into_iter()
            .filter(|tool| {
                let path = path_for(&tools, *tool);
                let managed = dependency_tool_path_is_managed(*tool, path);
                managed && (managed_ffmpeg_needs_recovery(*tool, managed)
                    || dependency_tool_is_available(*tool, path))
            })
            .map(ManagedComponentId::for_dependency_tool)
            .collect()
    };
    if ids.is_empty() {
        return refreshed_rows();
    }
    let action = if checking {
        ComponentUpdateAction::CheckMany(ids.clone())
    } else {
        ComponentUpdateAction::UpdateOne(ids[0])
    };
    let mut last_events = HashMap::new();
    let mut finished = None;
    run_component_update_action(
        action,
        tools.effective_proxy_url().map(str::to_owned),
        &tools.effective_cache_root(),
        |event| match event {
            ComponentUpdateEvent::Snapshot(snapshot) => {
                for id in &ids {
                    if let Some(entry) = snapshot.entry(*id) {
                        let current = (entry.status, entry.progress);
                        if last_events.insert(*id, current) != Some(current) {
                            if let Some(tool) = id.as_dependency_tool() {
                                progress(
                                    json!({ "tool": tool.install_dir_name(), "phase": current.0, "percent": current.1 }),
                                );
                            }
                        }
                    }
                }
            }
            ComponentUpdateEvent::Finished(snapshot) => finished = Some(snapshot),
        },
    );
    let finished = finished.ok_or("The dependency updater did not finish.")?;
    if last_events.is_empty() {
        return Err(finished.message);
    }
    let mut errors = serde_json::Map::new();
    for id in ids {
        if let Some(entry) = finished.entry(id).filter(|entry| {
            matches!(
                entry.status,
                ComponentUpdateStatus::Failed | ComponentUpdateStatus::Skipped
            )
        }) {
            if let Some(tool) = id.as_dependency_tool() {
                errors.insert(tool.install_dir_name().into(), json!(entry.message));
            }
        }
    }
    if let Some(tool) = target.filter(|_| request["action"] == "installDependencyTool") {
        let path = tool.default_portable_path();
        if errors.is_empty()
            && Path::new(path_for(&tools, tool)) != Path::new(path)
            && dependency_tool_is_available(tool, path)
        {
            commit_selection(tool, config.selected_dependency_path(tool), path.to_owned())?;
        }
    }
    let mut result = refreshed_rows()?;
    result["errors"] = Value::Object(errors);
    Ok(result)
}
