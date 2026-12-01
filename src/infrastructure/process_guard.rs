use std::collections::HashMap;
use std::io;
use std::process::{Child, Command, Output, Stdio};
use std::sync::{Mutex, Once, OnceLock};

use super::startup_diagnostics;

static TRACKED_CHILDREN: OnceLock<Mutex<HashMap<u32, String>>> = OnceLock::new();
static PANIC_HOOK_INSTALLED: Once = Once::new();

fn tracked_children() -> &'static Mutex<HashMap<u32, String>> {
    TRACKED_CHILDREN.get_or_init(|| Mutex::new(HashMap::new()))
}

#[derive(Debug)]
pub struct TrackedChildProcess {
    pid: u32,
    active: bool,
    diagnostic: super::operation_diagnostics::OperationSpan,
}

impl Drop for TrackedChildProcess {
    fn drop(&mut self) {
        if !self.active {
            return;
        }
        if let Ok(mut children) = tracked_children().lock() {
            children.remove(&self.pid);
        }
        self.active = false;
        self.diagnostic
            .finish("released", serde_json::json!({"childPid": self.pid}));
    }
}

pub fn track_child_process(child: &Child, label: impl Into<String>) -> TrackedChildProcess {
    let pid = child.id();
    let label = label.into();
    let diagnostic = super::operation_diagnostics::OperationSpan::start(
        "tool.process",
        serde_json::json!({"toolStage": label, "childPid": pid}),
    );
    if let Ok(mut children) = tracked_children().lock() {
        children.insert(pid, label.into());
    }
    TrackedChildProcess {
        pid,
        active: true,
        diagnostic,
    }
}

/// A known v2-supplied option can prevent an older official yt-dlp from
/// producing any JSON at all. Admit only that exact parser failure, not
/// arbitrary invalid user options. The caller still requires a scoped,
/// reviewed managed analysis and verifies both releases before any replay.
fn matches_reviewed_js_runtime_option_failure(
    command: &Command,
    exit_code: Option<i32>,
    stdout: &[u8],
    stderr: &[u8],
) -> bool {
    if exit_code != Some(2) || !stdout.iter().all(u8::is_ascii_whitespace)
        || !command.get_args().any(|arg| arg == "--js-runtimes")
    {
        return false;
    }
    let Ok(stderr) = std::str::from_utf8(stderr) else { return false; };
    let mut errors = stderr.lines().map(str::trim).filter(|line| {
        line.contains(": error:") || line.starts_with("ERROR:")
    });
    let Some(error) = errors.next() else { return false; };
    if errors.next().is_some() { return false; }
    let detail = error.strip_prefix("yt-dlp.exe: error: no such option:")
        .or_else(|| error.strip_prefix("yt-dlp: error: no such option:"));
    detail.is_some_and(|detail| detail.trim() == "--js-runtimes")
}

pub fn run_tracked_command_output(
    command: &mut Command,
    label: impl Into<String>,
) -> io::Result<Output> {
    run_tracked_command_output_with_admission(command, label, || Ok(()))
}

/// A maintenance-only admission guard is held through actual spawn and
/// registry insertion, not through the subprocess wait. Normal commands
/// use the unit guard and retain the existing behavior.
pub(super) fn run_tracked_command_output_with_admission<T>(
    command: &mut Command,
    label: impl Into<String>,
    before_spawn: impl FnOnce() -> io::Result<T>,
) -> io::Result<Output> {
    let label = label.into();
    let analysis = matches!(label.as_str(), "yt-dlp analyze" | "yt-dlp source probe");
    if analysis { super::passive_use_events::reset_analysis_attempt(); }
    let trace = super::operation_diagnostics::current_trace();
    let _scope = super::operation_diagnostics::enter(&trace);
    let mut diagnostic = super::operation_diagnostics::OperationSpan::start(
        "tool.command",
        serde_json::json!({"toolStage": label, "command": super::operation_diagnostics::command_context(command)}),
    );
    // Acquire the managed executable's shared use lease before both the
    // version observation and spawn. Manual version probes also participate;
    // unrelated tools and external yt-dlp executables do not acquire it.
    let use_access = match super::yt_dlp_use_access::ManagedYtDlpUse::acquire_for_command(command) {
        Ok(access) => access,
        Err(error) => {
            diagnostic.finish(
                "use-access-error",
                serde_json::json!({"errorKind": format!("{:?}", error.kind())}),
            );
            return Err(error);
        }
    };
    // The observation remains provisional; the lease coordinates v2 users,
    // not external mutation or trusted release provenance.
    let mut passive_event = if use_access.is_some() && matches!(label.as_str(),
        "yt-dlp analyze" | "yt-dlp source probe" | "yt-dlp playlist discovery" | "yt-dlp lyrics cache") {
        super::passive_use_events::capture_for_scoped_use(command)
    } else { None };
    let passive_observation = if let Some(event) = passive_event.as_ref() {
        super::passive_dependency_observer::begin_for_event(command, &label, event)
    } else if use_access.is_some() {
        // Keep evidence collection for previously unscoped JSON uses. It
        // still cannot authorize maintenance without an owning use event.
        super::passive_dependency_observer::begin(command, &label)
    } else { None };
    // Failure eligibility requires the same reviewed JSON argv as the
    // producer observation. Arbitrary custom configs can have side effects.
    let collect_failure = analysis && passive_event.is_some() && passive_observation.is_some()
        && super::passive_use_events::collects_analysis_failure();
    let failed_command = if collect_failure {
        super::passive_yt_dlp_maintenance::AnalysisCommand::capture(command, &label)
    } else { None };
    command
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());
    // A recovery scope is single-use: even a different rebuilt command or
    // subsequent publication invalidates replay. Validate under the existing
    // use lease, and coordinate spawn registration with desktop shutdown.
    let replay_admission = super::passive_use_events::admit_replay_spawn(
        command, &label, use_access.is_some(),
    )?;
    let admission = before_spawn()?;
    let child = match command.spawn() {
        Ok(child) => child,
        Err(error) => {
            diagnostic.finish(
                "spawn-error",
                serde_json::json!({"errorKind": format!("{:?}", error.kind())}),
            );
            return Err(error);
        }
    };
    let _guard = track_child_process(&child, label);
    // Authorize result delivery only after a real child was launched.
    if replay_admission.is_some() {
        super::passive_use_events::note_replay_child_spawned();
    }
    drop(replay_admission);
    drop(admission);
    let result = child.wait_with_output();
    match &result {
        Ok(output) => diagnostic.finish(if output.status.success() { "success" } else { "failed" }, serde_json::json!({"exitCode": output.status.code(), "stdoutBytes": output.stdout.len(), "stderrBytes": output.stderr.len()})),
        Err(error) => diagnostic.finish("io-error", serde_json::json!({"errorKind": format!("{:?}", error.kind())})),
    }
    drop(_guard);
    match &result {
        Ok(output) => {
            // Keep the shared lease through producer identity observation, not
            // only the subprocess wait. The next reader may run concurrently.
            if let Some(observation) = passive_observation {
                observation.finish(&output.stdout);
            }
            // Classify only reviewed, empty-output extractor failures or
            // the exact known v2-supplied JS runtime option incompatibility.
            // Bind the failed executable's bytes under the original shared
            // lease, before any cooperative replacement can occur.
            let failure = if collect_failure && (
                (output.status.code() == Some(1)
                    && super::passive_yt_dlp_maintenance::matches_reviewed_extraction_failure(
                        &output.stdout, &output.stderr,
                    ))
                || matches_reviewed_js_runtime_option_failure(
                    command, output.status.code(), &output.stdout, &output.stderr,
                )
            ) {
                failed_command.and_then(|snapshot| {
                    passive_event.take().and_then(|event| event.bind_failed_bytes(snapshot))
                })
            } else { None };
            drop(use_access);
            // Exit alone is not a successful analysis. The owner must accept
            // the result and finish its scope; otherwise discard this event.
            if let Some(event) = failure {
                super::passive_use_events::record_failed_analysis(event);
            } else if output.status.success() {
                super::passive_use_events::record_completed_use(passive_event);
            }
        }
        Err(_) => {
            // A failed wait_with_output is not proof of exit and pipe EOF.
            if let Some(access) = use_access {
                access.retain_after_uncertain_exit();
            }
        }
    }
    result
}

pub fn force_cleanup_tracked_processes() {
    let children = match tracked_children().lock() {
        Ok(mut children) => children.drain().collect::<Vec<_>>(),
        Err(error) => error.into_inner().drain().collect::<Vec<_>>(),
    };

    for (pid, label) in children {
        eprintln!("[process-cleanup] terminate child process tree pid={pid} label={label}");
        terminate_process_tree(pid);
    }
}

pub fn install_process_cleanup_panic_hook() {
    PANIC_HOOK_INSTALLED.call_once(|| {
        let previous_hook = std::panic::take_hook();
        std::panic::set_hook(Box::new(move |panic_info| {
            startup_diagnostics::record_panic_info(panic_info);
            force_cleanup_tracked_processes();
            previous_hook(panic_info);
        }));
    });
}

#[cfg(target_os = "windows")]
pub(crate) fn terminate_process_tree(pid: u32) {
    use std::os::windows::process::CommandExt;

    const CREATE_NO_WINDOW: u32 = 0x0800_0000;

    let _ = Command::new("taskkill")
        .creation_flags(CREATE_NO_WINDOW)
        .args(["/PID", &pid.to_string(), "/T", "/F"])
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .status();
}

#[cfg(not(target_os = "windows"))]
pub(crate) fn terminate_process_tree(pid: u32) {
    let _ = Command::new("kill")
        .args(["-TERM", &pid.to_string()])
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .status();
    let _ = Command::new("kill")
        .args(["-KILL", &pid.to_string()])
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .status();
}

#[cfg(test)]
mod passive_option_failure_tests {
    use super::*;

    #[test]
    fn known_js_runtime_option_error_requires_exact_reviewed_evidence() {
        let mut command = Command::new("yt-dlp.exe");
        command.args(["--ignore-config", "--dump-single-json", "--js-runtimes", "deno:fixture"]);
        let error = b"Usage: yt-dlp.exe [OPTIONS] URL [URL...]\r\n\r\nyt-dlp.exe: error: no such option: --js-runtimes\r\n";
        assert!(matches_reviewed_js_runtime_option_failure(&command, Some(2), b"", error));
        assert!(matches_reviewed_js_runtime_option_failure(&command, Some(2), b" \n", b"yt-dlp: error: no such option:--js-runtimes"));
        assert!(!matches_reviewed_js_runtime_option_failure(&command, Some(1), b"", error));
        assert!(!matches_reviewed_js_runtime_option_failure(&command, None, b"", error));
        assert!(!matches_reviewed_js_runtime_option_failure(&command, Some(2), b"{}", error));
        assert!(!matches_reviewed_js_runtime_option_failure(&command, Some(2), b"", b"yt-dlp.exe: error: no such option: --unknown"));
        assert!(!matches_reviewed_js_runtime_option_failure(&command, Some(2), b"", b"yt-dlp.exe: error: no such option: --js-runtimes-extra"));
        assert!(!matches_reviewed_js_runtime_option_failure(&command, Some(2), b"", b"yt-dlp.exe: error: no such option: --js-runtimes\nERROR: other failure"));
        assert!(!matches_reviewed_js_runtime_option_failure(&command, Some(2), b"", b"\xff"));
        assert!(!matches_reviewed_js_runtime_option_failure(&Command::new("yt-dlp.exe"), Some(2), b"", error));
    }
}
