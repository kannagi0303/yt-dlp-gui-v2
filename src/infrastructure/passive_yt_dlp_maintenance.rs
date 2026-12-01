//! Shared, event-driven passive maintenance core. No startup hook, timer,
//! detached worker or task replay. The owning analysis/download worker must
//! supply an actual use event and classify its final outcome. A caller must
//! not hold a live yt-dlp use lease or cache registry gate when invoking this
//! coordinator (cache initialization may need exclusive registry access).
use std::ffi::OsString;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};
use serde::{Deserialize, Serialize};

use super::component_update::{PassiveInstallFailure, PassiveYtDlpRelease, fetch_passive_yt_dlp_release, install_passive_yt_dlp_release};
use super::component_update_workspace::{ActionAdmission, try_component_update_access, try_recovery_action, wait_for_component_action};
use super::config::{passive_runtime_snapshot, passive_runtime_tools, try_passive_publication_config, read_runtime_passive_yt_dlp_state, try_update_runtime_passive_yt_dlp_state};
use super::passive_dependency_observer::{FailureVersionProbe, FileStamp, PassiveYtDlpState};
use super::passive_dependency_update::{FAILURE_CHECK_INTERVAL_SECS, NORMAL_CHECK_INTERVAL_SECS, UseOutcome, VersionReport, YtDlpVersion};
use super::sha256::sha256_hex_file;
use super::tool_install::{DependencyTool, dependency_tool_path_is_managed};
use super::tools::ToolPaths;
use super::yt_dlp_use_access::{ManagedYtDlpPublication, ManagedYtDlpUse};

/// Capture at the actual spawn boundary, under its existing use lease. A
/// manual or automatic replacement between use and maintenance invalidates
/// ordinary maintenance. Only an exact, confirmed passive publication receipt
/// can join an already completed upgrade for the original failed owner.
#[derive(Clone, Debug)]
pub(crate) struct PassiveUseEvent {
    stamp: FileStamp,
    generation: u64,
    // Present only for a classified, completed, empty-output failure; captured
    // under the original execution lease, not guessed from a configured path.
    failed_sha256: Option<String>,
    failed_command: Option<AnalysisCommand>,
}

impl PassiveUseEvent {
    pub(crate) fn capture(program: &Path) -> Option<Self> {
        let (tools, state) = passive_runtime_snapshot()?;
        if !selected_managed(&tools) { return None; }
        Some(Self { stamp: FileStamp::capture(program)?, generation: state.enable_generation, failed_sha256: None, failed_command: None })
    }

    pub(super) fn bind_failed_bytes(mut self, command: AnalysisCommand) -> Option<Self> {
        if !self.stamp.still_current() { return None; }
        let digest = sha256_hex_file(&self.stamp.canonical_path).ok()?;
        if !self.stamp.still_current() { return None; }
        self.failed_sha256 = Some(digest);
        self.failed_command = Some(command);
        Some(self)
    }

    pub(super) fn take_failed_command(&mut self) -> Option<AnalysisCommand> {
        self.failed_command.take()
    }

    pub(super) fn observation_context(&self) -> (FileStamp, u64) {
        (self.stamp.clone(), self.generation)
    }

    pub(super) fn same_identity(&self, other: &Self) -> bool {
        self.generation == other.generation && self.stamp == other.stamp
    }
}

// Never persist or log this snapshot: arguments and explicit environment
// may contain authentication material. Compare the actual command, not a
// human-readable log string, to prevent retrying a different operation.
#[derive(Clone, PartialEq, Eq)]
pub(super) struct AnalysisCommand {
    program: OsString,
    args: Vec<OsString>,
    env: Vec<(OsString, Option<OsString>)>,
    cwd: PathBuf,
    label: String,
}

impl std::fmt::Debug for AnalysisCommand {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.write_str("AnalysisCommand(<redacted>)")
    }
}

impl AnalysisCommand {
    pub(super) fn capture(command: &Command, label: &str) -> Option<Self> {
        if !matches!(label, "yt-dlp analyze" | "yt-dlp source probe") { return None; }
        let cwd = match command.get_current_dir() {
            Some(path) if path.is_absolute() => path.to_path_buf(),
            Some(path) => std::env::current_dir().ok()?.join(path),
            None => std::env::current_dir().ok()?,
        };
        let mut env: Vec<_> = command.get_envs().map(|(key, value)| {
            (key.to_os_string(), value.map(|value| value.to_os_string()))
        }).collect();
        env.sort_by(|a, b| a.0.cmp(&b.0));
        Some(Self {
            program: command.get_program().to_os_string(),
            args: command.get_args().map(|arg| arg.to_os_string()).collect(),
            env, cwd, label: label.to_owned(),
        })
    }

    pub(super) fn matches(&self, command: &Command, label: &str) -> bool {
        Self::capture(command, label).as_ref() == Some(self)
    }
}

/// Created only after verified publication AND durable installed provenance.
/// The retry must check these exact new bytes while holding its spawn lease;
/// the action lock no longer excludes a different subsequent publisher.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub(crate) struct ReplayProof {
    stamp: FileStamp,
    generation: u64,
    release: PassiveYtDlpRelease,
}

impl ReplayProof {
    pub(super) fn generation(&self) -> u64 { self.generation }

    pub(super) fn matches_under_use_lease(&self, command: &Command) -> bool {
        if !live_generation_enabled(self.generation) { return false; }
        FileStamp::capture(Path::new(command.get_program())).as_ref() == Some(&self.stamp)
            && sha256_hex_file(&self.stamp.canonical_path).ok().is_some_and(|digest| {
                self.release.matches_bytes(&digest, self.stamp.length)
            }) && self.stamp.still_current()
    }
}


/// Durable factual receipt written only after the candidate was atomically
/// published, the installed bytes matched the official asset, and the
/// existing installed-component record was saved. No argv/URL/Cookie data.
/// Keep only the last transition: no inferred chains or manual-update proof.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub(super) struct PublicationReceipt {
    previous_stamp: FileStamp,
    previous: PassiveYtDlpRelease,
    installed: ReplayProof,
}

impl PublicationReceipt {
    fn proof_for(&self, event: &PassiveUseEvent, state: &PassiveYtDlpState) -> Option<ReplayProof> {
        let failed_hash = event.failed_sha256.as_deref()?;
        let proof = &self.installed;
        if event.stamp != self.previous_stamp || event.generation != proof.generation
            || state.enable_generation != proof.generation
            || !self.previous.matches_bytes(failed_hash, event.stamp.length)
            || !proof.release.strictly_newer_than(&self.previous)
            || proof.stamp == self.previous_stamp
            || proof.stamp.canonical_path != self.previous_stamp.canonical_path
            || state.verified_stamp.as_ref() != Some(&proof.stamp)
            || state.verified_local.as_ref() != Some(&proof.release)
            || !report_agrees_with(report_for(state, &proof.stamp), &proof.release)
        { return None; }
        Some(proof.clone())
    }
}

/// Join only a confirmed transition from the exact failed bytes. The spawn
/// boundary will independently recheck the new bytes and original command.
/// Do not treat an arbitrary changed executable or cached remote tag as proof.
fn joined_publication(event: &PassiveUseEvent) -> Option<ReplayProof> {
    if event.stamp.still_current() { return None; }
    let state = read_state()?;
    let proof = state.last_publication.as_ref()?.proof_for(event, &state)?;
    let digest = current_digest(&proof.stamp)?;
    (proof.release.matches_bytes(&digest, proof.stamp.length)
        && live_generation_enabled(proof.generation)).then_some(proof)
}

/// Conservative positive evidence from the real yt-dlp stderr, not a generic
/// nonzero exit or a humanized UI error. Unknown diagnostics keep the original
/// failure path. Never replay partially returned metadata.
pub(super) fn matches_reviewed_extraction_failure(stdout: &[u8], stderr: &[u8]) -> bool {
    if !stdout.iter().all(u8::is_ascii_whitespace) { return false; }
    let Ok(stderr) = std::str::from_utf8(stderr) else { return false; };
    // Strong Cookie/authentication instructions still take priority even
    // when emitted as a separate warning/continuation by an extractor.
    let lower = stderr.to_ascii_lowercase();
    if ["sign in to confirm", "use --cookies-from-browser", "use --cookies for the authentication",
        "cookies are required", "cookie database is locked"].iter().any(|&marker| lower.contains(marker)) {
        return false;
    }
    let mut errors = stderr.lines().map(str::trim).filter(|line| line.starts_with("ERROR:"));
    let Some(error) = errors.next() else { return false; };
    if errors.next().is_some() { return false; }
    let Some(site_error) = error.strip_prefix("ERROR: [") else { return false; };
    let Some((site, detail)) = site_error.split_once("] ") else { return false; };
    if site.is_empty() || !site.bytes().all(|byte| byte.is_ascii_alphanumeric() || b"_:-".contains(&byte)) {
        return false;
    }
    // yt-dlp extractor diagnostics normally include an extractor id and a
    // video identifier. Only accept explicit extraction-failure wording;
    // the proof of old official bytes is still a separate requirement.
    let Some((id, detail)) = detail.split_once(": ") else { return false; };
    if id.trim().is_empty() { return false; }
    let detail = detail.to_ascii_lowercase();
    if !detail.starts_with("unable to extract ") && !detail.starts_with("failed to extract ") {
        return false;
    }
    // Only classify the actual ERROR detail, not the video ID, extractor
    // name, unrelated WARNING/progress text or the generic report footer.
    // "player configuration" and identifiers containing 403/429 are not
    // configuration/HTTP failures. Keep the positive extractor wording and
    // concrete exclusions for authentication, transport and local failures.
    let detail = detail.split("; please report this issue").next().unwrap_or(&detail);
    !["sign in", "sign-in", "log in", "login required", "login failed", "authentication",
        "password", "captcha", "not a bot", "cookie", "login", "http error", "http status", "http 403", "http 429",
        "status code 403", "status code 429", "403 forbidden", "429 too many requests",
        "network error", "network is unreachable", "connection refused", "connection reset",
        "connection aborted", "connection error", "timed out", "timeout", "proxy error",
        "proxy authentication", "certificate", "unavailable", "private video", "permission",
        "access denied", "unsupported url", "requested format", "no video formats", "no space",
        "disk full", "file not found", "no such file", "config file", "configuration file",
        "invalid configuration", "cancelled", "canceled", "interrupted", "ffmpeg",
        "javascript runtime", "age-restricted", "geo-restricted", "not available", "rate limit", "drm"]
        .iter().any(|&marker| detail.contains(marker))
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub(crate) enum MaintenanceResult {
    Skipped,
    Deferred,
    RemoteUnavailable,
    LocalUnverified,
    NoUpgrade,
    /// Trusted candidate recorded, but this check-only caller cannot publish.
    UpdatePending { previous: String, current: String },
    /// Only returned after strict publication, installed SHA-256 verification
    /// and durable provenance + installed record. The later recovery caller
    /// must separately prove the original failed analysis is safe to replay.
    Published { previous: String, current: String, proof: ReplayProof },
    /// Publication may have happened (e.g. post-commit verification/record
    /// failure). Never infer a retry authorization from this result.
    PublicationUnconfirmed,
}

fn now() -> Option<u64> {
    Some(SystemTime::now().duration_since(UNIX_EPOCH).ok()?.as_secs())
}

pub(super) fn live_managed_enabled() -> bool {
    passive_runtime_tools().is_some_and(|tools| selected_managed(&tools))
}

pub(super) fn live_generation_enabled(generation: u64) -> bool {
    passive_runtime_snapshot().is_some_and(|(tools, state)| {
        selected_managed(&tools) && state.enable_generation == generation
    })
}

fn selected_managed(tools: &ToolPaths) -> bool {
    dependency_tool_path_is_managed(DependencyTool::YtDlp, &tools.yt_dlp)
}

fn read_state() -> Option<PassiveYtDlpState> {
    PassiveYtDlpState::decode(read_runtime_passive_yt_dlp_state()?.as_ref())
}

/// Always merge the latest YAML under its existing writer transaction. Do not
/// overwrite newer observations made by another reader during network I/O.
fn edit_state(edit: impl FnOnce(&mut PassiveYtDlpState) -> bool) -> bool {
    try_update_runtime_passive_yt_dlp_state(|value| {
        let mut state = PassiveYtDlpState::decode(value)?;
        if !edit(&mut state) { return None; }
        serde_yaml::to_value(state).ok()
    })
}

fn edit_state_for_generation(generation: u64, edit: impl FnOnce(&mut PassiveYtDlpState) -> bool) -> bool {
    edit_state(|state| state.enable_generation == generation && edit(state))
}

fn report_for(state: &PassiveYtDlpState, stamp: &FileStamp) -> VersionReport {
    state.observation.as_ref()
        .filter(|obs| &obs.stamp == stamp && obs.has_well_formed_digest())
        .and_then(|obs| obs.report()).unwrap_or(VersionReport::Missing)
}

fn supported_report(report: VersionReport) -> bool {
    !matches!(report, VersionReport::Unsupported | VersionReport::Conflicting)
}

fn report_agrees_with(report: VersionReport, proof: &PassiveYtDlpRelease) -> bool {
    match report {
        VersionReport::Missing => proof.version().is_some(),
        VersionReport::Stable(version) => proof.version() == Some(version),
        _ => false,
    }
}

fn fresh_remote(state: &PassiveYtDlpState, at: u64) -> Option<PassiveYtDlpRelease> {
    let age = at.checked_sub(state.remote_times.last_success_unix?)?;
    if age >= NORMAL_CHECK_INTERVAL_SECS { return None; }
    let release = state.remote_release.as_ref()?;
    release.version()?;
    Some(release.clone())
}

fn interval_elapsed(at: u64, last: Option<u64>) -> bool {
    last.and_then(|stamp| at.checked_sub(stamp)).is_none_or(|age| age >= FAILURE_CHECK_INTERVAL_SECS)
}

/// A ready marker bypasses only the acquisition interval. The installer
/// must still prove the cached asset, and cannot transfer while rate-limited.
fn install_due(state: &PassiveYtDlpState, remote: &PassiveYtDlpRelease, at: u64) -> bool {
    interval_elapsed(at, state.last_install_attempt_unix)
        || state.ready_install_release.as_ref() == Some(remote)
}

fn authorization_due(state: &PassiveYtDlpState, at: u64) -> bool {
    interval_elapsed(at, state.last_authorization_attempt_unix)
        && (state.last_authorization_attempt_unix.is_some_and(|last| last > at)
            || state.authorization_retry_not_before_unix.is_none_or(|deadline| at >= deadline))
        && (state.remote_times.last_attempt_unix.is_some_and(|last| last > at)
            || state.remote_times.retry_not_before_unix.is_none_or(|deadline| at >= deadline))
}

fn current_digest(stamp: &FileStamp) -> Option<String> {
    // Reacquire a shared lease only to verify the exact local bytes. Do not
    // retain it during a remote request or promote it to an exclusive lock.
    let command = Command::new(&stamp.canonical_path);
    let _reader = ManagedYtDlpUse::acquire_for_command(&command).ok()??;
    if !stamp.still_current() { return None; }
    let digest = sha256_hex_file(&stamp.canonical_path).ok()?;
    stamp.still_current().then_some(digest)
}

fn trusted_release(state: &PassiveYtDlpState, stamp: &FileStamp, digest: &str) -> Option<PassiveYtDlpRelease> {
    let proof = state.verified_local.as_ref()?;
    if !proof.matches_bytes(digest, stamp.length) { return None; }
    report_agrees_with(report_for(state, stamp), proof).then(|| proof.clone())
}

fn observed_version(state: &PassiveYtDlpState, stamp: &FileStamp, digest: &str) -> Option<YtDlpVersion> {
    let observation = state.observation.as_ref()?;
    if &observation.stamp != stamp || !observation.observed_sha256.eq_ignore_ascii_case(digest) { return None; }
    match observation.report()? {
        VersionReport::Stable(version) => Some(version),
        _ => None,
    }
}

fn cached_failure_hint(state: &PassiveYtDlpState, stamp: &FileStamp, digest: &str) -> Option<YtDlpVersion> {
    let probe = state.failure_version_probe.as_ref()?;
    if &probe.stamp != stamp || !probe.sha256.eq_ignore_ascii_case(digest) { return None; }
    YtDlpVersion::parse(probe.tag.as_deref()?)
}

fn failure_probe_due(state: &PassiveYtDlpState, stamp: &FileStamp, digest: &str, at: u64) -> bool {
    state.failure_version_probe.as_ref().is_none_or(|probe| {
        &probe.stamp != stamp || !probe.sha256.eq_ignore_ascii_case(digest)
            || (probe.tag.as_deref().and_then(YtDlpVersion::parse).is_none()
                && interval_elapsed(at, Some(probe.attempted_at_unix)))
    })
}

/// Called under the existing component action claim, with NO child use
/// lease or cache gate held by the caller. Persist the attempt before spawn.
/// The existing tracked version probe has no passive trigger. The numeric
/// hint cannot authorize installation without exact official asset matching.
fn failure_version_hint(
    state: &PassiveYtDlpState, stamp: &FileStamp, digest: &str, tools: &ToolPaths,
    generation: u64, permitted: &impl Fn() -> bool,
) -> Option<YtDlpVersion> {
    if let Some(hint) = cached_failure_hint(state, stamp, digest) { return Some(hint); }
    let at = now()?;
    if !permitted() || !failure_probe_due(state, stamp, digest, at) { return None; }
    let claim = FailureVersionProbe {
        stamp: stamp.clone(), sha256: digest.to_owned(), attempted_at_unix: at, tag: None,
    };
    if !edit_state_for_generation(generation, |latest| {
        if report_for(latest, stamp) != VersionReport::Missing
            || !failure_probe_due(latest, stamp, digest, at) { return false; }
        latest.failure_version_probe = Some(claim.clone());
        true
    }) || !permitted() { return None; }
    let cache_root = tools.effective_cache_root();
    let tag = super::component_update::probe_passive_yt_dlp_version(
        &stamp.canonical_path, &cache_root, permitted,
    )?;
    let hint = YtDlpVersion::parse(&tag)?;
    if !permitted() || current_digest(stamp).as_deref() != Some(digest) { return None; }
    if !edit_state_for_generation(generation, |latest| {
        if latest.failure_version_probe.as_ref() != Some(&claim)
            || report_for(latest, stamp) != VersionReport::Missing { return false; }
        latest.failure_version_probe = Some(FailureVersionProbe {
            tag: Some(hint.canonical_tag()), ..claim.clone()
        });
        true
    }) { return None; }
    Some(hint)
}

fn remember_local(proof: &PassiveYtDlpRelease, stamp: &FileStamp, generation: u64) -> bool {
    if read_state().is_some_and(|state| state.enable_generation == generation && state.verified_local.as_ref() == Some(proof)
        && state.verified_stamp.as_ref() == Some(stamp)
        && report_agrees_with(report_for(&state, stamp), proof)) { return stamp.still_current(); }
    edit_state_for_generation(generation, |state| {
        if !stamp.still_current() || !report_agrees_with(report_for(state, stamp), proof) { return false; }
        state.verified_local = Some(proof.clone());
        state.verified_stamp = Some(stamp.clone());
        true
    })
}

/// Durable Native Host event. The random ID is an internal work ticket, not
/// authorization to install or replay. Only the actual completed request
/// produces it; the helper rechecks the same managed executable and live YAML.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub(super) struct NativePendingUse {
    id: String,
    stamp: FileStamp,
    #[serde(default)]
    generation: u64,
    // Older check-only tickets were queued before the terminal flush. They
    // cannot be promoted to a publication ticket without a new accepted use.
    #[serde(default)]
    terminal_accepted: bool,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    failed_sha256: Option<String>,
}

impl NativePendingUse {
    fn outcome(&self) -> UseOutcome {
        if self.failed_sha256.is_some() { UseOutcome::ExtractionFailed } else { UseOutcome::Success }
    }
    fn same_use(&self, other: &Self) -> bool {
        self.terminal_accepted && other.terminal_accepted && self.generation == other.generation && self.stamp == other.stamp && self.failed_sha256 == other.failed_sha256
    }
    fn event(&self) -> PassiveUseEvent {
        PassiveUseEvent { stamp: self.stamp.clone(), generation: self.generation, failed_sha256: self.failed_sha256.clone(), failed_command: None }
    }
}

fn native_check_due(state: &PassiveYtDlpState, pending: &NativePendingUse, at: u64) -> bool {
    if !pending.terminal_accepted || state.enable_generation != pending.generation { return false; }
    let report = report_for(state, &pending.stamp);
    if !supported_report(report) { return false; }
    if state.remote_times.remote_due(at, pending.outcome()) { return true; }
    let Some(remote) = fresh_remote(state, at) else { return false; };
    // A previously authenticated newer candidate is actionable even before
    // the next metadata query. Respect the install attempt floor, but do not
    // confuse a fresh remote cache with an already installed release.
    if state.verified_stamp.as_ref() == Some(&pending.stamp) {
        if let Some(local) = state.verified_local.as_ref().filter(|local| report_agrees_with(report, local)) {
            return remote.strictly_newer_than(local) && install_due(state, &remote, at);
        }
    }
    let hint = match report {
        VersionReport::Stable(version) => Some(version),
        VersionReport::Missing => state.failure_version_probe.as_ref()
            .filter(|probe| probe.stamp == pending.stamp
                && pending.failed_sha256.as_ref().is_none_or(|hash| hash == &probe.sha256))
            .and_then(|probe| probe.tag.as_deref()).and_then(YtDlpVersion::parse),
        _ => None,
    };
    if let Some(hint) = hint {
        return remote.version() == Some(hint) || authorization_due(state, at);
    }
    pending.failed_sha256.as_deref().is_some_and(|hash| failure_probe_due(state, &pending.stamp, hash, at))
}

/// Submit only an actual, accepted request result. One slot per installation,
/// preserve a same-executable failure over a later success, and never hold a
/// config lock during process creation or maintenance. An unavailable writer
/// defers work without delaying or changing the browser result.
pub(super) fn queue_native_check(event: PassiveUseEvent, outcome: UseOutcome) -> Option<String> {
    if !matches!(outcome, UseOutcome::Success | UseOutcome::ExtractionFailed)
        || (outcome == UseOutcome::ExtractionFailed) != event.failed_sha256.is_some()
        || !live_generation_enabled(event.generation) || !event.stamp.still_current()
    { return None; }
    let at = now()?;
    let mut candidate = NativePendingUse {
        id: String::new(),
        stamp: event.stamp, generation: event.generation, terminal_accepted: true, failed_sha256: event.failed_sha256,
    };
    // Common fresh-cache case: no YAML writer, random ID or helper process.
    // Re-evaluate under the transaction if there is actually work to submit.
    let preview = read_state()?;
    let preview_candidate = preview.native_pending.as_ref().filter(|old| {
        old.terminal_accepted && old.generation == candidate.generation && old.stamp == candidate.stamp && old.failed_sha256.is_some() && candidate.failed_sha256.is_none()
    }).unwrap_or(&candidate);
    let preview_due = native_check_due(&preview, preview_candidate, at);
    // A genuine failure during provider backoff must survive the short Host
    // lifetime. Keep that evidence for the next real use once the interval is
    // eligible; an ordinary fresh-cache success needs no durable new ticket.
    let retain_failure = preview_candidate.failed_sha256.is_some()
        && supported_report(report_for(&preview, &preview_candidate.stamp));
    if !preview_due && (!retain_failure || preview.native_pending.as_ref()
        .is_some_and(|old| old.same_use(preview_candidate))) { return None; }
    candidate.id = super::app_update_files::random_update_id().ok()?;
    // Drop the original command here; no serialized request or replay data.
    let mut launch = None;
    let mut already_durable = false;
    let generation = candidate.generation;
    let changed = edit_state_for_generation(generation, |state| {
        if let Some(old) = state.native_pending.as_ref().filter(|old| old.terminal_accepted && old.generation == generation && old.stamp == candidate.stamp) {
            if old.failed_sha256.is_some() && candidate.failed_sha256.is_none() || old.same_use(&candidate) {
                candidate = old.clone();
                already_durable = true;
            }
        }
        if !supported_report(report_for(state, &candidate.stamp)) { return false; }
        let due = native_check_due(state, &candidate, at);
        if !due && candidate.failed_sha256.is_none() { return false; }
        if due { launch = Some(candidate.id.clone()); }
        if already_durable { return false; }
        state.native_pending = Some(candidate);
        true
    });
    if changed || already_durable { launch } else { None }
}

/// Cheap owner-side admission using the same due policy as Native Host.
/// No network/hash/write or worker launch on a fresh, settled version.
/// A valid pending Host ticket also gives a real desktop use a chance to
/// finish an interrupted handoff. The core still revalidates live state.
pub(super) fn desktop_check_due(event: &PassiveUseEvent, outcome: UseOutcome) -> bool {
    let Some((tools, state)) = passive_runtime_snapshot() else { return false; };
    if !selected_managed(&tools) || state.enable_generation != event.generation { return false; }
    let Some(at) = now() else { return false; };
    let candidate = NativePendingUse {
        id: String::new(), stamp: event.stamp.clone(), generation: event.generation,
        terminal_accepted: true, failed_sha256: if outcome == UseOutcome::ExtractionFailed {
            event.failed_sha256.clone()
        } else { None },
    };
    native_check_due(&state, &candidate, at) || state.native_pending.as_ref().is_some_and(|pending| {
        pending.stamp == event.stamp && native_check_due(&state, pending, at)
    })
}

pub(super) fn native_pending_ticket() -> Option<String> {
    let state = read_state()?;
    let pending = state.native_pending.as_ref()?;
    if !pending.stamp.still_current() || !native_check_due(&state, pending, now()?) { return None; }
    Some(pending.id.clone())
}

/// The one-shot helper (or an already active desktop owner) consumes exactly
/// one durable ticket. The existing component action lock is the cross-process
/// maintenance claim; if busy or interrupted, keep the work for another use.
/// No polling, startup sweep, restart loop, or serialized command execution.
pub(super) fn check_native_pending(ticket: &str, cancelled: impl Fn() -> bool) {
    let Some(state) = read_state() else { return; };
    let generation = state.enable_generation;
    let Some(pending) = state.native_pending.filter(|pending| pending.id == ticket && pending.terminal_accepted && pending.generation == generation) else { return; };
    if cancelled() { return; }
    if !pending.stamp.still_current() {
        let _ = edit_state(|state| {
            if !state.native_pending.as_ref().is_some_and(|p| p.id == ticket) { return false; }
            state.native_pending = None;
            true
        });
        return;
    }
    let stopped = || cancelled() || !read_state().is_some_and(|state| {
        state.enable_generation == generation && state.native_pending.as_ref().is_some_and(|p| p.id == ticket && p.terminal_accepted)
    });
    let result = maintain_after_use(pending.event(), pending.outcome(), &stopped);
    if stopped() { return; }
    // In particular Deferred/RemoteUnavailable/LocalUnverified may reflect
    // transient contention, backoff or an interrupted provenance request.
    // A later legitimate use decides whether there is now actionable work.
    if matches!(result, MaintenanceResult::NoUpgrade | MaintenanceResult::Published { .. }) {
        let _ = edit_state(|state| {
            if !state.native_pending.as_ref().is_some_and(|p| p.id == ticket) { return false; }
            state.native_pending = None;
            true
        });
    }
}

/// Synchronous core for a caller-owned maintenance operation. Publication
/// requires the final live generation/configuration and short writer gate.
/// This API never runs --version on ordinary success. A genuine extraction
/// failure can establish a separate numeric hint, which still must match the
/// official release bytes before publishing.
/// `cancelled` also covers a disconnected/closing owning task.
pub(crate) fn maintain_after_use(
    event: PassiveUseEvent,
    outcome: UseOutcome,
    cancelled: impl Fn() -> bool,
) -> MaintenanceResult {
    maintain_after_use_mode(event, outcome, cancelled, true, None)
}

/// Only an accepted, unstreamed failed analysis may join an in-flight update.
/// The normal background path remains nonblocking. Give contention a bounded
/// wait budget (not a deadline for network I/O of a recovery we actually own).
/// Retry admission remains single-use and separate from this proof discovery.
pub(super) fn recover_after_use(
    event: PassiveUseEvent, cancelled: impl Fn() -> bool,
) -> Option<ReplayProof> {
    event.failed_sha256.as_ref()?;
    let stopped = || cancelled() || !live_generation_enabled(event.generation);
    if stopped() { return None; }
    // Preserve the original conservative report gate even when another
    // component action is busy. An unsupported old producer cannot join.
    if event.stamp.still_current() {
        let state = read_state()?;
        if !supported_report(report_for(&state, &event.stamp)) { return None; }
    }
    let deadline = Instant::now() + Duration::from_secs(30);
    // At most two actual action-release waits. A competing new owner may win
    // the claim after release; no indefinite contention/retry loop.
    for handoff in 0..=2 {
        if stopped() { return None; }
        if let Some(proof) = joined_publication(&event) {
            return (!stopped()).then_some(proof);
        }
        if Instant::now() >= deadline { return None; }
        match try_recovery_action().ok()? {
            ActionAdmission::Acquired(action) => {
                // The publisher may have committed between the earlier receipt
                // read and acquisition. Recheck before operating on old bytes.
                if let Some(proof) = joined_publication(&event) {
                    return (!stopped()).then_some(proof);
                }
                let result = maintain_after_use_mode(event.clone(), UseOutcome::ExtractionFailed,
                    &stopped, true, Some(&action));
                return match result {
                    MaintenanceResult::Published { proof, .. } if !stopped() => Some(proof),
                    _ => None,
                };
            }
            ActionAdmission::Busy(busy) if handoff < 2 => {
                if !wait_for_component_action(busy, deadline, &stopped) {
                    // A publication might have finished just as the bounded
                    // wait expired. Check the factual receipt once, no new wait.
                    return if stopped() { None } else { joined_publication(&event) };
                }
            }
            ActionAdmission::Busy(_) => return None,
        }
    }
    None
}

/// Read-only maintenance entry retained for isolated policy/regression tests.
pub(super) fn check_after_use(event: PassiveUseEvent, outcome: UseOutcome, cancelled: impl Fn() -> bool) -> MaintenanceResult {
    maintain_after_use_mode(event, outcome, cancelled, false, None)
}

fn maintain_after_use_mode(
    event: PassiveUseEvent,
    outcome: UseOutcome,
    cancelled: impl Fn() -> bool,
    allow_publish: bool,
    held_action: Option<&std::fs::File>,
) -> MaintenanceResult {
    use MaintenanceResult::*;
    if !matches!(outcome, UseOutcome::Success | UseOutcome::ExtractionFailed) || cancelled() {
        return Skipped;
    }
    let stamp = event.stamp;
    let generation = event.generation;
    let failed_sha256 = event.failed_sha256;
    if (outcome == UseOutcome::ExtractionFailed) != failed_sha256.is_some() { return Skipped; }
    let permitted = || !cancelled() && stamp.still_current()
        && live_generation_enabled(generation);
    if !permitted() { return Skipped; }
    let Some(initial) = read_state() else { return Skipped; };
    let Some(at) = now() else { return Skipped; };
    if initial.enable_generation != generation { return Skipped; }
    if !supported_report(report_for(&initial, &stamp)) { return LocalUnverified; }
    if outcome == UseOutcome::Success && !initial.remote_times.remote_due(at, outcome) {
        let Some(remote) = fresh_remote(&initial, at) else { return Deferred; };
        // Cached proof+stamp avoids rehashing on every ordinary use if no
        // strictly newer candidate exists. This fast path never publishes.
        if initial.verified_stamp.as_ref() == Some(&stamp) && initial.verified_local.as_ref()
            .is_some_and(|old| old.version().is_some() && !remote.strictly_newer_than(old))
        { return NoUpgrade; }
        if initial.verified_stamp.as_ref() == Some(&stamp) {
            if !allow_publish {
                if let Some(old) = initial.verified_local.as_ref().filter(|old| {
                    report_agrees_with(report_for(&initial, &stamp), old)
                        && remote.strictly_newer_than(old)
                }) {
                    return UpdatePending { previous: old.tag().to_owned(), current: remote.tag().to_owned() };
                }
            } else if !install_due(&initial, &remote, at) { return Deferred; }
        }
    }
    // A real OS lock coalesces GUI/Host/manual actions. No durable in-flight
    // boolean that stays stuck after a crashed owner. Ordinary use does not
    // wait on this claim. Re-read state/preferences after acquiring it.
    let _action = if held_action.is_some() {
        None // recovery owns the same action lock through this entire call
    } else {
        let Ok(action) = try_component_update_access() else { return Deferred; };
        Some(action)
    };
    if !permitted() { return Skipped; }
    let Some(tools) = passive_runtime_tools().filter(selected_managed) else { return Skipped; };
    let proxy = tools.effective_proxy_url();
    if let Some(expected) = failed_sha256.as_deref() {
        if current_digest(&stamp).as_deref() != Some(expected) { return LocalUnverified; }
    }
    let Some(mut state) = read_state() else { return Deferred; };
    let Some(at) = now() else { return Deferred; };
    if !supported_report(report_for(&state, &stamp)) { return LocalUnverified; }
    let remote = if state.remote_times.remote_due(at, outcome) {
        // Persist the attempt BEFORE I/O. Host/process death or cancellation
        // cannot masquerade as a successful check or cause a retry storm.
        if !edit_state_for_generation(generation, |latest| {
            if !latest.remote_times.remote_due(at, outcome) { return false; }
            latest.remote_times.record_attempt(at);
            true
        }) { return Deferred; }
        if !permitted() { return Skipped; }
        let remote = match fetch_passive_yt_dlp_release(None, proxy) {
            Ok(remote) => remote,
            Err(error) => {
                let _ = edit_state_for_generation(generation, |latest| {
                    latest.remote_times.record_failure(now().unwrap_or(at), error.retry_not_before_unix);
                    true
                });
                return RemoteUnavailable;
            }
        };
        if !edit_state_for_generation(generation, |latest| {
            latest.remote_release = Some(remote.clone());
            latest.remote_times.record_success(now().unwrap_or(at));
            true
        }) { return Deferred; }
        remote
    } else {
        let Some(remote) = fresh_remote(&state, at) else { return Deferred; };
        remote
    };
    if !permitted() { return Skipped; }
    let Some(latest) = read_state() else { return Deferred; };
    state = latest;
    if !supported_report(report_for(&state, &stamp)) { return LocalUnverified; }
    // Ordinary non-JSON success cannot launch a probe. The only new hint
    // source is a durably claimed failure-only probe, separately from JSON.
    if state.verified_local.is_none() && report_for(&state, &stamp) == VersionReport::Missing
        && state.failure_version_probe.is_none() && outcome != UseOutcome::ExtractionFailed {
        return LocalUnverified;
    }
    let Some(digest) = current_digest(&stamp) else { return LocalUnverified; };
    if failed_sha256.as_deref().is_some_and(|expected| expected != digest.as_str()) {
        return LocalUnverified;
    }
    let local = if let Some(proof) = trusted_release(&state, &stamp, &digest) {
        proof
    } else {
        let hint = match report_for(&state, &stamp) {
            VersionReport::Stable(_) => observed_version(&state, &stamp, &digest),
            VersionReport::Missing => cached_failure_hint(&state, &stamp, &digest).or_else(|| {
                if outcome != UseOutcome::ExtractionFailed { return None; }
                failure_version_hint(&state, &stamp, &digest, &tools, generation, &permitted)
            }),
            _ => None,
        };
        let Some(hint) = hint else { return LocalUnverified; };
        let proof = if remote.version() == Some(hint) {
            remote.clone()
        } else {
            let Some(at) = now() else { return Deferred; };
            if !authorization_due(&state, at) || !edit_state_for_generation(generation, |latest| {
                if !authorization_due(latest, at) { return false; }
                latest.last_authorization_attempt_unix = Some(at);
                latest.authorization_retry_not_before_unix = Some(at.saturating_add(FAILURE_CHECK_INTERVAL_SECS));
                true
            }) { return Deferred; }
            if !permitted() { return Skipped; }
            match fetch_passive_yt_dlp_release(Some(hint), proxy) {
                Ok(proof) => proof,
                Err(error) => {
                    let _ = edit_state_for_generation(generation, |latest| {
                        let failed_at = now().unwrap_or(at);
                        latest.authorization_retry_not_before_unix = Some(failed_at
                            .saturating_add(FAILURE_CHECK_INTERVAL_SECS).max(error.retry_not_before_unix.unwrap_or(0)));
                        // The same provider serves both current and historical
                        // release metadata. Honor an explicit provider limit
                        // across both operations, without erasing a valid cache.
                        if error.retry_not_before_unix.is_some() {
                            latest.remote_times.record_failure(failed_at, error.retry_not_before_unix);
                        }
                        true
                    });
                    return LocalUnverified;
                }
            }
        };
        // _version is never source authentication: the exact local file must
        // equal the official release's named Windows asset byte-for-byte.
        if !proof.matches_bytes(&digest, stamp.length) { return LocalUnverified; }
        proof
    };
    if !permitted() || !remember_local(&local, &stamp, generation) { return Deferred; }
    if !remote.strictly_newer_than(&local) { return NoUpgrade; }
    if !allow_publish {
        return UpdatePending { previous: local.tag().to_owned(), current: remote.tag().to_owned() };
    }
    let Some(at) = now() else { return Deferred; };
    let Some(latest) = read_state() else { return Deferred; };
    if !install_due(&latest, &remote, at) { return Deferred; }
    let allow_download = interval_elapsed(at, latest.last_install_attempt_unix);
    // This is only a nonblocking idle preflight, not authority to replace.
    // Normal users may enter immediately afterwards. The real publish has its
    // own exclusive admission and will safely defer on a race.
    match ManagedYtDlpPublication::try_acquire() {
        Ok(idle) => drop(idle),
        Err(_) => return Deferred,
    }
    if !permitted() { return Deferred; }
    if allow_download {
        // Durable claim before any network transfer or candidate preparation.
        // Clear the old ready marker only as part of the new attempt.
        if !edit_state_for_generation(generation, |latest| {
            if !interval_elapsed(at, latest.last_install_attempt_unix) { return false; }
            latest.last_install_attempt_unix = Some(at);
            latest.ready_install_release = None;
            true
        }) { return Deferred; }
    } else if !read_state().is_some_and(|state| state.enable_generation == generation
        && state.ready_install_release.as_ref() == Some(&remote)) { return Deferred; }
    let cache_root = tools.effective_cache_root();
    let result = install_passive_yt_dlp_release(&local, &remote, proxy, &cache_root, allow_download, &permitted, || {
        // Under exclusive publication, recheck the exact old bytes, not just
        // a path, version string, FNV fingerprint or cached filesystem stamp.
        if !permitted() || !local.matches_bytes(&sha256_hex_file(&stamp.canonical_path)?, stamp.length) {
            return Err("Passive yt-dlp publication authorization changed".into());
        }
        // Hash first. Only the short final admission/rename holds the close
        // gate and config transaction. Lock acquisition never waits on YAML.
        let close_gate = super::passive_use_events::try_publication_admission()
            .ok_or("Passive yt-dlp publication deferred during shutdown")?;
        let config = try_passive_publication_config().ok_or("Passive yt-dlp settings changed or are busy")?;
        let latest = &config.state;
        if cancelled() || !stamp.still_current() || !selected_managed(&config.tools)
            || latest.enable_generation != generation
            || !report_agrees_with(report_for(latest, &stamp), &local)
            || now().and_then(|at| fresh_remote(latest, at)).as_ref() != Some(&remote)
            || latest.verified_local.as_ref() != Some(&local)
        { return Err("Passive yt-dlp publication authorization changed".into()); }
        // StagedYtDlp::publish retains both guards until rename completes.
        Ok((close_gate, config))
    });
    let clear_ready = || {
        let _ = edit_state_for_generation(generation, |state| {
            if state.ready_install_release.as_ref() != Some(&remote) { return false; }
            state.ready_install_release = None;
            true
        });
    };
    let published = match result {
        Ok(published) => { clear_ready(); published }
        Err(PassiveInstallFailure::PublicationBusy(message)) => {
            // The verified transfer and candidate preparation both finished.
            // A sharing/reader collision is not a network failure. A later
            // actual use may retry using only the authenticated cached asset.
            eprintln!("[passive-yt-dlp] {message}");
            if permitted() {
                let _ = edit_state_for_generation(generation, |state| {
                    state.ready_install_release = Some(remote.clone());
                    true
                });
            }
            return Deferred;
        }
        Err(PassiveInstallFailure::CachedAssetUnavailable) => {
            clear_ready();
            return Deferred;
        }
        Err(PassiveInstallFailure::BeforeCommit(message)) => {
            clear_ready();
            eprintln!("[passive-yt-dlp] update not published: {message}");
            return Deferred;
        }
        Err(PassiveInstallFailure::AfterCommit(message)) => {
            clear_ready();
            eprintln!("[passive-yt-dlp] {message}");
            return PublicationUnconfirmed;
        }
    };
    // Publisher already verified the installed SHA-256 while the action lock
    // excludes other cooperating publishers. The old event is now obsolete.
    let new_stamp = FileStamp::capture(&stamp.canonical_path).filter(|new_stamp| {
        current_digest(new_stamp).is_some_and(|new_digest| remote.matches_bytes(&new_digest, new_stamp.length))
    });
    let Some(new_stamp) = new_stamp else { return PublicationUnconfirmed; };
    if !published.installed_record_saved || YtDlpVersion::parse(&published.version) != remote.version() {
        // Keep factual local provenance if possible, but do not authorize a
        // joined or original replay from an unconfirmed installed record.
        let _ = remember_local(&remote, &new_stamp, generation);
        return PublicationUnconfirmed;
    }
    let proof = ReplayProof { stamp: new_stamp, generation, release: remote };
    let receipt = PublicationReceipt { previous_stamp: stamp, previous: local, installed: proof.clone() };
    // Publish provenance and the one exact old->new transition together.
    // The same component action guard is still held. No receipt for a failed
    // rename, failed installed record, different generation or bad bytes.
    if !edit_state_for_generation(generation, |state| {
        if !proof.stamp.still_current() || !report_agrees_with(report_for(state, &proof.stamp), &proof.release) {
            return false;
        }
        state.verified_local = Some(proof.release.clone());
        state.verified_stamp = Some(proof.stamp.clone());
        state.last_publication = Some(receipt.clone());
        true
    }) { return PublicationUnconfirmed; }
    Published {
        previous: receipt.previous.tag().to_owned(), current: published.version, proof,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn replay_snapshot_requires_same_program_args_environment_and_label() {
        let mut command = Command::new("yt-dlp.exe");
        command.args(["--ignore-config", "--dump-single-json", "https://example.invalid/video"])
            .env("TEMP", "fixture");
        let snapshot = AnalysisCommand::capture(&command, "yt-dlp analyze").unwrap();
        assert!(snapshot.matches(&command, "yt-dlp analyze"));
        assert!(!snapshot.matches(&command, "yt-dlp source probe"));
        command.env("TEMP", "changed");
        assert!(!snapshot.matches(&command, "yt-dlp analyze"));
        command.env("TEMP", "fixture").arg("--no-playlist");
        assert!(!snapshot.matches(&command, "yt-dlp analyze"));
        assert!(AnalysisCommand::capture(&command, "yt-dlp download").is_none());
        assert!(!format!("{snapshot:?}").contains("example.invalid"));
    }

    #[test]
    fn receipt_requires_exact_failed_transition_and_live_generation() {
        fn release(tag: &str, size: u64, hash: &str) -> PassiveYtDlpRelease {
            serde_yaml::from_str(&format!("tag: '{tag}'\nasset_id: 1\nasset_size: {size}\nasset_updated_at: '{tag}'\nsha256: '{hash}'\n")).unwrap()
        }
        let old = release("2026.11.23", 12, &"a".repeat(64));
        let new = release("2026.11.24", 13, &"b".repeat(64));
        let old_stamp: FileStamp = serde_yaml::from_str("canonical_path: C:/test/yt-dlp.exe\nlength: 12\nmodified: [10, 0]\ncreated: null\n").unwrap();
        let new_stamp: FileStamp = serde_yaml::from_str("canonical_path: C:/test/yt-dlp.exe\nlength: 13\nmodified: [11, 0]\ncreated: null\n").unwrap();
        let proof = ReplayProof { stamp: new_stamp.clone(), generation: 7, release: new.clone() };
        let receipt = PublicationReceipt { previous_stamp: old_stamp.clone(), previous: old.clone(), installed: proof.clone() };
        let mut state = PassiveYtDlpState::default();
        state.enable_generation = 7;
        state.verified_stamp = Some(new_stamp.clone());
        state.verified_local = Some(new.clone());
        state.last_publication = Some(receipt.clone());
        let event = PassiveUseEvent { stamp: old_stamp, generation: 7,
            failed_sha256: Some("a".repeat(64)), failed_command: None };
        assert_eq!(receipt.proof_for(&event, &state), Some(proof.clone()));
        // Two distinct valid failed owners can use the same factual receipt.
        assert_eq!(receipt.proof_for(&event.clone(), &state), Some(proof.clone()));
        let serialized = serde_yaml::to_value(&state).unwrap();
        assert_eq!(PassiveYtDlpState::decode(Some(&serialized)).unwrap(), state);
        assert!(PassiveYtDlpState::decode(None).unwrap().last_publication.is_none());
        let mut bad_event = event.clone();
        bad_event.failed_sha256 = None;
        assert!(receipt.proof_for(&bad_event, &state).is_none());
        bad_event.failed_sha256 = Some("c".repeat(64));
        assert!(receipt.proof_for(&bad_event, &state).is_none());
        bad_event = event.clone();
        bad_event.stamp = new_stamp.clone();
        assert!(receipt.proof_for(&bad_event, &state).is_none());
        bad_event = event.clone();
        bad_event.generation = 6;
        assert!(receipt.proof_for(&bad_event, &state).is_none());
        state.enable_generation = 8;
        assert!(receipt.proof_for(&event, &state).is_none());
        state.enable_generation = 7;
        state.verified_local = Some(old.clone());
        assert!(receipt.proof_for(&event, &state).is_none());
        state.verified_local = Some(new);
        let mut bad_receipt = receipt.clone();
        bad_receipt.installed.release = old;
        assert!(bad_receipt.proof_for(&event, &state).is_none());
        bad_receipt = receipt;
        bad_receipt.installed.stamp.canonical_path = PathBuf::from("C:/other/yt-dlp.exe");
        assert!(bad_receipt.proof_for(&event, &state).is_none());
    }

    #[test]
    fn extraction_failure_requires_positive_evidence_and_no_output() {
        let broken = b"ERROR: [example] abc: Unable to extract title; please report this issue";
        assert!(matches_reviewed_extraction_failure(b"", broken));
        assert!(!matches_reviewed_extraction_failure(b"{\"entries\":[{}]}", broken));
        assert!(!matches_reviewed_extraction_failure(b"", b"ERROR: [youtube] abc: Sign in to confirm you're not a bot"));
        assert!(!matches_reviewed_extraction_failure(b"", b"ERROR: [example] abc: Unable to extract title: HTTP Error 403"));
        assert!(!matches_reviewed_extraction_failure(b"", b"ERROR: Unsupported URL"));
        assert!(!matches_reviewed_extraction_failure(b"", b"ERROR: [example] abc: Unable to extract title\nERROR: network timeout"));
        assert!(!matches_reviewed_extraction_failure(b"", b"ERROR: [example] abc: Requested format is not available"));
        assert!(matches_reviewed_extraction_failure(b"", b"WARNING: cookie was not supplied\nERROR: [example] id403429: Unable to extract player configuration; please report this issue"));
        assert!(matches_reviewed_extraction_failure(b"", b"ERROR: [example] id429: Failed to extract network ID"));
        assert!(!matches_reviewed_extraction_failure(b"", b"ERROR: [example] abc: Unable to extract title: HTTP Error 429"));
        assert!(!matches_reviewed_extraction_failure(b"", b"ERROR: [example] abc: Unable to extract title: cookies are required"));
        assert!(!matches_reviewed_extraction_failure(b"", b"ERROR: [example] abc: Unable to extract title: config file not found"));
        assert!(!matches_reviewed_extraction_failure(b"", b"ERROR: [example] abc: Unable to extract title: status code 403"));
    }

    #[test]
    fn failure_probe_is_bound_to_bytes_and_rate_limited() {
        // FileStamp is serialized in the real state. Use a fixture with no
        // real filesystem access for the pure admission policy only.
        let stamp: FileStamp = serde_yaml::from_str("canonical_path: C:/test/yt-dlp.exe\nlength: 100\nmodified: [10, 0]\ncreated: null\n").unwrap();
        let hash = "a".repeat(64);
        let mut state = PassiveYtDlpState::default();
        assert!(failure_probe_due(&state, &stamp, &hash, 100));
        state.failure_version_probe = Some(FailureVersionProbe {
            stamp: stamp.clone(), sha256: hash.clone(), attempted_at_unix: 100, tag: None,
        });
        assert!(!failure_probe_due(&state, &stamp, &hash, 3699));
        assert!(failure_probe_due(&state, &stamp, &hash, 3700));
        state.failure_version_probe.as_mut().unwrap().tag = Some("2026.11.23".to_owned());
        assert!(!failure_probe_due(&state, &stamp, &hash, 10000));
        assert!(cached_failure_hint(&state, &stamp, &hash).is_some());
        assert!(cached_failure_hint(&state, &stamp, &"b".repeat(64)).is_none());
        assert!(failure_probe_due(&state, &stamp, &"b".repeat(64), 100));
    }

    #[test]
    fn native_pending_rejects_legacy_and_disabled_generation() {
        let stamp: FileStamp = serde_yaml::from_str("canonical_path: C:/test/yt-dlp.exe\nlength: 100\nmodified: [10, 0]\ncreated: null\n").unwrap();
        let mut state = PassiveYtDlpState::default();
        let mut pending = NativePendingUse { id: "fixture".into(), stamp, generation: 0, terminal_accepted: false, failed_sha256: None };
        assert!(!native_check_due(&state, &pending, 100));
        pending.terminal_accepted = true;
        assert!(native_check_due(&state, &pending, 100));
        state.enable_generation = 1;
        assert!(!native_check_due(&state, &pending, 100));
    }

    #[test]
    fn publication_only_retry_is_bound_to_exact_release() {
        let candidate: PassiveYtDlpRelease = serde_yaml::from_str(&format!(
            "tag: '2026.11.23'\nasset_id: 1\nasset_size: 12\nasset_updated_at: '2026-11-23'\nsha256: '{}'\n", "a".repeat(64))).unwrap();
        let different: PassiveYtDlpRelease = serde_yaml::from_str(&format!(
            "tag: '2026.11.24'\nasset_id: 2\nasset_size: 13\nasset_updated_at: '2026-11-24'\nsha256: '{}'\n", "b".repeat(64))).unwrap();
        let mut state = PassiveYtDlpState::default();
        state.last_install_attempt_unix = Some(100);
        assert!(!install_due(&state, &candidate, 101));
        state.ready_install_release = Some(candidate.clone());
        assert!(install_due(&state, &candidate, 101));
        assert!(!install_due(&state, &different, 101));
        assert!(!interval_elapsed(101, state.last_install_attempt_unix));
        assert!(install_due(&state, &different, 3700));

        let stamp: FileStamp = serde_yaml::from_str("canonical_path: C:/test/yt-dlp.exe\nlength: 12\nmodified: [10, 0]\ncreated: null\n").unwrap();
        let pending = NativePendingUse { id: "fixture".into(), stamp: stamp.clone(),
            generation: 0, terminal_accepted: true, failed_sha256: None };
        state.verified_stamp = Some(stamp);
        state.verified_local = Some(candidate.clone());
        state.remote_times.record_attempt(100);
        state.remote_times.record_success(100);
        state.remote_release = Some(candidate);
        assert!(!native_check_due(&state, &pending, 101));
        state.remote_release = Some(different.clone());
        assert!(!native_check_due(&state, &pending, 101));
        state.ready_install_release = Some(different);
        assert!(native_check_due(&state, &pending, 101));
    }

    #[test]
    fn attempt_floor_and_provider_deadline() {
        let mut state = PassiveYtDlpState::default();
        assert!(authorization_due(&state, 10));
        state.last_authorization_attempt_unix = Some(10);
        state.authorization_retry_not_before_unix = Some(10000);
        assert!(!authorization_due(&state, 3610));
        assert!(authorization_due(&state, 10000));
        assert!(authorization_due(&state, 9));
        assert!(!interval_elapsed(3609, Some(10)));
        assert!(interval_elapsed(3610, Some(10)));
    }
}
