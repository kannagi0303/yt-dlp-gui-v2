//! Shared settings use a single writer for legacy snapshots and correlated replies.
use serde_json::{Value, json};
use std::{io::Write, sync::mpsc};

use super::{NativeResponse, read_message, shared_settings_with_protocol, write_response};
use crate::infrastructure::{browser_shared_settings as settings, config, yaml_store::YamlChange};

enum Event {
    SnapshotReady,
    Invalidated(String),
    Stopped(String),
    Request(Value),
    Disconnected,
}

pub(super) fn serve(writer: &mut impl Write) -> Result<(), String> {
    let (events, receiver) = mpsc::channel();
    let watch_events = events.clone();
    let _watch = config::watch_runtime_config(move |change| {
        let event = match change {
            YamlChange::Snapshot(_) | YamlChange::Changed { .. } => Event::SnapshotReady,
            YamlChange::Invalidated(error) => Event::Invalidated(error),
            YamlChange::Stopped(error) => Event::Stopped(error),
        };
        let _ = watch_events.send(event);
    })?;
    // Subscribe before reading so a concurrent edit cannot fall between the two.
    let mut previous = settings::read()?;
    snapshot(writer, &previous)?;
    std::thread::spawn(move || {
        let mut input = std::io::stdin().lock();
        while let Ok(raw) = read_message(&mut input) {
            let Ok(request) = serde_json::from_str(&raw) else { break };
            if events.send(Event::Request(request)).is_err() {
                return;
            }
        }
        let _ = events.send(Event::Disconnected);
    });

    for event in receiver {
        match event {
            Event::SnapshotReady => {
                let current = settings::read()?;
                if current != previous {
                    snapshot(writer, &current)?;
                    previous = current;
                }
            }
            Event::Request(request) => reply(writer, &request, &mut previous)?,
            Event::Invalidated(error) => eprintln!("[shared-yaml] {error}"),
            Event::Stopped(error) => return Err(error),
            Event::Disconnected => break,
        }
    }
    Ok(())
}

fn snapshot(writer: &mut impl Write, settings: &Value) -> Result<(), String> {
    write_response(writer, &NativeResponse {
        ok: true,
        message: "Shared settings",
        data: Some(shared_settings_with_protocol(settings.clone())),
    })
}

fn reply(writer: &mut impl Write, request: &Value, previous: &mut Value) -> Result<(), String> {
    let id = request["requestId"].as_str().filter(|id| !id.is_empty() && id.len() <= 128)
        .ok_or("Invalid settings request ID.")?;
    let mut data = json!({ "type": "response", "version": 1, "requestId": id });
    match dispatch(request) {
        Ok(value) => {
            // Background distributes the reply snapshot to all pages. Compare
            // future file changes with that snapshot, even for rapid A → B → A edits.
            *previous = value;
            data["result"] = shared_settings_with_protocol(previous.clone());
            write_response(writer, &NativeResponse { ok: true, message: "Shared settings", data: Some(data) })
        }
        Err((code, message)) => {
            data["error"] = json!({ "code": code, "message": message });
            write_response(writer, &NativeResponse { ok: false, message: &message, data: Some(data) })
        }
    }
}

fn dispatch(request: &Value) -> Result<Value, (&'static str, String)> {
    if request["version"] != 1 {
        return Err(("unsupported_version", "Unsupported settings protocol version.".into()));
    }
    if request["type"] != "request" || !request["params"].is_object() {
        return Err(("invalid_request", "Invalid settings request.".into()));
    }
    match request["method"].as_str() {
        Some("settings.get") => settings::read().map_err(|error| ("settings_read_failed", error)),
        Some("settings.update") => settings::update(&request["params"])
            .map_err(|error| ("settings_update_failed", error)),
        _ => Err(("unsupported_method", "Unsupported settings method.".into())),
    }
}
