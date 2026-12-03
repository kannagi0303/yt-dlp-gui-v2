use std::path::PathBuf;
use std::sync::mpsc::Sender;
use std::thread;

use crate::infrastructure::{
    ComponentUpdateAction, ComponentUpdateEvent, run_component_update_action,
};

pub fn run_component_update_worker(
    action: ComponentUpdateAction,
    proxy_url: Option<String>,
    cache_root: PathBuf,
    tx: Sender<ComponentUpdateEvent>,
) -> thread::JoinHandle<()> {
    thread::spawn(move || {
        run_component_update_action(action, proxy_url, &cache_root, |event| {
            let _ = tx.send(event);
        });
    })
}
