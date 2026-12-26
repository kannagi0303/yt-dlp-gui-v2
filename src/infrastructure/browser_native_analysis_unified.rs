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
use crate::infrastructure::extractor_index::MatchedTools;
use crate::infrastructure::standard_add::{source_action, tool_plan, SourceAction};
use crate::infrastructure::gallery_dl::GalleryDlBackend;
use crate::infrastructure::operation_diagnostics;
#[path = "browser_analysis_frames.rs"]
mod frames;
use frames::{AnalysisEvent, AnalysisFrameWriter};

fn tool_result(status: &str, info: Value) -> Value {
    json!({ "status": status, "info": info, "items": [] })
}

// Only explicit, single-source extractor answers count as absence. This is
// called before recovery and before any item is emitted. Warnings can precede
// the terminal error; do not accept an additional error or ambiguous output.
pub(super) fn explicit_yt_no_media(message: &str) -> bool {
    let Some(detail) = message.trim().strip_prefix("yt-dlp source probe failed: ")
        .or_else(|| message.trim().strip_prefix("yt-dlp analysis failed: ")) else { return false; };
    let mut found = false;
    for line in detail.lines().map(str::trim).filter(|line| !line.is_empty()) {
        if let Some(warning) = line.strip_prefix("WARNING:") {
            let lower = warning.to_ascii_lowercase();
            if ["cookie", "sign in", "sign-in", "log in", "login", "authentication", "http error",
                "http status", "403 forbidden", "429 too many requests", "rate limit", "unable to", "failed", "timeout", "timed out",
                "network", "proxy", "certificate", "private", "unavailable", "forbidden", "restricted",
                "access denied", "captcha", "password", "permission", "not a bot"]
                .iter().any(|marker| lower.contains(*marker)) { return false; }
            continue;
        }
        let Some(detail) = line.strip_prefix("ERROR: [twitter] ") else { return false; };
        let Some((id, reason)) = detail.split_once(": ") else { return false; };
        if found || id.is_empty() || !id.bytes().all(|b| b.is_ascii_digit())
            || !matches!(reason, "No video could be found in this tweet" | "No video could be found in this tweet.") {
            return false;
        }
        found = true;
    }
    found
}

// A post can delegate to an unsupported external link. This says nothing
// about the other analyzer. Keep ambiguous/multi-error diagnostics visible.
fn unsupported_source(backend: &str, message: &str) -> bool {
    let message = message.trim();
    let target = match backend {
        "y" => message.strip_prefix("yt-dlp source probe failed: ERROR: Unsupported URL: ")
            .or_else(|| message.strip_prefix("yt-dlp analysis failed: ERROR: Unsupported URL: ")),
        "g" => message.strip_prefix("gallery-dl metadata failed: [gallery-dl][error] Unsupported URL '")
            .and_then(|s| s.strip_suffix('\'')),
        _ => None,
    };
    target.is_some_and(|s| !s.chars().any(char::is_whitespace)
        && reqwest::Url::parse(s).is_ok_and(|url| matches!(url.scheme(), "http" | "https") && url.has_host()))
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
    if y == "notFound" || g == "notFound" { return "notFound"; }
    if y == "unavailable" || g == "unavailable" { return "unavailable"; }
    if y == "unsupported" || g == "unsupported" { return "unsupported"; }
    "notFound"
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

pub(in crate::infrastructure) fn stream_unified_analysis(
    request: &Value,
    writer: &mut impl Write,
    cancelled: &Arc<AtomicBool>,
    owner: &NativeUseOwner,
) -> Result<Value, String> {
    let url = validated_url(request.get("url").unwrap_or(&Value::Null))?;
    // User intent only restricts V2's authoritative routing decision.
    let allowed = allowed_tools(request)?;
    let (config, tool_paths) = AppConfig::load_runtime_with_cache()?;
    let yt_available = tool_paths.validate_yt_dlp_available().is_ok();
    let gallery_available = GalleryDlBackend::from_tool_paths(&tool_paths).is_available();
    let standard = request["standardAdd"] == true;
    let explicit = request["toolsChosen"] == true || request["retryBackend"].is_string();
    let scope = request["scopeChoice"].as_str().unwrap_or("auto");
    if standard && !matches!(scope, "auto" | "current" | "playlist") {
        return Err("Invalid standard analysis scope.".into());
    }
    if request["resolvePlaylistItem"] == true
        && (!standard || scope != "current" || !allowed.yt_dlp || allowed.gallery_dl)
    {
        return Err("Playlist item resolution requires a single yt-dlp source.".into());
    }
    let source = source_action(&config, url);
    let mut prompt = None;
    let (mut matched, broken_yt) = if standard {
        let plan = tool_plan(url, config.force_analysis, explicit, yt_available, gallery_available)?;
        if scope == "auto" && plan.matched.yt_dlp && allowed.yt_dlp && yt_available {
            // Ask before extraction. Choosing the playlist must never pay for
            // a full format probe of the seed video.
            prompt = match source {
                SourceAction::ConfirmPlaylist(_) => Some(json!({"kind": "risk"})),
                SourceAction::VideoAndPlaylist => Some(json!({
                    "kind": "videoOrPlaylist",
                    "risk": config.youtube_high_risk_playlist_prompt
                        && crate::infrastructure::tools::classify_youtube_playlist(url).is_some()
                })),
                _ => None,
            };
        }
        // The popup has separate video and album views. Run all eligible
        // matches after availability checks; only the desktop queue asks.
        (plan.matched, plan.skip_broken_yt)
    } else if config.force_analysis {
        (MatchedTools { yt_dlp: true, gallery_dl: true }, false)
    } else {
        matching_tools(request, url)?
    };
    matched.yt_dlp &= allowed.yt_dlp;
    matched.gallery_dl &= allowed.gallery_dl;
    let skip_broken_yt = broken_yt && matched.yt_dlp && matched.gallery_dl
        && gallery_available;
    if skip_broken_yt {
        matched.yt_dlp = false;
    }
    operation_diagnostics::record(
        "route.plan",
        json!({"ytSelected": matched.yt_dlp, "gallerySelected": matched.gallery_dl, "skipBrokenYt": skip_broken_yt, "forceAnalysis": config.force_analysis}),
    );
    let mut result = json!({
        "request": { "url": url, "status": "analyzing", "forceAnalysis": config.force_analysis, "toolAvailability": { "ytDlpAvailable": yt_available, "galleryDlAvailable": gallery_available } },
        "yt-dlp": tool_result(if !allowed.yt_dlp || skip_broken_yt { "disabled" } else if matched.yt_dlp { "pending" } else { "notMatched" },
            if skip_broken_yt { json!({ "reason": "upstreamNotWorking", "working": false }) } else { json!({}) }),
        "gallery-dl": tool_result(if !allowed.gallery_dl { "disabled" } else if matched.gallery_dl { "pending" } else { "notMatched" }, json!({})),
    });
    for (selected, available, tool) in [
        (&mut matched.yt_dlp, yt_available, "yt-dlp"),
        (&mut matched.gallery_dl, gallery_available, "gallery-dl"),
    ] {
        if *selected && !available {
            *selected = false;
            result[tool] = tool_result("unavailable", json!({
                "reason": "dependencyMissing",
                "message": format!("{tool} is unavailable. Install it or select its path in the extension settings under About."),
            }));
        }
    }
    if standard {
        result["request"]["standardAdd"] = json!(true);
        result["request"]["scopeChoice"] = json!(scope);
        if scope == "playlist" {
            result["request"]["playlistStart"] = json!(request["playlistStart"].as_u64().unwrap_or(1));
        }
        result["request"]["toolsChosen"] = json!(explicit);
        if prompt.is_some() {
            for tool in ["yt-dlp", "gallery-dl"] {
                result[tool] = tool_result("disabled", json!({}));
            }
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

    // The Host exits normally while the UI asks for input. A confirmation
    // starts a new explicit operation, with no waiting native process.
    if let Some(prompt) = prompt {
        result["request"]["status"] = json!("awaitingChoice");
        result["request"]["prompt"] = prompt;
        return Ok(json!({"event":"result", "result":result}));
    }
    let playlist = scope == "playlist";
    let keep_source = scope == "auto" && matches!(source, SourceAction::Probe);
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
            if standard {
                per_tool["playlistScope"] = json!(if playlist { "playlist" } else { "current" });
                per_tool["standardIgnorePlaylistMode"] = json!(keep_source);
            }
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
                Err(message) if unsupported_source(backend, &message) => {
                    result[tool_name] = tool_result("unsupported",
                        json!({ "message": message, "reason": "unsupportedUrl" }));
                }
                Err(message) => {
                    result[tool_name] = tool_result("failed",
                        json!({ "message": message, "reason": "analysisFailed" }));
                }
            }
            operation_diagnostics::record("analysis.backend.outcome", json!({
                "backend": backend, "status": result[tool_name]["status"],
                "reason": result[tool_name]["info"]["reason"],
            }));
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
    if standard && status != "stopped" && !playlist && y == "collection" {
        result["request"]["prompt"] = json!({"kind":"playlist"});
    }
    result["request"]["status"] = json!(status);
    // 'items' in each tool were already delivered as incremental item frames;
    // the background appends them into the corresponding group of this document.
    Ok(json!({ "event": "result", "result": result }))
}
