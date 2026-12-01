//! Native Host request ownership and one-shot maintenance handoff. The same
//! installed executable handles the private worker mode. No extension protocol,
//! separate distribution binary, daemon, scheduled task or startup inspection.
use std::process::{Command, Stdio};
use std::sync::Mutex;
use std::sync::atomic::{AtomicBool, Ordering};

use super::passive_dependency_update::UseOutcome;
use super::passive_use_events::CompletedUse;
use super::passive_yt_dlp_maintenance::{check_native_pending, live_managed_enabled, native_pending_ticket, queue_native_check};

const WORKER_ARG: &str = "--passive-yt-dlp-check";

#[derive(Default)]
pub(super) struct NativeUseOwner {
    pending: Mutex<Option<CompletedUse>>,
}

impl NativeUseOwner {
    pub(super) fn record(&self, event: Option<CompletedUse>) {
        let Some(event) = event else { return; };
        let mut slot = self.pending.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
        if slot.as_ref().is_some_and(|old| old.outcome == UseOutcome::ExtractionFailed
            && event.outcome == UseOutcome::Success && old.event.same_identity(&event.event)) { return; }
        *slot = Some(event);
    }

    /// Terminal admission is after the normal result/artifact is ready and
    /// the terminal response itself was flushed successfully. Never wait for
    /// network or child completion. A failed/disconnected response cannot
    /// authorize a new automatic publisher. Chromium may kill the Host in
    /// the narrow post-flush handoff window; the next real use can try again.
    pub(super) fn handoff(&self, cancelled: &AtomicBool) {
        let Some(event) = self.pending.lock().unwrap_or_else(std::sync::PoisonError::into_inner).take() else { return; };
        if cancelled.load(Ordering::Acquire) || !live_managed_enabled() { return; }
        let ticket = queue_native_check(event.event, event.outcome);
        if cancelled.load(Ordering::Acquire) { return; }
        // An earlier pending request may survive a killed Host/helper. A new
        // actual use can resume it. This is not an application-startup scan.
        let ticket = ticket.or_else(native_pending_ticket);
        if let Some(ticket) = ticket.filter(|_| !cancelled.load(Ordering::Acquire)) {
            if let Err(error) = launch_worker(&ticket) {
                eprintln!("[passive-yt-dlp] Native check handoff deferred: {error}");
            }
        }
    }
}

fn valid_ticket(ticket: &str) -> bool {
    ticket.len() == 32 && ticket.bytes().all(|byte| byte.is_ascii_digit() || matches!(byte, b'a'..=b'f'))
}

// Separate from the component action lock: a detached helper may release
// that lock while waiting for an active downloader. The ticket marker must
// remain owned until the helper exits. Desktop maintenance can still adopt
// a pending ticket through its existing component/publication coordination.
#[cfg(windows)]
fn worker_key(ticket: &str) -> std::io::Result<String> {
    let installation = super::yaml_resource_usage::installation_key(&super::runtime_paths::application_root())?;
    Ok(format!("{installation}.native-maintenance.{ticket}"))
}

fn launch_worker(ticket: &str) -> std::io::Result<()> {
    if !valid_ticket(ticket) || !live_managed_enabled() { return Ok(()); }
    #[cfg(windows)]
    if super::yaml_store::ResourceMarker::exists(&worker_key(ticket)?, true)? { return Ok(()); }
    // Avoid launching an obvious duplicate while an update/check already
    // holds the existing action lock. This is only a preflight: the actual
    // child must acquire the same claim itself and can still safely defer.
    let Ok(idle) = super::component_update_workspace::try_component_update_access() else { return Ok(()); };
    drop(idle);
    let mut command = Command::new(std::env::current_exe()?);
    super::configure_background_command(&mut command);
    command.arg(WORKER_ARG).arg(ticket)
        .stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::null());
    // Do not inherit the Host's pipes, track this child as request media, or
    // try to escape browser/job restrictions. A killed/failed worker leaves
    // its durable ticket and real remote-attempt timestamps for later use.
    let _child = command.spawn()?;
    Ok(())
}

/// Called before normal Host/GUI dispatch. An exact private CLI mode, never a
/// browser request action. Invalid, missing or superseded tickets exit without
/// normal startup. Registration excludes cleanup/self-update during actual use.
pub(super) fn run_worker_if_requested() -> bool {
    let mut args = std::env::args_os().skip(1);
    if args.next().as_deref() != Some(std::ffi::OsStr::new(WORKER_ARG)) { return false; }
    let Some(ticket) = args.next().and_then(|arg| arg.into_string().ok()) else { return true; };
    if args.next().is_some() || !valid_ticket(&ticket) || !live_managed_enabled() { return true; }
    if native_pending_ticket().as_deref() != Some(ticket.as_str()) { return true; }
    if super::runtime_paths::set_application_current_dir().is_err() { return true; }
    // Atomic admission in the child closes the launch preflight race. A
    // competing same-ticket helper exits before registering as an instance.
    #[cfg(windows)]
    let _ticket_owner = match worker_key(&ticket).and_then(|key| super::yaml_store::ResourceMarker::acquire(&key, true)) {
        Ok(owner) => owner,
        Err(_) => return true,
    };
    // The ticket might have been superseded while the helper was starting.
    if native_pending_ticket().as_deref() != Some(ticket.as_str()) { return true; }
    let Ok(_instance) = super::register_app_instance() else { return true; };
    super::install_process_cleanup_panic_hook();
    // A detached one-shot helper must not remain registered indefinitely
    // or multiply into long-lived workers on repeated browser requests.
    // A live desktop owner can wait through the release proof lifetime.
    check_native_pending(&ticket, || false, Some(std::time::Duration::from_secs(30)));
    true
}
