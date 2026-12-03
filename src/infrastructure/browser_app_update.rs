//! Explicit application update actions shared by both Native Messaging builds.
use serde_json::{Value, json};

use super::component_update::{
    APP_UPDATE_READY, ComponentUpdateAction, ComponentUpdateEntry, ComponentUpdateEvent, ComponentUpdateStatus,
    ManagedComponentId, app_self_update_disabled, cleanup_applied_update,
    component_update_startup_snapshot, reconcile_pending_app_update, run_component_update_action,
};
use super::AppConfig;

fn status_from(entry: Option<&ComponentUpdateEntry>) -> Value {
    let Some(entry) = entry else {
        return json!({ "enabled": !app_self_update_disabled(), "status": ComponentUpdateStatus::Unknown });
    };
    json!({
        "enabled": !app_self_update_disabled(),
        "status": entry.status,
        "latestVersion": entry.latest_version,
        "progress": entry.progress,
        "message": (matches!(entry.status, ComponentUpdateStatus::Failed | ComponentUpdateStatus::Skipped)
            || (entry.status == ComponentUpdateStatus::PendingRestart && entry.message != APP_UPDATE_READY))
            .then_some(&entry.message),
    })
}

pub(super) fn status() -> Value {
    if let Err(error) = reconcile_pending_app_update() {
        eprintln!("[self-update] {error}");
        return json!({ "enabled": !app_self_update_disabled(), "status": ComponentUpdateStatus::Failed, "message": error });
    }
    cleanup_applied_update();
    status_from(component_update_startup_snapshot().entry(ManagedComponentId::App))
}

pub(super) fn run(checking: bool, mut progress: impl FnMut(Value)) -> Result<Value, String> {
    let (_, tools) = AppConfig::load_runtime_with_cache()?;
    let action = if checking {
        ComponentUpdateAction::CheckMany(vec![ManagedComponentId::App])
    } else {
        ComponentUpdateAction::UpdateOne(ManagedComponentId::App)
    };
    let mut started = false;
    let mut finished = None;
    run_component_update_action(action, tools.effective_proxy_url().map(str::to_owned), &tools.effective_cache_root(), |event| {
        match event {
            ComponentUpdateEvent::Snapshot(snapshot) => {
                started = true;
                progress(status_from(snapshot.entry(ManagedComponentId::App)));
            }
            ComponentUpdateEvent::Finished(snapshot) => finished = Some(snapshot),
        }
    });
    let finished = finished.ok_or("Application updater did not finish")?;
    if !started {
        return Err(finished.message);
    }
    Ok(status_from(finished.entry(ManagedComponentId::App)))
}
