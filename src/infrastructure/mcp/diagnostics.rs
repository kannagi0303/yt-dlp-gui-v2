//! Local-only diagnostics. Journal rows are untrusted. Only project known labels,
//! typed counters and stable trace IDs, never command lines or child messages.
use crate::infrastructure::{
    self as infra,
    component_update::{ComponentUpdateSnapshot, ManagedComponentId as Id},
    operation_diagnostics as journal,
};
use serde_json::{Value, json};
use std::{
    collections::{BTreeMap, BTreeSet},
    time::{SystemTime, UNIX_EPOCH},
};

fn environment() -> Result<Value, String> {
    let (config, paths) =
        infra::AppConfig::load_runtime().map_err(|_| "Cannot read v2 settings")?;
    let history = infra::config::read_runtime_component_update_cache()
        .and_then(|v| serde_yaml::from_value::<ComponentUpdateSnapshot>(v).ok());
    let mut tools = json!({});
    for (name, id, path) in [
        ("yt-dlp", Id::YtDlp, &paths.yt_dlp),
        ("gallery-dl", Id::GalleryDl, &paths.gallery_dl),
        ("ffmpeg", Id::Ffmpeg, &paths.ffmpeg),
        ("deno", Id::Deno, &paths.deno),
        ("aria2c", Id::Aria2c, &paths.aria2c),
    ] {
        let version = history
            .as_ref()
            .and_then(|h| h.entry(id))
            .and_then(|e| e.local_version.as_deref())
            .filter(|s| {
                s.len() <= 64
                    && s.bytes().any(|b| b.is_ascii_digit())
                    && s.bytes()
                        .all(|b| b.is_ascii_alphanumeric() || b".-+_".contains(&b))
            });
        tools[name] = json!({"present":infra::tools::resolve_tool_path(path).is_file(),"cachedVersion":version});
    }
    Ok(
        json!({"build":env!("YT_DLP_GUI_BUILD_DATE"),"edition":if cfg!(feature="desktop"){"GUI"}else{"Host"},
        "os":std::env::consts::OS,"arch":std::env::consts::ARCH,"tools":tools,
        "settings":{"proxyEnabled":paths.proxy_enabled,"useBrowserCookies":config.use_browser_cookies,
        "forceAnalysis":config.force_analysis,"useAria2":config.use_aria2,"conversionEnabled":config.post_download_conversion_enabled}}),
    )
}

fn label(s: &Value) -> Option<&str> {
    let value = s.as_str()?;
    matches!(
        value,
        "operation.start"
            | "operation.finish"
            | "route.plan"
            | "desktop.route"
            | "desktop.download"
            | "desktop.gallery.download"
            | "dependency.gallery.release_metadata"
            | "host.request"
            | "host.request.finish"
            | "analysis.backend.outcome"
            | "analysis.no-media"
            | "gallery.metadata.resolved"
            | "gallery.metadata.stream"
            | "gallery.post.window"
            | "gallery.post.ready"
            | "download.failed"
            | "download.section.failed"
            | "cookies.save.failed"
            | "cookies.resolved"
            | "cookies.saved"
            | "cookies.workflow-source"
            | "cookies.save.skipped"
            | "dependency.gallery.passive_install"
            | "dependency.gallery.passive_check"
            | "tool.exit"
            | "tool.process"
            | "tool.command"
            | "host.analyzer"
            | "host.gallery.download"
            | "gallery.xmp"
            | "media.download"
            | "media.analyze"
            | "yt-dlp analyze"
            | "yt-dlp source probe"
            | "yt-dlp download"
            | "yt-dlp browser download"
            | "gallery-dl analyze"
            | "gallery-dl browser metadata stream"
            | "gallery-dl browser post download"
            | "ffmpeg encoder probe"
            | "ffmpeg post-process"
            | "ffprobe media probe"
            | "tool version probe"
            | "yt-dlp lyrics cache"
            | "yt-dlp music stream cache"
            | "y"
            | "g"
            | "failed"
            | "success"
            | "completed"
            | "cancelled"
            | "stopped"
            | "found"
            | "notFound"
            | "unavailable"
            | "released"
            | "io-error"
            | "aborted-or-error"
            | "use-access-error"
            | "checked"
            | "installed"
            | "saved"
            | "written"
            | "selected"
            | "awaiting-choice"
    )
    .then_some(value)
}

fn valid_id(id: &str) -> bool {
    !id.is_empty() && id.len() <= 80 && id.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-')
}

#[derive(Default)]
struct Trace {
    last: u64,
    stage: String,
    outcome: Option<&'static str>,
    terminal: Option<&'static str>,
    issues: BTreeSet<&'static str>,
    steps: Vec<Value>,
    total: usize,
}

fn reason(v: &Value) -> Option<&'static str> {
    for (flag, kind) in [
        ("http403", "http_403"),
        ("http429", "http_429"),
        ("javascriptChallenge", "javascript_challenge"),
        ("projectionFailed", "projection_failed"),
        ("parseFailed", "parse_failed"),
        ("extractorError", "extractor_error"),
    ] {
        if v[flag] == true {
            return Some(kind);
        }
    }
    v["reason"].as_str().and_then(journal::known_reason)
}

impl Trace {
    fn outcome(&self) -> &'static str {
        self.terminal.or(self.outcome).unwrap_or("unknown")
    }
    fn push(&mut self, row: &Value, ts: u64, event: &str, page: Option<usize>) {
        let f = &row["fields"];
        let ctx = &f["context"];
        let result = &f["result"];
        let op = label(&f["operation"]);
        let stage = label(&ctx["toolStage"])
            .or_else(|| label(&f["toolStage"]))
            .or(op)
            .unwrap_or(event);
        if self.stage.is_empty() || matches!(stage, "media.download" | "media.analyze") {
            self.stage = stage.to_owned()
        }
        self.last = self.last.max(ts);
        let status = label(&f["status"]);
        let code = result["exitCode"]
            .as_i64()
            .or_else(|| f["exitCode"].as_i64());
        let failed = matches!(
            status,
            Some("failed" | "io-error" | "use-access-error" | "unavailable")
        ) || f["success"] == false
            || matches!(
                event,
                "download.failed" | "download.section.failed" | "cookies.save.failed"
            );
        let outcome = if failed {
            Some("failed")
        } else if matches!(status, Some("cancelled" | "stopped")) {
            Some("cancelled")
        } else if matches!(status, Some("success" | "completed" | "found")) || f["success"] == true
        {
            Some("completed")
        } else {
            None
        };
        let cause = reason(result).or_else(|| reason(f));
        if failed || status == Some("aborted-or-error") {
            if let Some(kind) = cause {
                self.issues.remove("unknown");
                self.issues.insert(kind);
            } else if self.issues.is_empty() {
                self.issues.insert("unknown");
            }
        }
        if let Some(value) = outcome {
            if matches!(
                op,
                Some(
                    "media.download"
                        | "media.analyze"
                        | "desktop.download"
                        | "desktop.gallery.download"
                )
            ) || event == "host.request.finish"
            {
                self.terminal = Some(value)
            } else if self.outcome != Some("failed") || failed {
                self.outcome = Some(value)
            }
        }
        self.total += 1;
        if page.is_some_and(|skip| self.total > skip && self.steps.len() < 50) {
            let mut step = json!({"timestampMs":ts,"event":event,"stage":stage,"status":status,"reason":cause,"exitCode":code,
                "backend":label(&f["backend"]).or_else(||label(&ctx["backend"])),"success":f["success"].as_bool()});
            for k in ["elapsedMs", "mediaCount", "postCount", "itemCount"] {
                if let Some(n) = f[k].as_u64().or_else(|| result[k].as_u64()) {
                    step[k] = json!(n)
                }
            }
            for k in [
                "ytSelected",
                "gallerySelected",
                "skipBrokenYt",
                "forceAnalysis",
            ] {
                if let Some(flag) = f[k].as_bool() {
                    step[k] = json!(flag);
                }
            }
            if let Some(id) = f["spanId"].as_str().filter(|s| valid_id(s)) {
                step["spanId"] = json!(id)
            }
            step.as_object_mut().unwrap().retain(|_, v| !v.is_null());
            self.steps.push(step)
        }
    }
}

pub(super) fn query(kind: &str, a: &Value) -> Result<Value, String> {
    if kind == "diagnostics.environment" {
        return environment();
    }
    let target = a["trace_id"].as_str();
    if target.is_some_and(|s| !valid_id(s)) {
        return Err("Invalid trace_id".into());
    }
    let offset = a["offset"].as_u64().unwrap_or(0) as usize;
    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64;
    let since = a["hours"]
        .as_u64()
        .map_or(0, |h| now.saturating_sub(h * 3600000));
    let mut traces = BTreeMap::<String, Trace>::new();
    let mut skipped = 0;
    for bytes in journal::snapshots().map_err(|_| "Local operation journal unavailable")? {
        for line in bytes.split(|b| *b == b'\n').filter(|l| !l.is_empty()) {
            if line.len() > 65536 {
                skipped += 1;
                continue;
            }
            let Ok(row) = serde_json::from_slice::<Value>(line) else {
                skipped += 1;
                continue;
            };
            let (Some(id), Some(ts), Some(event)) = (
                row["traceId"].as_str().filter(|s| valid_id(s)),
                row["timestampMs"].as_u64(),
                label(&row["event"]),
            ) else {
                skipped += 1;
                continue;
            };
            if ts < since || target.is_some_and(|t| t != id) {
                continue;
            }
            traces
                .entry(id.to_owned())
                .or_default()
                .push(&row, ts, event, target.map(|_| offset));
        }
    }
    let mut output = json!({"skippedRows":skipped,"traceCount":traces.len(),"scope":"Retained journal only. Outcome reflects recorded steps unless terminalRecorded. Issues can include recovered attempts. Unknown means insufficient evidence."});
    if let Some(id) = target {
        let t = traces.get(id).ok_or("Trace not found in retained logs")?;
        output["trace_id"] = json!(id);
        output["steps"] = json!(t.steps);
        output["outcome"] = json!(t.outcome());
        output["terminalRecorded"] = json!(t.terminal.is_some());
        output["issues"] = json!(t.issues);
        if offset + t.steps.len() < t.total {
            output["nextOffset"] = json!(offset + t.steps.len())
        }
    } else if kind == "diagnostics.summary" {
        let mut outcomes = BTreeMap::new();
        let mut issues = BTreeMap::new();
        for t in traces.values() {
            *outcomes.entry(t.outcome()).or_insert(0) += 1;
            for cause in &t.issues {
                *issues.entry(cause).or_insert(0) += 1
            }
        }
        output["outcomes"] = json!(outcomes);
        output["tracesByIssue"] = json!(issues);
    } else {
        let mut rows: Vec<_> = traces
            .iter()
            .filter(|(_, t)| match a["outcome"].as_str() {
                None | Some("all") => true,
                Some("issues") => !t.issues.is_empty(),
                Some(v) => v == t.outcome(),
            })
            .collect();
        rows.sort_by_key(|(_, t)| std::cmp::Reverse(t.last));
        output["recent"]=Value::Array(rows.into_iter().take(a["limit"].as_u64().unwrap_or(10) as usize).map(|(id,t)|
            json!({"trace_id":id,"timestampMs":t.last,"stage":t.stage,"outcome":t.outcome(),"terminalRecorded":t.terminal.is_some(),"issues":t.issues,"stepCount":t.total})).collect());
    }
    Ok(output)
}
