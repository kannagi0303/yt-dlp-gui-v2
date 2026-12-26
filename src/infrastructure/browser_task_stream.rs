//! Native Messaging runs one task per process. Analyzer threads serialize their
//! own frames before forwarding them to stdout, so all must see the same ID.
//! Legacy callers and non-browser consumers never bind a stream.
use super::NATIVE_WIRE_VERSION;
use serde_json::{Value, json};
use std::sync::OnceLock;

struct Stream {
    id: String,
    method: &'static str,
}

static STREAM: OnceLock<Stream> = OnceLock::new();

fn request_id(request: &Value) -> Option<&str> {
    request["requestId"].as_str().filter(|id| {
        id.len() == 36 && id.bytes().enumerate().all(|(index, byte)| {
            if matches!(index, 8 | 13 | 18 | 23) {
                byte == b'-'
            } else {
                byte.is_ascii_hexdigit()
            }
        })
    })
}

fn valid_header(request: &Value, method: &str) -> bool {
    request["type"] == "request"
        && request["version"] == NATIVE_WIRE_VERSION
        && request["method"] == method
}

pub(super) fn bind(action: Option<&str>, request: &Value) -> Result<(), String> {
    let method = match action {
        Some("analyze" | "analyzeSelected" | "analyzeSources" | "analyzeIndexedSources") => "analysis.create",
        Some("download") => "download.create",
        Some("exportTrack") => "download.exportTrack",
        _ => return Ok(()),
    };
    if request.get("requestId").is_none() && request.get("method").is_none() {
        return Ok(());
    }
    let id = request_id(request).ok_or("Invalid task request ID.")?;
    // Correlate even errors that occur before the task starts.
    STREAM.set(Stream { id: id.to_owned(), method }).map_err(|_| "Task already bound.")?;
    if !valid_header(request, method) {
        return Err("Invalid task method or protocol version.".into());
    }
    Ok(())
}

pub(super) fn is_cancel(action: &str, request: &Value) -> bool {
    if request["action"] != action {
        return false;
    }
    let Some(stream) = STREAM.get() else { return true };
    let method = if action == "cancelAnalysis" { "analysis.cancel" } else { "download.cancel" };
    valid_header(request, method)
        && request["targetRequestId"] == stream.id.as_str()
        && request_id(request).is_some_and(|id| id != stream.id.as_str())
}

pub(super) fn wrap(envelope: &mut Value, terminal: bool) {
    let Some(stream) = STREAM.get() else { return };
    let result = envelope["data"].take();
    let mut data = json!({
        "version": NATIVE_WIRE_VERSION,
        "requestId": stream.id,
        "type": if terminal { "response" } else { "event" },
    });
    if !terminal {
        data["event"] = json!(result["event"].as_str().unwrap_or("progress"));
    } else if envelope["ok"] == false {
        let code = match stream.method {
            "analysis.create" => "analysis_failed",
            "download.exportTrack" => "export_failed",
            _ => "download_failed",
        };
        data["error"] = json!({ "code": code, "message": envelope["message"] });
    }
    data["result"] = result;
    envelope["data"] = data;
}
