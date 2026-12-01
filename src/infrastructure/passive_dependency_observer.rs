//! Evidence collection for the existing captured-output yt-dlp analysis paths.
//!
//! Stage 2 deliberately records *provisional* local evidence only. A matching
//! filesystem stamp is an optimization for evidence collection, not executable
//! authentication, an executable-use lease, or permission to install anything.
//! The eventual installer must authenticate the current executable under the
//! shared use/update protocol and rehash it before authorizing replacement.
use std::ffi::OsStr;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::time::{SystemTime, UNIX_EPOCH};

use serde::{Deserialize, Serialize};
use serde_json::Value;

use super::config::{read_runtime_passive_yt_dlp_state, try_update_runtime_passive_yt_dlp_state};
use super::passive_dependency_update::{ExecutableIdentity, RemoteCheckTimes, VersionReport, YtDlpVersion};
use super::runtime_paths::cache_metadata_is_link;
use super::sha256::sha256_hex_file;
use super::tool_install::{DependencyTool, resolve_support_path};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum JsonMode {
    Single,
    Lines,
}

/// Limit the hook to verified production analysis commands, not every child
/// process with JSON output. Arbitrary custom config can load historical info
/// JSON or change the producer's output; leave such commands unobserved until
/// their configuration/provenance is explicitly supported.
fn eligible_mode(command: &Command, label: &str) -> Option<JsonMode> {
    let (mode, expected_flag) = match label {
        "yt-dlp analyze" | "yt-dlp source probe" => (JsonMode::Single, "--dump-single-json"),
        "yt-dlp playlist discovery" | "yt-dlp batch add" | "yt-dlp music flat update"
            | "yt-dlp music flat import" => (JsonMode::Lines, "--dump-json"),
        _ => return None,
    };
    let mut expected = false;
    let mut ignore_config = false;
    for arg in command.get_args() {
        if arg == OsStr::new(expected_flag) { expected = true; }
        if arg == OsStr::new("--ignore-config") { ignore_config = true; }
        let arg = arg.to_string_lossy();
        if arg.starts_with("--config-location") || arg.starts_with("--load-info")
            || arg.starts_with("--plugin-dir") || arg.starts_with("--no-ignore-config")
        {
            return None;
        }
        if (mode == JsonMode::Single && arg == "--dump-json")
            || (mode == JsonMode::Lines && arg == "--dump-single-json")
        {
            return None;
        }
    }
    (expected && ignore_config).then_some(mode)
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub(super) struct FileStamp {
    pub(super) canonical_path: PathBuf,
    pub(super) length: u64,
    modified: (u64, u32),
    created: Option<(u64, u32)>,
}

fn unix_stamp(time: SystemTime) -> Option<(u64, u32)> {
    let duration = time.duration_since(UNIX_EPOCH).ok()?;
    Some((duration.as_secs(), duration.subsec_nanos()))
}

fn same_path(left: &Path, right: &Path) -> bool {
    if cfg!(windows) {
        left.to_string_lossy().eq_ignore_ascii_case(&right.to_string_lossy())
    } else {
        left == right
    }
}

impl FileStamp {
    pub(super) fn capture(program: &Path) -> Option<Self> {
        // The real command must use an absolute selected path, never PATH or
        // a relative name that could resolve differently in a child cwd.
        if !program.is_absolute() { return None; }
        let selected = fs::symlink_metadata(program).ok()?;
        if !selected.is_file() || cache_metadata_is_link(&selected) { return None; }
        let default = resolve_support_path(DependencyTool::YtDlp.default_portable_path());
        let target = fs::symlink_metadata(&default).ok()?;
        if !target.is_file() || cache_metadata_is_link(&target) { return None; }
        let canonical_path = program.canonicalize().ok()?;
        let expected = default.canonicalize().ok()?;
        if !same_path(&canonical_path, &expected) { return None; }
        // Keep the expected spelling, so case differences do not invalidate
        // otherwise identical evidence on Windows.
        let metadata = fs::symlink_metadata(&expected).ok()?;
        if !metadata.is_file() || cache_metadata_is_link(&metadata) { return None; }
        Some(Self {
            canonical_path: expected,
            length: metadata.len(),
            modified: unix_stamp(metadata.modified().ok()?)?,
            created: metadata.created().ok().and_then(unix_stamp),
        })
    }

    pub(super) fn still_current(&self) -> bool {
        Self::capture(&self.canonical_path).as_ref() == Some(self)
    }
}

/// Deserialize only the producer's top-level field, skipping all media
/// formats and playlist metadata. Do not allocate a second full JSON tree,
/// recursively traverse entries, or change the actual command output.
#[derive(Deserialize)]
struct VersionEnvelope {
    #[serde(default, rename = "_version")]
    version: Option<Value>,
}

fn report_from_record(bytes: &[u8]) -> Option<VersionReport> {
    // Serde structs can also accept positional arrays. Only an actual
    // top-level info object is eligible for producer evidence.
    if bytes.iter().copied().find(|byte| !byte.is_ascii_whitespace()) != Some(b'{') {
        return None;
    }
    let envelope: VersionEnvelope = serde_json::from_slice(bytes).ok()?;
    Some(VersionReport::from_version_field(envelope.version.as_ref()))
}

fn report_from_stdout(mode: JsonMode, bytes: &[u8]) -> Option<VersionReport> {
    match mode {
        JsonMode::Single => report_from_record(bytes),
        JsonMode::Lines => {
            let mut report = VersionReport::Missing;
            for line in bytes.split(|byte| *byte == b'\n') {
                if line.iter().all(u8::is_ascii_whitespace) { continue; }
                // A malformed record is not a verified observation; do not
                // authorize an upgrade using only a convenient subset.
                report = report.merge(report_from_record(line)?);
            }
            Some(report)
        }
    }
}

/// Persist simple YAML mappings rather than trusting a deserialized enum with
/// unchecked version numbers. Every stable tag is parsed again on read.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "kind", content = "version", rename_all = "snake_case")]
enum StoredReport {
    Stable(String),
    Unsupported,
    Conflicting,
}

impl StoredReport {
    fn from_report(report: VersionReport) -> Option<Self> {
        Some(match report {
            VersionReport::Stable(version) => Self::Stable(version.canonical_tag()),
            VersionReport::Unsupported => Self::Unsupported,
            VersionReport::Conflicting => Self::Conflicting,
            VersionReport::Missing => return None,
        })
    }

    fn report(&self) -> Option<VersionReport> {
        Some(match self {
            Self::Stable(tag) => VersionReport::Stable(YtDlpVersion::parse(tag)?),
            Self::Unsupported => VersionReport::Unsupported,
            Self::Conflicting => VersionReport::Conflicting,
        })
    }
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub(super) struct StoredObservation {
    pub(super) stamp: FileStamp,
    /// Hash at collection time. A later authorization must recompute it, even
    /// if all metadata still matches. This field is NOT trusted provenance.
    pub(super) observed_sha256: String,
    report: StoredReport,
}

impl StoredObservation {
    pub(super) fn report(&self) -> Option<VersionReport> { self.report.report() }

    pub(super) fn has_well_formed_digest(&self) -> bool {
        ExecutableIdentity::from_verified_parts(
            self.stamp.canonical_path.clone(), &self.observed_sha256,
        ).is_some()
    }
}

/// A bare version probe is only a numeric hint, NEVER a stable JSON report
/// or official origin proof. Bind the attempt/result to the failed bytes.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub(super) struct FailureVersionProbe {
    pub(super) stamp: FileStamp,
    pub(super) sha256: String,
    pub(super) attempted_at_unix: u64,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub(super) tag: Option<String>,
}

fn empty_times(times: &RemoteCheckTimes) -> bool { *times == RemoteCheckTimes::default() }

/// A per-tool record; About's global checked-at timestamp is deliberately not
/// imported. Only the maintenance core records real remote attempts/success.
#[derive(Clone, Debug, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(default)]
pub(super) struct PassiveYtDlpState {
    /// Invalidates work admitted before an explicit disable, even after re-enable.
    pub(super) enable_generation: u64,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub(super) observation: Option<StoredObservation>,
    #[serde(skip_serializing_if = "empty_times")]
    pub(super) remote_times: RemoteCheckTimes,
    /// Official stable metadata, independent of the About snapshot.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub(super) remote_release: Option<super::component_update::PassiveYtDlpRelease>,
    /// A locally matched official release SHA-256, not a JSON assertion or FNV record.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub(super) verified_local: Option<super::component_update::PassiveYtDlpRelease>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub(super) verified_stamp: Option<FileStamp>,
    /// One factual passive publication receipt, not a queued analysis or
    /// permission to replay. Older state omits it; no inferred receipt.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub(super) last_publication: Option<super::passive_yt_dlp_maintenance::PublicationReceipt>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub(super) last_authorization_attempt_unix: Option<u64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub(super) authorization_retry_not_before_unix: Option<u64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub(super) last_install_attempt_unix: Option<u64>,
    /// A complete authenticated asset was prepared, but final publication was
    /// blocked by a live reader/sharing violation. Never authorizes a download
    /// or replacement: the exact workspace bytes and live proof are rechecked.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub(super) ready_install_release: Option<super::component_update::PassiveYtDlpRelease>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub(super) failure_version_probe: Option<FailureVersionProbe>,
    /// A bounded, request-owned Native Host handoff. Never includes URL,
    /// argv, Cookie data or a replay authorization.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub(super) native_pending: Option<super::passive_yt_dlp_maintenance::NativePendingUse>,
}

impl PassiveYtDlpState {
    pub(super) fn decode(value: Option<&serde_yaml::Value>) -> Option<Self> {
        match value {
            Some(value) => serde_yaml::from_value(value.clone()).ok(),
            None => Some(Self::default()),
        }
    }

    fn cached_digest(&self, stamp: &FileStamp) -> Option<String> {
        let observation = self.observation.as_ref()?;
        if &observation.stamp == stamp && observation.has_well_formed_digest() {
            Some(observation.observed_sha256.clone())
        } else {
            None
        }
    }

    fn merge_observation(&mut self, mut next: StoredObservation) -> Option<bool> {
        if !next.has_well_formed_digest() { return None; }
        let next_report = next.report.report()?;
        if let Some(previous) = &self.observation {
            if previous.stamp == next.stamp {
                // Keep contradictions fail-closed, including a differing hash
                // under an apparently identical stamp. Missing is never stored.
                let merged = if !previous.has_well_formed_digest()
                    || previous.observed_sha256 != next.observed_sha256
                {
                    VersionReport::Conflicting
                } else {
                    previous.report.report()?.merge(next_report)
                };
                next.report = StoredReport::from_report(merged)?;
            }
            if previous == &next { return Some(false); }
        }
        self.observation = Some(next);
        Some(true)
    }
}

#[derive(Debug)]
pub(super) struct ObservationToken {
    stamp: FileStamp,
    mode: JsonMode,
    generation: u64,
}

/// Called only at actual command execution. No startup scan, probe or network.
pub(super) fn begin(command: &Command, label: &str) -> Option<ObservationToken> {
    let mode = eligible_mode(command, label)?;
    // This is a read-only settings lookup, not AppConfig::load_runtime().
    // With the setting off, do not inspect or hash the executable.
    let snapshot = read_runtime_passive_yt_dlp_state()?;
    let generation = PassiveYtDlpState::decode(snapshot.as_ref())?.enable_generation;
    let stamp = FileStamp::capture(Path::new(command.get_program()))?;
    Some(ObservationToken { stamp, mode, generation })
}

/// Scoped callers already captured the exact managed path and live generation
/// under the same reader. Reuse that snapshot rather than decode YAML and
/// canonicalize the executable a second time before starting the child.
pub(super) fn begin_for_event(command: &Command, label: &str,
    event: &super::passive_yt_dlp_maintenance::PassiveUseEvent) -> Option<ObservationToken> {
    let mode = eligible_mode(command, label)?;
    let (stamp, generation) = event.observation_context();
    Some(ObservationToken { stamp, mode, generation })
}

impl ObservationToken {
    pub(super) fn finish(self, stdout: &[u8]) {
        // No failure classification here: nonzero exit can still contain valid
        // partial playlist JSON, and cancellation belongs to the owning worker.
        // No probe, remote check or retry may be triggered by this hook.
        if let Some(report) = report_from_stdout(self.mode, stdout) {
            self.finish_report(report);
        }
    }

    /// Streaming owners already parse each top-level JSON record. Reuse their
    /// merged report while the producing executable is still leased.
    pub(super) fn finish_report(self, report: VersionReport) {
        let Some(report) = StoredReport::from_report(report) else { return; };
        let Some(snapshot) = read_runtime_passive_yt_dlp_state() else { return; };
        if !self.stamp.still_current() { return; }
        let Some(state) = PassiveYtDlpState::decode(snapshot.as_ref()) else { return; };
        if state.enable_generation != self.generation { return; }
        let digest = match state.cached_digest(&self.stamp) {
            Some(digest) => digest,
            None => match sha256_hex_file(&self.stamp.canonical_path) {
                Ok(digest) => digest,
                Err(_) => return,
            },
        };
        if !self.stamp.still_current() { return; }
        let generation = self.generation;
        let next = StoredObservation { stamp: self.stamp, observed_sha256: digest, report };
        // Do not touch the YAML or its writer lock on repeated unchanged
        // evidence. The snapshot is only a hint; writes always merge live state.
        let mut preview = state;
        if preview.merge_observation(next.clone()) != Some(true) { return; }
        let _ = try_update_runtime_passive_yt_dlp_state(|latest| {
            if !next.stamp.still_current() { return None; }
            let mut state = PassiveYtDlpState::decode(latest)?;
            if state.enable_generation != generation { return None; }
            if !state.merge_observation(next)? { return None; }
            serde_yaml::to_value(state).ok()
        });
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const A: &[u8] = br#"{"title":"a","formats":[{"_version":{"repository":"other","version":"1"}}],"_version":{"repository":"yt-dlp/yt-dlp","version":"2026.11.23"}}"#;
    const B: &[u8] = br#"{"_version":{"repository":"yt-dlp/yt-dlp-nightly-builds","version":"2026.11.23"}}"#;

    #[test]
    fn selective_json_and_multiple_records() {
        let stable = VersionReport::Stable(YtDlpVersion::parse("2026.11.23").unwrap());
        assert_eq!(report_from_stdout(JsonMode::Single, A), Some(stable));
        let mut lines = A.to_vec();
        lines.extend_from_slice(b"\r\n{}\n");
        assert_eq!(report_from_stdout(JsonMode::Lines, &lines), Some(stable));
        lines.extend_from_slice(B);
        assert_eq!(report_from_stdout(JsonMode::Lines, &lines), Some(VersionReport::Conflicting));
        lines.extend_from_slice(b"\nnot-json");
        assert_eq!(report_from_stdout(JsonMode::Lines, &lines), None);
        assert_eq!(report_from_stdout(JsonMode::Single, br#"{"entries":[{"_version":{"version":"2026.11.23","repository":"yt-dlp/yt-dlp"}}]}"#), Some(VersionReport::Missing));
    }

    #[test]
    fn mode_accepts_only_known_json_commands_without_mutable_config() {
        let mut command = Command::new("yt-dlp.exe");
        command.args(["--ignore-config", "--dump-single-json"]);
        assert_eq!(eligible_mode(&command, "yt-dlp analyze"), Some(JsonMode::Single));
        assert_eq!(eligible_mode(&command, "yt-dlp playlist discovery"), None);
        assert_eq!(eligible_mode(&command, "component probe"), None);
        command.args(["--config-location", "custom.conf"]);
        assert_eq!(eligible_mode(&command, "yt-dlp analyze"), None);
    }

    fn observation(day: &str, length: u64) -> StoredObservation {
        // Absolute on both Windows and Unix; no actual executable or config I/O.
        StoredObservation {
            stamp: FileStamp { canonical_path: std::env::current_dir().unwrap().join("yt-dlp.exe"), length, modified: (1, 0), created: None },
            observed_sha256: "a".repeat(64),
            report: StoredReport::Stable(day.to_owned()),
        }
    }

    #[test]
    fn state_round_trip_and_repeated_evidence_do_not_write() {
        let mut state = PassiveYtDlpState::default();
        let first = observation("2026.11.23", 1);
        assert_eq!(state.merge_observation(first.clone()), Some(true));
        assert_eq!(state.merge_observation(first), Some(false));
        let value = serde_yaml::to_value(&state).unwrap();
        assert_eq!(PassiveYtDlpState::decode(Some(&value)), Some(state.clone()));
        assert_eq!(state.merge_observation(observation("2026.11.24", 1)), Some(true));
        assert_eq!(state.observation.as_ref().unwrap().report, StoredReport::Conflicting);
        assert_eq!(state.merge_observation(observation("2026.11.24", 2)), Some(true));
        assert_eq!(state.observation.as_ref().unwrap().report, StoredReport::Stable("2026.11.24".into()));
        assert_eq!(state.remote_times, RemoteCheckTimes::default());
    }
}
