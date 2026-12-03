//! One browser URL-analysis decision owned by V2. The host streams large item
//! records separately, then sends one logical, tool-keyed analysis result.
//! The extension assembles these frames into one cached JSON document; items
//! are intentionally never duplicated in the final frame (Native Messaging
//! limits individual messages to 1 MiB).

use super::{
    AppConfig, Arc, AtomicBool, NativeResponse, NativeUseOwner, Ordering, Value, Write, host_protocol_info, json,
    stream_analysis, validated_url, write_response,
};
use crate::infrastructure::browser_extractor::BrowserRecognition;
use crate::infrastructure::gallery_dl::GalleryDlBackend;
use crate::infrastructure::operation_diagnostics;
#[path = "browser_analysis_frames.rs"]
mod frames;
use frames::{AnalysisEvent, AnalysisFrameWriter};

fn tool_result(status: &str, info: Value) -> Value {
    json!({ "status": status, "info": info, "items": [] })
}

fn overall_status(y: &str, g: &str, cancelled: bool) -> &'static str {
    if cancelled || y == "stopped" || g == "stopped" {
        return "stopped";
    }
    if ["notMatched", "disabled"].contains(&y) && ["notMatched", "disabled"].contains(&g) {
        return "notMatched";
    }
    if y == "found" || g == "found" || y == "collection" {
        return if y == "failed" || g == "failed" {
            "partial"
        } else {
            "completed"
        };
    }
    if y == "failed" || g == "failed" {
        return "failed";
    }
    "notFound"
}

struct MatchedTools {
    yt_dlp: bool,
    gallery_dl: bool,
}

fn matching_tools(request: &Value, url: &str) -> Result<(MatchedTools, bool), String> {
    if let Some(recognition) = BrowserRecognition::read(request, url)? {
        let broken = recognition.yt.as_ref().is_some_and(|yt| !yt.approximate && yt.working == Some(false));
        return Ok((MatchedTools { yt_dlp: recognition.yt.is_some(), gallery_dl: recognition.gallery.is_some() }, broken));
    }
    Err("Update the browser extension to supply extractor recognition.".into())
}

// A new action prevents older hosts from silently ignoring a single-tool choice.
fn allowed_tools(request: &Value) -> Result<MatchedTools, String> {
    if request["action"] != "analyzeSelected"
        && request["action"] != "analyzeSources"
        && request["action"] != "analyzeIndexedSources"
    {
        return Ok(MatchedTools {
            yt_dlp: true,
            gallery_dl: true,
        });
    }
    let tools = request["analysisTools"]
        .as_array()
        .ok_or_else(|| "analysisTools must be a nonempty list of y/g tools.".to_owned())?;
    if tools.is_empty()
        || tools.len() > 2
        || tools
            .iter()
            .any(|tool| !matches!(tool.as_str(), Some("y" | "g")))
    {
        return Err("analysisTools must be a nonempty list of y/g tools.".to_owned());
    }
    Ok(MatchedTools {
        yt_dlp: tools.iter().any(|tool| tool == "y"),
        gallery_dl: tools.iter().any(|tool| tool == "g"),
    })
}

pub(super) fn stream_unified_analysis(
    request: &Value,
    writer: &mut impl Write,
    cancelled: &Arc<AtomicBool>,
    owner: &NativeUseOwner,
) -> Result<Value, String> {
    let url = validated_url(request.get("url").unwrap_or(&Value::Null))?;
    // User intent only restricts V2's authoritative routing decision.
    let allowed = allowed_tools(request)?;
    let (config, tool_paths) = AppConfig::load_runtime_with_cache()?;
    let (mut matched, broken_yt) = if config.force_analysis {
        (MatchedTools { yt_dlp: true, gallery_dl: true }, false)
    } else {
        matching_tools(request, url)?
    };
    matched.yt_dlp &= allowed.yt_dlp;
    matched.gallery_dl &= allowed.gallery_dl;
    let skip_broken_yt = broken_yt && matched.yt_dlp && matched.gallery_dl
        && GalleryDlBackend::from_tool_paths(&tool_paths).is_available();
    if skip_broken_yt {
        matched.yt_dlp = false;
    }
    operation_diagnostics::record(
        "route.plan",
        json!({"ytSelected": matched.yt_dlp, "gallerySelected": matched.gallery_dl, "skipBrokenYt": skip_broken_yt, "forceAnalysis": config.force_analysis}),
    );
    let mut result = json!({
        "request": { "url": url, "status": "analyzing", "forceAnalysis": config.force_analysis },
        "yt-dlp": tool_result(if !allowed.yt_dlp || skip_broken_yt { "disabled" } else if matched.yt_dlp { "pending" } else { "notMatched" },
            if skip_broken_yt { json!({ "reason": "upstreamNotWorking", "working": false }) } else { json!({}) }),
        "gallery-dl": tool_result(if !allowed.gallery_dl { "disabled" } else if matched.gallery_dl { "pending" } else { "notMatched" }, json!({})),
    });
    for (selected, available, tool) in [
        (&mut matched.yt_dlp, tool_paths.validate_yt_dlp_available().is_ok(), "yt-dlp"),
        (&mut matched.gallery_dl, GalleryDlBackend::from_tool_paths(&tool_paths).is_available(), "gallery-dl"),
    ] {
        if *selected && !available {
            *selected = false;
            result[tool] = tool_result("failed", json!({
                "reason": "dependencyMissing",
                "message": format!("{tool} is unavailable. Install it or select its path in the extension settings under About."),
            }));
        }
    }
    write_response(
        &mut *writer,
        &NativeResponse {
            ok: true,
            message: "V2 selected URL analyzers",
            data: Some(json!({
                "event": "plan", "result": result, "protocol": host_protocol_info()
            })),
        },
    )?;

    std::thread::scope(|scope| -> Result<(), String> {
        // Bounded backpressure; complete length-prefixed frames cannot interleave.
        let (sender, receiver) = std::sync::mpsc::sync_channel(8);
        for (selected, backend, tool_name) in [
            (matched.yt_dlp, "y", "yt-dlp"),
            (matched.gallery_dl, "g", "gallery-dl"),
        ] {
            if !selected {
                continue;
            }
            if cancelled.load(Ordering::Acquire) {
                result[tool_name] = tool_result("stopped", json!({}));
                continue;
            }
            let mut per_tool = request.clone();
            per_tool["backend"] = json!(backend);
            let sender = sender.clone();
            let trace = operation_diagnostics::current_trace();
            scope.spawn(move || {
                let _scope = operation_diagnostics::enter(&trace);
                let mut diagnostic = operation_diagnostics::OperationSpan::start("host.analyzer", json!({"backend": backend}));
                let mut output = AnalysisFrameWriter::new(sender.clone());
                // Existing tool analysis owns cookie handling, playlistScope for Y,
                // item limits, compact item schema, and incremental item messages.
                let analysis = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
                    stream_analysis(&per_tool, &mut output, cancelled, owner)
                }))
                .unwrap_or_else(|_| Err(format!("{tool_name} analysis worker failed")));
                diagnostic.finish(if cancelled.load(Ordering::Acquire) || analysis.as_ref().is_ok_and(|v| v["event"] == "stopped") { "cancelled" } else if analysis.is_ok() { "completed" } else { "failed" }, json!({"itemCount": analysis.as_ref().ok().and_then(|v| v["itemCount"].as_u64())}));
                let _ = sender.send(AnalysisEvent::Finished(backend, tool_name, analysis));
            });
        }
        drop(sender);
        for event in &receiver {
            if let AnalysisEvent::Frame(frame) = event {
                if let Err(error) = writer.write_all(&frame).and_then(|_| writer.flush()) {
                    crate::infrastructure::passive_use_events::cancel_native_request(cancelled);
                    drop(receiver);
                    return Err(format!("Could not write analysis frame: {error}"));
                }
                continue;
            }
            let AnalysisEvent::Finished(backend, tool_name, analysis) = event else {
                unreachable!()
            };
            match analysis {
                Ok(info) if info["event"] == "stopped" => {
                    result[tool_name] = tool_result("stopped", json!({}));
                }
                Ok(info) => {
                    let count = info["itemCount"].as_u64().unwrap_or(0);
                    result[tool_name] = tool_result(
                        if info["playlistRequired"] == true {
                            "collection"
                        } else if count > 0 {
                            "found"
                        } else {
                            "notFound"
                        },
                        info,
                    );
                }
                Err(message) => {
                    result[tool_name] = tool_result("failed", json!({ "message": message }));
                }
            }
            if let Err(error) = write_response(
                &mut *writer,
                &NativeResponse {
                    ok: true,
                    message: "Analyzer complete",
                    data: Some(
                        json!({ "event": "backendResult", "backend": backend, "result": result[tool_name] }),
                    ),
                },
            ) {
                crate::infrastructure::passive_use_events::cancel_native_request(cancelled);
                drop(receiver);
                return Err(error);
            }
        }
        Ok(())
    })?;
    let y = result["yt-dlp"]["status"].as_str().unwrap_or("failed");
    let g = result["gallery-dl"]["status"].as_str().unwrap_or("failed");
    let status = overall_status(y, g, cancelled.load(Ordering::Acquire));
    result["request"]["status"] = json!(status);
    // 'items' in each tool were already delivered as incremental item frames;
    // the background appends them into the corresponding group of this document.
    Ok(json!({ "event": "result", "result": result }))
}
