//! Shared admission for the exact v2-managed yt-dlp executable.
//!
//! Keep the lock outside the configurable cache and outside the replaceable
//! executable. All instances of this installation use the same resource gate.
//! Captured-output and direct-spawn readers use the same admission protocol.
//! Component Update uses the short publication-only writer.
//! The staged version probe happens before the writer is acquired.
use crate::infrastructure::cache_lock::CacheLock;
use std::io::{self, ErrorKind};
use std::path::Path;
use std::process::{Child, Command};

use super::runtime_paths::application_root;
use super::tool_install::{DependencyTool, resolve_support_path};

const LOCK_NAME: &str = "yt-dlp-use.lock";

fn same_path(left: &Path, right: &Path) -> bool {
    if cfg!(windows) {
        left.to_string_lossy().eq_ignore_ascii_case(&right.to_string_lossy())
    } else {
        left == right
    }
}

/// Compare the actual launch path, never just a basename or a ToolPaths
/// preference. The exact path and parent comparison work even when the EXE
/// temporarily does not exist; do not miss a managed launch during publication.
pub(super) fn matches_target(program: &Path, target: &Path) -> bool {
    if !program.is_absolute() || !target.is_absolute() { return false; }
    if same_path(program, target) { return true; }
    if let (Some(program_parent), Some(target_parent), Some(program_name), Some(target_name)) =
        (program.parent(), target.parent(), program.file_name(), target.file_name())
    {
        if same_path(Path::new(program_name), Path::new(target_name)) {
            if let (Ok(left), Ok(right)) = (program_parent.canonicalize(), target_parent.canonicalize()) {
                if same_path(&left, &right) { return true; }
            }
        }
    }
    // Resolve existing aliases to the selected file, not unrelated EXEs with
    // the same filename. A distinct hard link is outside this path protocol;
    // Windows sharing/replace failures must still be handled by the installer.
    if let (Ok(left), Ok(right)) = (program.canonicalize(), target.canonicalize()) {
        return same_path(&left, &right);
    }
    false
}

fn open_lock_at(root: &Path) -> io::Result<CacheLock> {
    super::cache_lock::open_at(root, LOCK_NAME)
}

/// Hold from before Command::spawn through actual exit and pipe drainage.
/// This does not authenticate the executable or authorize any update.
#[derive(Debug)]
pub(crate) struct ManagedYtDlpUse {
    _lock: CacheLock,
}

impl ManagedYtDlpUse {
    fn acquire_at(root: &Path) -> io::Result<Self> {
        let file = open_lock_at(root)?;
        file.lock_shared()?;
        Ok(Self { _lock: file })
    }

    /// None means a different executable. A managed launch that cannot acquire
    /// its lease returns an I/O error, rather than silently becoming unguarded.
    /// Readers use the same protocol even when automatic updates are disabled:
    /// manual updates will eventually participate in the same exclusion.
    pub(crate) fn acquire_for_command(command: &Command) -> io::Result<Option<Self>> {
        let target = resolve_support_path(DependencyTool::YtDlp.default_portable_path());
        if !matches_target(Path::new(command.get_program()), &target) { return Ok(None); }
        Self::acquire_at(&application_root()).map(Some)
    }

    /// Transfer exclusion to the already-owned job on an abandoned operation.
    pub(super) fn into_lock(self) -> CacheLock { self._lock }
}

/// Error-path cleanup for a child still owned by the caller. Close parent
/// pipe ends before waiting; any reader threads that already own their ends
/// must still be joined by the caller. A failed kill or wait is not exit proof.
pub(crate) fn stop_and_reap_failed_child(child: &mut Child) -> bool {
    drop(child.stdin.take());
    drop(child.stdout.take());
    drop(child.stderr.take());
    super::process_guard::terminate_process_tree(child.id());
    match child.try_wait() {
        Ok(Some(_)) => return true,
        Ok(None) => {},
        Err(_) => {} // use the owned process handle, not an unverified PID
    }
    if matches!(child.try_wait(), Ok(Some(_))) { return true; }
    if child.kill().is_err() {
        return matches!(child.try_wait(), Ok(Some(_)));
    }
    child.wait().is_ok() || matches!(child.try_wait(), Ok(Some(_)))
}

/// Own the direct-spawn lease independently of the Child: existing workers
/// can keep their cancellation slots, pipe threads, and process registry.
/// No Drop-based inference that a child or its pipes have finished.
#[derive(Debug)]
pub(crate) struct ManagedYtDlpChildUse {
    access: Option<ManagedYtDlpUse>,
    tracked: super::process_guard::TrackedChildProcess,
    passive_event: Option<super::passive_yt_dlp_maintenance::PassiveUseEvent>,
    // A streaming JSON producer can reuse its already decoded records.
    observation: Option<super::passive_dependency_observer::ObservationToken>,
    report: super::passive_dependency_update::VersionReport,
    observation_valid: bool,
}

impl ManagedYtDlpChildUse {
    pub(crate) fn spawn(command: &mut Command, label: &str) -> io::Result<(Child, Self)> {
        Self::spawn_inner(command, label, false, None)
    }

    pub(crate) fn spawn_json_lines(command: &mut Command, label: &str) -> io::Result<(Child, Self)> {
        Self::spawn_inner(command, label, true, None)
    }

    pub(crate) fn spawn_for_task(command: &mut Command, label: &str, task: Option<&super::download_workspace::DownloadWorkspace>) -> io::Result<(Child, Self)> {
        Self::spawn_inner(command, label, false, task)
    }

    fn spawn_inner(command: &mut Command, label: &str, json_lines: bool, task: Option<&super::download_workspace::DownloadWorkspace>) -> io::Result<(Child, Self)> {
        let access = ManagedYtDlpUse::acquire_for_command(command)?;
        let passive_event = access.as_ref().and_then(|_| super::passive_use_events::capture_for_scoped_use(command));
        let observation = passive_event.as_ref().and_then(|event| {
            json_lines.then(|| super::passive_dependency_observer::begin_for_event(command, label, event)).flatten()
        });
        // Failed spawn has no child to protect. Drop the lease normally.
        let (child, tracked) = super::process_guard::spawn_tracked_child_for_task(command, label, task)?;
        Ok((child, Self { access, tracked, passive_event, observation,
            report: super::passive_dependency_update::VersionReport::Missing,
            observation_valid: true }))
    }

    pub(crate) fn observe_json(&mut self, value: &serde_json::Value) {
        if self.observation.is_some() && self.observation_valid {
            if value.is_object() {
                self.report = self.report.merge(super::passive_dependency_update::VersionReport::from_json(value));
            } else {
                self.observation_valid = false;
            }
        }
    }

    pub(crate) fn invalidate_json_observation(&mut self) {
        self.observation_valid = false;
    }

    /// Only an owning worker can classify a completed use as successful.
    /// `completion_confirmed` means actual exit plus closed/joined parent pipe
    /// ends; a reader I/O error may close a pipe without delivering valid data.
    /// Such errors require `use_succeeded = false`, not an indefinite lease.
    /// Keep its reader through evidence persistence, then release the reader
    /// BEFORE recording the event. Final delivery/cancellation is checked by
    /// the outer scope, not by this guard.
    pub(crate) fn finish_successful(mut self, completion_confirmed: bool, use_succeeded: bool) -> bool {
        let tree_complete = self.tracked.finish();
        if completion_confirmed && tree_complete {
            if use_succeeded && self.observation_valid {
                if let Some(observation) = self.observation.take() {
                    observation.finish_report(self.report);
                }
            }
            drop(self.access.take());
            if use_succeeded {
                super::passive_use_events::record_completed_use(self.passive_event.take());
            }
        }
        completion_confirmed && tree_complete
    }

    /// Call only after the worker has observed child exit and pipe completion
    /// (or deliberate pipe closure following an intentional stop). The result
    /// of the media operation, including cancellation, is not exit evidence.
    pub(crate) fn finish(mut self, completion_confirmed: bool) {
        let tree_complete = self.tracked.finish();
        if completion_confirmed && tree_complete {
            drop(self.access.take());
        }
    }
}

impl Drop for ManagedYtDlpChildUse {
    fn drop(&mut self) {
        // Early return, panic, wait or pipe error: do not authorize a writer
        // merely because the worker lost ownership of its Child or pipes.
        let _ = self.tracked.finish();
        if let Some(access) = self.access.take() {
            self.tracked.retain_until_tree_exit(access.into_lock());
        }
    }
}

/// Short publication-only writer. Do not hold while fetching release
/// data, downloading assets, waiting for other readers, or running a normal
/// captured-output version probe (that would acquire its own shared lease).
/// The existing component-update action lock must be acquired first.
#[derive(Debug)]
pub(super) struct ManagedYtDlpPublication {
    _lock: CacheLock,
}

impl ManagedYtDlpPublication {
    fn try_acquire_at(root: &Path) -> io::Result<Self> {
        let file = open_lock_at(root)?;
        file.try_lock().map_err(|error| match error {
            std::fs::TryLockError::WouldBlock => io::Error::new(ErrorKind::WouldBlock, "yt-dlp executable is in use"),
            std::fs::TryLockError::Error(error) => error,
        })?;
        Ok(Self { _lock: file })
    }

    /// Observe real owner release/exit without holding the component action
    /// lock or a live executable lease. Only a later acquisition authorizes
    /// publication; non-Windows keeps the existing deferred behavior.
    pub(super) fn wait_idle_until(deadline: std::time::Instant, cancelled: &dyn Fn() -> bool) -> io::Result<Option<bool>> {
        #[cfg(windows)]
        {
            super::process_guard::reap_uncertain_jobs();
            let usage = super::yaml_resource_usage::ResourceUsage::for_lock(&application_root(), LOCK_NAME)?
                .ok_or_else(|| io::Error::other("Missing managed yt-dlp resource"))?;
            let Some(stop) = super::passive_use_events::maintenance_stop() else { return Ok(None); };
            let paths = super::config::runtime_config_paths().map_err(io::Error::other)?;
            let Some(wake) = super::yaml_store::CommitWake::register(paths, deadline, stop)
                .map_err(io::Error::other)? else { return Ok(None); };
            // Registration precedes the next authorization check so a commit
            // cannot fall between that check and the wait.
            usage.wait_idle_until(deadline, cancelled, &wake, stop)
        }
        #[cfg(not(windows))]
        { let _ = (deadline, cancelled); Ok(None) }
    }

    /// Nonblocking admission: an active reader defers publication.
    pub(super) fn try_acquire() -> io::Result<Self> {
        super::process_guard::reap_uncertain_jobs();
        Self::try_acquire_at(&application_root())
    }
}
