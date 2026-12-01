use crate::infrastructure::cache_lock::CacheLock;
use std::collections::HashMap;
use std::io;
use std::process::{Child, Command, ExitStatus, Output, Stdio};
use std::sync::{Mutex, Once, OnceLock};

use super::startup_diagnostics;

#[cfg(windows)]
use std::sync::Arc;
#[cfg(windows)]
use super::windows_tool_job::ToolJob;

#[derive(Debug)]
struct TrackedEntry {
    label: String,
    #[cfg(windows)]
    job: Arc<ToolJob>,
}
static TRACKED_CHILDREN: OnceLock<Mutex<HashMap<u32, TrackedEntry>>> = OnceLock::new();
static PANIC_HOOK_INSTALLED: Once = Once::new();

// A terminated job may still report active members (or a query may fail).
// Retain the actual job together with its leases, not a permanent anonymous
// lock. Recheck at existing admission/maintenance events, never on a timer.
#[cfg(windows)]
static UNCERTAIN_JOBS: Mutex<Vec<(Arc<ToolJob>, Vec<CacheLock>)>> = Mutex::new(Vec::new());

pub(super) fn reap_uncertain_jobs() {
    #[cfg(windows)]
    {
        let mut pending = UNCERTAIN_JOBS.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
        pending.retain(|(job, _leases)| {
            if job.empty() { return false; }
            job.terminate();
            !job.empty()
        });
    }
}

fn tracked_children() -> &'static Mutex<HashMap<u32, TrackedEntry>> {
    TRACKED_CHILDREN.get_or_init(|| Mutex::new(HashMap::new()))
}

#[derive(Debug)]
pub struct TrackedChildProcess {
    pid: u32,
    active: bool,
    diagnostic: super::operation_diagnostics::OperationSpan,
    leases: Vec<CacheLock>,
    #[cfg(windows)]
    job: Arc<ToolJob>,
}

impl TrackedChildProcess {
    // A normal completed tree has zero active processes. On an abnormal
    // return request termination of the whole tree, not just the root PID.
    // If the kernel cannot yet confirm exit, retain dependency leases.
    pub(crate) fn finish(&mut self) -> bool {
        if !self.active {
            #[cfg(windows)]
            return self.job.empty();
            #[cfg(not(windows))]
            return true;
        }
        #[cfg(windows)]
        let complete = if self.job.empty() { true } else {
            self.job.terminate();
            self.job.empty()
        };
        #[cfg(not(windows))]
        let complete = true;
        let mut children = tracked_children().lock().unwrap_or_else(std::sync::PoisonError::into_inner);
        children.remove(&self.pid);
        drop(children);
        #[cfg(windows)]
        if !complete {
            UNCERTAIN_JOBS.lock().unwrap_or_else(std::sync::PoisonError::into_inner)
                .push((self.job.clone(), std::mem::take(&mut self.leases)));
        }
        self.leases.clear();
        self.active = false;
        self.diagnostic.finish(if complete { "released" } else { "tree-exit-unconfirmed" }, serde_json::json!({"childPid": self.pid}));
        complete
    }

    // The yt-dlp provenance reader has a separate lease. Once the owning
    // operation is abandoned, its OS exclusion can follow the same job.
    pub(super) fn retain_until_tree_exit(&self, lease: CacheLock) {
        #[cfg(windows)]
        if !self.job.empty() {
            let mut pending = UNCERTAIN_JOBS.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
            if let Some((_, leases)) = pending.iter_mut().find(|(job, _)| Arc::ptr_eq(job, &self.job)) {
                leases.push(lease);
            } else {
                pending.push((self.job.clone(), vec![lease]));
            }
        }
        #[cfg(not(windows))]
        {
            static UNCERTAIN: Mutex<Vec<CacheLock>> = Mutex::new(Vec::new());
            UNCERTAIN.lock().unwrap_or_else(std::sync::PoisonError::into_inner).push(lease);
        }
    }
}
impl Drop for TrackedChildProcess {
    fn drop(&mut self) { let _ = self.finish(); }
}

pub fn spawn_tracked_child(command: &mut Command, label: impl Into<String>) -> io::Result<(Child, TrackedChildProcess)> {
    let label = label.into();
    let leases = super::tool_use_access::acquire_for_command(command, &label)?;
    spawn_with_leases(command, label, leases)
}

fn spawn_with_leases(command: &mut Command, label: String, leases: Vec<CacheLock>) -> io::Result<(Child, TrackedChildProcess)> {
    #[cfg(windows)]
    let (mut child, job) = ToolJob::spawn(command, label.starts_with("cookie rescue browser "))?;
    #[cfg(windows)]
    let job = Arc::new(job);
    #[cfg(not(windows))]
    let child = command.spawn()?;
    let pid = child.id();
    // Register before any diagnostic I/O. The owned job kills descendants
    // even if registration, pipe handling, or the owner fails unexpectedly.
    tracked_children().lock().unwrap_or_else(std::sync::PoisonError::into_inner)
        .insert(pid, TrackedEntry { label: label.clone(), #[cfg(windows)] job: job.clone() });
    #[cfg(windows)]
    if let Err(error) = job.watch_root(&child).and_then(|()| job.resume(&child)) {
        job.terminate();
        if child.kill().is_ok() { let _ = child.wait(); } else { let _ = child.try_wait(); }
        tracked_children().lock().unwrap_or_else(std::sync::PoisonError::into_inner).remove(&pid);
        return Err(io::Error::new(error.kind(), format!("Could not start protected tool: {error}")));
    }
    let diagnostic = super::operation_diagnostics::OperationSpan::start(
        "tool.process", serde_json::json!({"toolStage": label, "childPid": pid}),
    );
    Ok((child, TrackedChildProcess { pid, active: true, diagnostic, leases, #[cfg(windows)] job }))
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
    // A writer or an interrupted FFmpeg transaction may require disk I/O.
    // Acquire these leases BEFORE the short replay/shutdown admission gate.
    let leases = super::tool_use_access::acquire_for_command(command, &label)?;
    let replay_admission = super::passive_use_events::admit_replay_spawn(
        command, &label, use_access.is_some(),
    )?;
    let admission = before_spawn()?;
    let (child, mut guard) = match spawn_with_leases(command, label.clone(), leases) {
        Ok(spawned) => spawned,
        Err(error) => {
            diagnostic.finish(
                "spawn-error",
                serde_json::json!({"errorKind": format!("{:?}", error.kind())}),
            );
            return Err(error);
        }
    };
    // Authorize result delivery only after a real child was launched.
    if replay_admission.is_some() {
        super::passive_use_events::note_replay_child_spawned();
    }
    drop(replay_admission);
    drop(admission);
    let result = child.wait_with_output();
    #[cfg(windows)]
    if let Ok(output) = &result { guard.job.root_exited(output.status.success()); }
    let tree_complete = guard.finish();
    #[cfg(windows)]
    let tree_clean = !guard.job.unexpected_children();
    #[cfg(not(windows))]
    let tree_clean = true;
    let result = if tree_complete && tree_clean { result } else { Err(io::Error::other("Could not confirm clean tool process tree exit")) };
    match &result {
        Ok(output) => diagnostic.finish(if output.status.success() { "success" } else { "failed" }, serde_json::json!({"exitCode": output.status.code(), "stdoutBytes": output.stdout.len(), "stderrBytes": output.stderr.len()})),
        Err(error) => diagnostic.finish("io-error", serde_json::json!({"errorKind": format!("{:?}", error.kind())})),
    }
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
                guard.retain_until_tree_exit(access.into_lock());
            }
        }
    }
    result
}

/// A tool parent must not report successful completion while descendants
/// are still using its output or holding inherited pipe ends. Stop the
/// remainder before callers join their readers or publish artifacts.
fn checked_root_status(pid: u32, status: ExitStatus) -> io::Result<ExitStatus> {
    #[cfg(windows)]
    {
        let job = tracked_children().lock().unwrap_or_else(std::sync::PoisonError::into_inner)
            .get(&pid).map(|entry| entry.job.clone());
        if let Some(job) = job {
            job.root_exited(status.success());
            if status.success() && job.unexpected_children() {
                return Err(io::Error::other("Tool exited successfully with unfinished child processes"));
            }
        }
    }
    #[cfg(not(windows))]
    let _ = pid;
    Ok(status)
}

pub(crate) fn wait_tracked_child(child: &mut Child) -> io::Result<ExitStatus> {
    match child.wait() {
        Ok(status) => checked_root_status(child.id(), status),
        Err(error) => { terminate_process_tree(child.id()); Err(error) }
    }
}

pub(crate) fn try_wait_tracked_child(child: &mut Child) -> io::Result<Option<ExitStatus>> {
    child.try_wait()?.map(|status| checked_root_status(child.id(), status)).transpose()
}

pub fn force_cleanup_tracked_processes() {
    let children = tracked_children().lock().unwrap_or_else(std::sync::PoisonError::into_inner);
    for (pid, entry) in children.iter() {
        eprintln!("[process-cleanup] terminate child process tree pid={pid} label={}", entry.label);
        #[cfg(windows)]
        entry.job.terminate();
        #[cfg(not(windows))]
        terminate_process_tree(*pid);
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
    // Do not invoke taskkill on an unverified or recycled PID. Every owned
    // media child is registered through spawn_tracked_child; callers retain
    // the actual Child handle for a direct kill fallback.
    let children = tracked_children().lock().unwrap_or_else(std::sync::PoisonError::into_inner);
    if let Some(entry) = children.get(&pid) { entry.job.terminate(); }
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
