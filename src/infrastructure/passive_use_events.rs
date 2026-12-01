//! Owner-approved, event-driven desktop maintenance. Capturing a process
//! exit is not permission to run maintenance: the owner first accepts the
//! actual task result. No GUI-frame polling, startup work or persistent thread.
//! Production recovery uses the same strict publication and replay guards.
use std::cell::RefCell;
use std::marker::PhantomData;
use std::path::Path;
use std::process::Command;
use std::rc::Rc;
use std::sync::{Arc, Mutex, MutexGuard};
use std::sync::atomic::{AtomicBool, Ordering};

use super::passive_dependency_update::UseOutcome;
use super::passive_yt_dlp_maintenance::{AnalysisCommand, PassiveUseEvent, ReplayProof, live_managed_enabled, live_generation_enabled, maintain_after_use, recover_after_use};
use super::{AnalyzeError, AnalyzeOutput, ToolPaths};

// Production admission remains conditional on the actual owner, persisted
// enable generation, exact managed bytes and strictly verified publication.
pub(crate) const ANALYSIS_RECOVERY_ENABLED: bool = true;

struct ReplayAttempt {
    command: AnalysisCommand,
    proof: ReplayProof,
    cancelled: Arc<AtomicBool>,
    consumed: bool,
    spawned: bool,
}

thread_local! {
    static REPLAY: RefCell<Option<ReplayAttempt>> = const { RefCell::new(None) };
}

// Only the replay spawn/registration boundary, not network, hashing or
// process wait, shares this gate with close_desktop_checks.
static REPLAY_SPAWN: Mutex<()> = Mutex::new(());

/// Share the final short publication boundary with desktop shutdown and
/// replay admission. No network/hash/wait is performed while holding it.
/// Order Native cancellation with the short replay/publication admission,
/// before the caller terminates tracked media children. Never hold this gate
/// while waiting for process exit or invoking taskkill.
pub(super) fn cancel_native_request_before_terminal(cancelled: &AtomicBool, terminal: &AtomicBool) -> bool {
    {
        let _gate = REPLAY_SPAWN.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
        if terminal.load(Ordering::Acquire) { return false; }
        cancelled.store(true, Ordering::Release);
    }
    super::component_update_workspace::notify_recovery_waiters();
    true
}

/// The operation and its intermediate outputs have finished. Order terminal
/// admission against the stdin listener BEFORE writing the last frame, since
/// the browser may close stdin as soon as it receives that frame. This flag
/// never proves delivery: only successful terminal flush permits handoff.
pub(super) fn begin_native_terminal(terminal: &AtomicBool) {
    let _gate = REPLAY_SPAWN.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
    terminal.store(true, Ordering::Release);
}

/// A failed intermediate Native Messaging write is unconditional cancellation.
/// Unified analysis still uses this entry point before terminal admission.
/// Preserve the shared replay gate and wake any recovery waiters.
pub(super) fn cancel_native_request(cancelled: &AtomicBool) {
    revoke_analysis_owner(cancelled);
}

/// Order desktop owner revocation with the same final replay/publication
/// boundary used by Native cancellation. No process wait or network under it.
pub(crate) fn revoke_analysis_owner(cancelled: &AtomicBool) {
    {
        let _gate = REPLAY_SPAWN.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
        cancelled.store(true, Ordering::Release);
    }
    super::component_update_workspace::notify_recovery_waiters();
}

pub(super) fn try_maintenance_probe_admission(permitted: &dyn Fn() -> bool) -> std::io::Result<MutexGuard<'static, ()>> {
    let guard = try_publication_admission().ok_or_else(|| std::io::Error::other("Passive maintenance admission deferred"))?;
    if !permitted() { return Err(std::io::Error::other("Passive maintenance cancelled")); }
    Ok(guard)
}

pub(super) fn try_publication_admission() -> Option<MutexGuard<'static, ()>> {
    let gate = REPLAY_SPAWN.try_lock().ok()?;
    (!CLOSED.load(Ordering::Acquire)).then_some(gate)
}

pub(super) fn admit_replay_spawn(
    command: &Command, label: &str, managed_lease: bool,
) -> std::io::Result<Option<(MutexGuard<'static, ()>, super::config::PassivePublicationConfig)>> {
    REPLAY.with(|slot| {
        let mut slot = slot.borrow_mut();
        let Some(attempt) = slot.as_mut() else { return Ok(None); };
        let reject = || std::io::Error::other("Passive analysis replay authorization changed");
        if attempt.consumed { return Err(reject()); }
        attempt.consumed = true;
        if !managed_lease || CLOSED.load(Ordering::Acquire)
            || attempt.cancelled.load(Ordering::Acquire)
            || !attempt.command.matches(command, label)
            || !attempt.proof.matches_under_use_lease(command)
        { return Err(reject()); }
        let gate = REPLAY_SPAWN.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
        let config = super::config::try_passive_publication_config().ok_or_else(reject)?;
        if CLOSED.load(Ordering::Acquire) || attempt.cancelled.load(Ordering::Acquire)
            || config.state.enable_generation != attempt.proof.generation()
            || !super::tool_install::dependency_tool_path_is_managed(super::tool_install::DependencyTool::YtDlp, &config.tools.yt_dlp)
        { return Err(reject()); }
        Ok(Some((gate, config)))
    })
}

/// Called only after Command::spawn succeeds while REPLAY_SPAWN is held.
/// Admission alone is not evidence that a second process actually started.
pub(super) fn note_replay_child_spawned() {
    REPLAY.with(|slot| {
        if let Some(attempt) = slot.borrow_mut().as_mut() {
            if attempt.consumed { attempt.spawned = true; }
        }
    });
}

struct ReplayScope;
impl Drop for ReplayScope {
    fn drop(&mut self) { REPLAY.with(|slot| { slot.borrow_mut().take(); }); }
}

pub(crate) enum AnalysisRecoveryResult {
    NotRetried,
    Retried(Result<AnalyzeOutput, AnalyzeError>),
}

/// The original owner calls this once with the frozen analysis configuration.
/// No active child/use lease or cache gate may be held. Only an exact confirmed
/// publication (our own or another passive owner's) allows replay. Otherwise
/// preserve the original analysis error. No UseScope is opened for
/// the retry, so neither success nor failure can enqueue another recovery.
pub(crate) fn recover_failed_analysis(
    event: PassiveUseEvent, tools: &ToolPaths, source: &str, use_cookies: bool,
    cancelled: Arc<AtomicBool>,
) -> AnalysisRecoveryResult {
    use AnalysisRecoveryResult::*;
    if tools.managed_download_config.is_some() { return NotRetried; }
    match recover_failed_command(event, cancelled, || {
        super::yt_dlp_source_analysis::analyze_desktop_source(tools, source, use_cookies)
            .and_then(|output| match output {
                super::yt_dlp_source_analysis::DesktopSourceAnalysis::Single(output)
                    if !output.json.get("entries").is_some_and(serde_json::Value::is_array)
                        && !matches!(output.json["_type"].as_str(), Some("playlist" | "multi_video")) => Ok(output),
                super::yt_dlp_source_analysis::DesktopSourceAnalysis::Single(_)
                | super::yt_dlp_source_analysis::DesktopSourceAnalysis::Playlist => Err(AnalyzeError {
                    message: "This URL is a playlist. Use Standard Mode Batch import instead of single-video analysis.".into(),
                    command_line: None,
                }),
            })
    }) {
        Some(result) => Retried(result),
        None => NotRetried,
    }
}

/// Shared owner-bound one-shot recovery. Native Host supplies its original
/// source-routing call, not the desktop-specific playlist conversion. No
/// replay result can capture another event, including inside a Host scope.
pub(super) fn recover_failed_command<T, E>(
    mut event: PassiveUseEvent, cancelled: Arc<AtomicBool>,
    retry: impl FnOnce() -> Result<T, E>,
) -> Option<Result<T, E>> {
    let is_cancelled = || CLOSED.load(Ordering::Acquire) || cancelled.load(Ordering::Acquire);
    if !ANALYSIS_RECOVERY_ENABLED || is_cancelled() || !live_managed_enabled() || replay_active() {
        return None;
    }
    let command = event.take_failed_command()?;
    let proof = recover_after_use(event, &is_cancelled)?;
    if is_cancelled() || !live_generation_enabled(proof.generation()) { return None; }
    let installed = REPLAY.with(|slot| {
        let mut slot = slot.borrow_mut();
        if slot.is_some() { return false; }
        *slot = Some(ReplayAttempt { command, proof, cancelled: cancelled.clone(), consumed: false, spawned: false });
        true
    });
    if !installed { return None; }
    let scope = ReplayScope;
    let result = retry();
    let spawned = REPLAY.with(|slot| slot.borrow().as_ref().is_some_and(|attempt| attempt.spawned));
    drop(scope);
    (!is_cancelled() && spawned).then_some(result)
}

fn replay_active() -> bool { REPLAY.with(|slot| slot.borrow().is_some()) }


struct ScopedUse {
    collect_analysis_failure: bool,
    event: Option<CompletedUse>,
}

pub(crate) struct CompletedUse {
    pub(super) event: PassiveUseEvent,
    pub(super) outcome: UseOutcome,
}

// Keep at most one event per owner scope. Failure collection is opt-in for
// a single, unstreamed analysis whose UI owner can accept the final error.
thread_local! {
    static CURRENT: RefCell<Option<ScopedUse>> = const { RefCell::new(None) };
}

/// Scoped to the actual owning worker thread, never transported to another
/// worker. On early error or panic restore the prior scope and discard events.
pub(crate) struct UseScope {
    previous: Option<ScopedUse>,
    active: bool,
    _thread_bound: PhantomData<Rc<()>>,
}

impl UseScope {
    pub(crate) fn begin() -> Self {
        Self::begin_inner(false)
    }

    pub(crate) fn begin_analysis() -> Self {
        Self::begin_inner(true)
    }

    fn begin_inner(collect_analysis_failure: bool) -> Self {
        let previous = CURRENT.with(|slot| slot.replace(Some(ScopedUse {
            collect_analysis_failure, event: None,
        })));
        Self { previous, active: true, _thread_bound: PhantomData }
    }

    fn restore(&mut self) -> Option<CompletedUse> {
        self.active = false;
        CURRENT.with(|slot| slot.replace(self.previous.take())).and_then(|scope| scope.event)
    }

    /// Extract only a typed failed analysis event for the result channel.
    /// The UI, not this worker, decides whether the result is still current
    /// and whether existing Cookie recovery should run first.
    pub(crate) fn take_failed_analysis(&mut self) -> Option<PassiveUseEvent> {
        take_current_failed_analysis()
    }

    /// Recover a route-owned, unstreamed yt-dlp source analysis. Retain the
    /// existing source classification (including Playlist), never rerun the
    /// other backend, and preserve the failure evidence if maintenance defers.
    /// The caller has already applied its Cookie fallback decision and must
    /// not have delivered any yt-dlp item for this attempt.
    pub(crate) fn recover_source_failure(
        &mut self, tools: &ToolPaths, source: &str, use_cookies: bool,
        cancelled: Arc<AtomicBool>, original: AnalyzeError,
    ) -> Result<super::yt_dlp_source_analysis::DesktopSourceAnalysis, AnalyzeError> {
        if tools.managed_download_config.is_some() || cancelled.load(Ordering::Acquire) {
            return Err(original);
        }
        let Some(event) = self.take_failed_analysis() else { return Err(original); };
        match recover_failed_command(event.clone(), cancelled.clone(), || {
            super::yt_dlp_source_analysis::analyze_desktop_source(tools, source, use_cookies)
        }) {
            Some(Ok(output)) => Ok(output),
            Some(Err(error)) => Err(AnalyzeError {
                message: format!("{}\nAfter updating yt-dlp, analysis retry failed: {}", original.message, error.message),
                command_line: error.command_line.or(original.command_line),
            }),
            None => {
                if !cancelled.load(Ordering::Acquire) { record_failed_analysis(event); }
                Err(original)
            }
        }
    }

    /// Native Host uses a request-owned collector, not the desktop scheduler.
    /// The coordinator accepts this evidence only after all normal work and
    /// intermediate frames have completed. A failed single analysis may submit
    /// only the typed empty-output failure captured under its original lease.
    pub(crate) fn complete_native(mut self, accepted: bool, failed_analysis: bool)
        -> Option<CompletedUse>
    {
        self.restore().filter(|event| {
            (accepted && event.outcome == UseOutcome::Success)
                || (failed_analysis && event.outcome == UseOutcome::ExtractionFailed)
        })
    }

    /// Call only after accepting the final result (and sending the normal
    /// completion event, where applicable). No network or waiting here.
    pub(crate) fn complete(mut self, accepted: bool) {
        let event = self.restore();
        if accepted {
            if let Some(event) = event.filter(|event| event.outcome == UseOutcome::Success) {
                schedule_desktop_check(event);
            }
        }
    }
}

impl Drop for UseScope {
    fn drop(&mut self) {
        if self.active { let _ = self.restore(); }
    }
}

pub(super) fn take_current_failed_analysis() -> Option<PassiveUseEvent> {
    if replay_active() { return None; }
    CURRENT.with(|slot| {
        let mut current = slot.borrow_mut();
        let scope = current.as_mut()?;
        if !scope.collect_analysis_failure || !scope.event.as_ref()
            .is_some_and(|event| event.outcome == UseOutcome::ExtractionFailed) {
            return None;
        }
        scope.event.take().map(|event| event.event)
    })
}

/// Called under the managed executable's existing shared lease, before spawn.
/// Only an explicit owner scope is allowed to collect a maintenance event.
/// Version probes and unrelated commands do not create scopes. Native Host
/// scopes are explicitly owned by the request coordinator.
pub(super) fn capture_for_scoped_use(command: &Command) -> Option<PassiveUseEvent> {
    if CLOSED.load(Ordering::Acquire) || replay_active() || !CURRENT.with(|slot| slot.borrow().is_some()) {
        return None;
    }
    PassiveUseEvent::capture(Path::new(command.get_program()))
}

/// Called only after actual exit + pipe completion and lease release. The
/// owning scope can still discard the event for a failed/cancelled task.
pub(super) fn record_completed_use(event: Option<PassiveUseEvent>) {
    let Some(event) = event else { return; };
    CURRENT.with(|slot| {
        if let Some(current) = slot.borrow_mut().as_mut() {
            current.event = Some(CompletedUse { event, outcome: UseOutcome::Success });
        }
    });
}

/// Called before a new captured analysis launch, even if setup/spawn later
/// fails. Do not attribute a previous command's outcome to this attempt.
pub(super) fn reset_analysis_attempt() {
    if replay_active() { return; }
    CURRENT.with(|slot| {
        if let Some(scope) = slot.borrow_mut().as_mut() {
            if scope.collect_analysis_failure { scope.event = None; }
        }
    });
}

pub(super) fn collects_analysis_failure() -> bool {
    !CLOSED.load(Ordering::Acquire) && !replay_active() && CURRENT.with(|slot| {
        slot.borrow().as_ref().is_some_and(|scope| scope.collect_analysis_failure)
    })
}

pub(super) fn record_failed_analysis(event: PassiveUseEvent) {
    CURRENT.with(|slot| {
        if let Some(scope) = slot.borrow_mut().as_mut() {
            if scope.collect_analysis_failure {
                scope.event = Some(CompletedUse { event, outcome: UseOutcome::ExtractionFailed });
            }
        }
    });
}

/// Called only by the owner after accepting a final, non-cancelled error.
/// The background owner may maintain the tool, but never replays this task.
pub(crate) fn schedule_failed_analysis_check(event: PassiveUseEvent) {
    schedule_desktop_check(CompletedUse { event, outcome: UseOutcome::ExtractionFailed });
}

struct DesktopChecks {
    running: bool,
    pending: Option<CompletedUse>,
}

static CHECKS: Mutex<DesktopChecks> = Mutex::new(DesktopChecks { running: false, pending: None });
static CLOSED: AtomicBool = AtomicBool::new(false);

/// Desktop result coordinators may transfer a completed event across a worker
/// channel, then submit it only after accepting their actual result.
pub(crate) fn schedule_accepted_use(event: Option<CompletedUse>) {
    if let Some(event) = event { schedule_desktop_check(event); }
}

fn schedule_desktop_check(event: CompletedUse) {
    // Match Native Host's existing cheap admission policy. Do not create a
    // thread for a settled version/fresh cache on every successful media use.
    // Keep failures on the background path: their fallback/reauthorization
    // decisions must not add hashing or network work to the UI owner.
    if CLOSED.load(Ordering::Acquire) { return; }
    if event.outcome == UseOutcome::Success
        && !super::passive_yt_dlp_maintenance::desktop_check_due(&event.event, event.outcome) { return; }
    let mut state = CHECKS.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
    if CLOSED.load(Ordering::Acquire) { return; }
    // Single latest slot, not an unbounded queue. The durable cross-process
    // attempt claim and remote cache remain the actual query rate limiter.
    // Do not discard a pending failure (with its exact identity) merely
    // because an unrelated successful use completed before worker handoff.
    if !state.pending.as_ref().is_some_and(|old| old.outcome == UseOutcome::ExtractionFailed
        && event.outcome == UseOutcome::Success && old.event.same_identity(&event.event)) {
        state.pending = Some(event);
    }
    if state.running { return; }
    state.running = true;
    if let Err(error) = std::thread::Builder::new().name("yt-dlp-passive-check".into()).spawn(run_desktop_checks) {
        state.running = false;
        state.pending = None;
        eprintln!("[passive-yt-dlp] Could not start background check: {error}");
    }
}

/// Disabling maintenance discards work not yet admitted by the worker.
/// In-flight work still rechecks the persisted switch at the core's existing
/// admission boundaries; no join or blocking network cancellation on the UI.
pub(crate) fn discard_pending_desktop_checks() {
    CHECKS.lock().unwrap_or_else(std::sync::PoisonError::into_inner).pending = None;
    super::component_update_workspace::notify_recovery_waiters();
}

// No waiting for network on desktop exit. Only the final short rename or
// replay registration shares this gate; staged downloads are resumable.
// No cancellation can turn a partial download into a live executable.
pub(crate) fn close_desktop_checks() {
    {
        let _gate = REPLAY_SPAWN.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
        CLOSED.store(true, Ordering::Release);
    }
    super::component_update_workspace::notify_recovery_waiters();
    CHECKS.lock().unwrap_or_else(std::sync::PoisonError::into_inner).pending = None;
}

struct RunningCheck { active: bool }
impl Drop for RunningCheck {
    fn drop(&mut self) {
        if self.active {
            // Exceptional unwind, not normal worker handoff. Do not leave
            // admission permanently stuck on a nonexistent worker.
            let mut state = CHECKS.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
            state.running = false;
            state.pending = None;
        }
    }
}

fn run_desktop_checks() {
    let mut running = RunningCheck { active: true };
    loop {
        let event = {
            let mut state = CHECKS.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
            if CLOSED.load(Ordering::Acquire) { state.pending = None; }
            match state.pending.take() {
                Some(event) => event,
                None => {
                    // Release running under the same mutex as pending. A
                    // concurrent producer either joins this worker or starts
                    // a new one; no lost wakeup and no polling/sleep.
                    state.running = false;
                    running.active = false;
                    return;
                }
            }
        };
        let result = maintain_after_use(event.event, event.outcome, || CLOSED.load(Ordering::Acquire));
        use super::passive_yt_dlp_maintenance::MaintenanceResult;
        if matches!(&result, MaintenanceResult::RemoteUnavailable) {
            eprintln!("[passive-yt-dlp] {result:?}");
        }
        // A real desktop use can also complete a durable handoff from a
        // short-lived Host. Never sweep on startup or while holding a lease.
        if !CLOSED.load(Ordering::Acquire) {
            if let Some(ticket) = super::passive_yt_dlp_maintenance::native_pending_ticket() {
                super::passive_yt_dlp_maintenance::check_native_pending(&ticket, || CLOSED.load(Ordering::Acquire));
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn scopes_restore_on_rejection_and_early_drop() {
        CURRENT.with(|slot| assert!(slot.borrow().is_none()));
        let outer = UseScope::begin();
        CURRENT.with(|slot| assert!(slot.borrow().is_some()));
        { let _inner = UseScope::begin(); }
        CURRENT.with(|slot| assert!(slot.borrow().is_some()));
        outer.complete(false);
        CURRENT.with(|slot| assert!(slot.borrow().is_none()));
    }
}

#[cfg(test)]
mod native_terminal_tests {
    use super::*;

    #[test]
    fn intermediate_write_failure_revokes_native_owner() {
        let cancelled = AtomicBool::new(false);
        cancel_native_request(&cancelled);
        assert!(cancelled.load(Ordering::Acquire));
    }

    #[test]
    fn terminal_admission_orders_late_eof_without_undoing_prior_cancel() {
        let terminal = AtomicBool::new(false);
        let cancelled = AtomicBool::new(false);
        begin_native_terminal(&terminal);
        assert!(!cancel_native_request_before_terminal(&cancelled, &terminal));
        assert!(!cancelled.load(Ordering::Acquire));
        let terminal = AtomicBool::new(false);
        assert!(cancel_native_request_before_terminal(&cancelled, &terminal));
        begin_native_terminal(&terminal);
        assert!(cancelled.load(Ordering::Acquire));
    }
}
