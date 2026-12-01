//! Shared, side-effect-free policy for passive dependency maintenance.
//!
//! Stage 1: compiled foundation only. Callers must supply evidence from the
//! current managed executable, not a saved info JSON or a configured filename.
//! No startup hook, network request, subprocess, config write or update is
//! performed here. The existing component updater remains the sole installer.

use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::path::PathBuf;

pub(crate) const NORMAL_CHECK_INTERVAL_SECS: u64 = 24 * 60 * 60;
pub(crate) const FAILURE_CHECK_INTERVAL_SECS: u64 = 60 * 60;
pub(crate) const STABLE_REPOSITORY: &str = "yt-dlp/yt-dlp";

/// Numerical ordering, not lexicographic tag comparison. An optional fourth
/// numeric part accommodates stable hotfix releases. Channel is separate: a
/// nightly version can also look like a date, so this type proves no origin.
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord)]
pub(crate) struct YtDlpVersion {
    year: u32,
    month: u32,
    day: u32,
    revision: u32,
}

impl YtDlpVersion {
    pub(crate) fn parse(tag: &str) -> Option<Self> {
        fn number(part: &str, max_len: usize) -> Option<u32> {
            if part.is_empty()
                || part.len() > max_len
                || !part.bytes().all(|byte| byte.is_ascii_digit())
            {
                return None;
            }
            part.parse().ok()
        }
        let mut parts = tag.split('.');
        let year_text = parts.next()?;
        if year_text.len() != 4 {
            return None;
        }
        let year = number(year_text, 4)?;
        let month = number(parts.next()?, 2)?;
        let day = number(parts.next()?, 2)?;
        let revision = match parts.next() {
            Some(part) => number(part, 10)?,
            None => 0,
        };
        if parts.next().is_some() || year == 0 {
            return None;
        }
        let leap = year % 4 == 0 && (year % 100 != 0 || year % 400 == 0);
        let max_day = match month {
            1 | 3 | 5 | 7 | 8 | 10 | 12 => 31,
            4 | 6 | 9 | 11 => 30,
            2 if leap => 29,
            2 => 28,
            _ => return None,
        };
        if day == 0 || day > max_day {
            return None;
        }
        Some(Self { year, month, day, revision })
    }

    pub(crate) fn canonical_tag(self) -> String {
        let mut tag = format!("{:04}.{:02}.{:02}", self.year, self.month, self.day);
        if self.revision != 0 {
            tag.push_str(&format!(".{}", self.revision));
        }
        tag
    }
}

/// `_version` is a report from the producer, not authentication or permission
/// to install. An explicit unsupported origin must not be mistaken for absence.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub(crate) enum VersionReport {
    #[default]
    Missing,
    Stable(YtDlpVersion),
    Unsupported,
    Conflicting,
}

impl VersionReport {
    /// Use the JSON Value that the real analysis path already parsed. Never
    /// recursively inspect arbitrary website data or playlist entry metadata.
    pub(crate) fn from_json(json: &Value) -> Self {
        Self::from_version_field(json.get("_version"))
    }

    /// For the selective command-output decoder: inspect only `_version`.
    pub(crate) fn from_version_field(version: Option<&Value>) -> Self {
        let Some(version) = version else { return Self::Missing; };
        if version.is_null() {
            return Self::Missing;
        }
        if version.get("repository").and_then(Value::as_str) != Some(STABLE_REPOSITORY) {
            return Self::Unsupported;
        }
        match version.get("version").and_then(Value::as_str).and_then(YtDlpVersion::parse) {
            Some(version) => Self::Stable(version),
            None => Self::Unsupported,
        }
    }

    /// For a command that produces multiple top-level JSON records, missing
    /// metadata in a record is neutral. Conflicting evidence is fail-closed.
    /// Do not discard a reported non-stable origin merely because a later
    /// record resembles an official stable build.
    pub(crate) fn merge(self, next: Self) -> Self {
        match (self, next) {
            (Self::Missing, other) | (other, Self::Missing) => other,
            (left, right) if left == right => left,
            _ => Self::Conflicting,
        }
    }
}

/// A future observer must capture this from the actual program under its
/// executable-use lease. A hash of file contents is not a path-only identity.
/// This is deliberately only a value type: do not hash the full binary on
/// every frame/task or invent a capture before the shared lease is implemented.
#[derive(Clone, Debug, PartialEq, Eq)]
pub(crate) struct ExecutableIdentity {
    canonical_path: PathBuf,
    sha256: String,
}

impl ExecutableIdentity {
    pub(crate) fn from_verified_parts(canonical_path: PathBuf, sha256: &str) -> Option<Self> {
        if !canonical_path.is_absolute() || !valid_sha256(sha256) {
            return None;
        }
        Some(Self { canonical_path, sha256: sha256.to_ascii_lowercase() })
    }
}

/// Kept together with the identity; never reuse a version after an executable
/// is replaced, even if the configured path and version string are unchanged.
#[derive(Clone, Debug, PartialEq, Eq)]
pub(crate) struct VersionObservation {
    pub(crate) executable: ExecutableIdentity,
    pub(crate) report: VersionReport,
}

impl VersionObservation {
    pub(crate) fn report_for(&self, executable: &ExecutableIdentity) -> VersionReport {
        if &self.executable == executable {
            self.report
        } else {
            VersionReport::Missing
        }
    }
}

/// Classify the actual operation result in its owning worker. A nonzero exit
/// alone is not enough (partial playlists can be usable). In particular,
/// absent JSON during a normal download is not an extraction failure.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) enum UseOutcome {
    Success,
    ExtractionFailed,
    Cancelled,
    SpawnFailed,
    OtherFailure,
}

/// Per-tool remote state, not About's whole-snapshot checked_at_unix. Fields
/// refer to Unix seconds. Persist/merge under a cross-process state lock in a
/// later stage. In-flight ownership is supplied by that coordinator, not a
/// serialized flag that could remain stuck after a crashed process.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(default)]
pub(crate) struct RemoteCheckTimes {
    pub(crate) last_success_unix: Option<u64>,
    pub(crate) last_attempt_unix: Option<u64>,
    pub(crate) retry_not_before_unix: Option<u64>,
}

impl RemoteCheckTimes {
    fn elapsed(now: u64, since: Option<u64>, interval: u64) -> bool {
        // A future stamp is not a usable past check. The next real attempt
        // reanchors it; do not permanently suppress maintenance after a clock
        // correction. Same-event duplicate requests still require a lease.
        since.and_then(|stamp| now.checked_sub(stamp)).is_none_or(|age| age >= interval)
    }

    pub(crate) fn record_attempt(&mut self, now: u64) {
        self.last_attempt_unix = Some(now);
        // An interrupted/crashed query must not be considered successful.
        self.retry_not_before_unix = Some(now.saturating_add(FAILURE_CHECK_INTERVAL_SECS));
    }

    pub(crate) fn record_success(&mut self, now: u64) {
        self.last_success_unix = Some(now);
        self.retry_not_before_unix = None;
    }

    pub(crate) fn record_failure(&mut self, now: u64, retry_not_before: Option<u64>) {
        // Provider-specific Retry-After can extend, never shorten, our floor.
        self.retry_not_before_unix = Some(
            now.saturating_add(FAILURE_CHECK_INTERVAL_SECS)
                .max(retry_not_before.unwrap_or(0)),
        );
    }

    pub(crate) fn remote_due(&self, now: u64, outcome: UseOutcome) -> bool {
        let interval = match outcome {
            UseOutcome::Success => NORMAL_CHECK_INTERVAL_SECS,
            UseOutcome::ExtractionFailed => FAILURE_CHECK_INTERVAL_SECS,
            _ => return false,
        };
        if !Self::elapsed(now, self.last_attempt_unix, FAILURE_CHECK_INTERVAL_SECS) {
            return false;
        }
        // Honor real backoff deadlines. If the clock moved backward before
        // the attempt itself, the old deadline cannot be anchored reliably.
        if self.last_attempt_unix.is_none_or(|attempt| attempt <= now)
            && self.retry_not_before_unix.is_some_and(|deadline| now < deadline)
        {
            return false;
        }
        Self::elapsed(now, self.last_success_unix, interval)
    }
}

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub(crate) struct MaintenancePlan {
    pub(crate) probe_local: bool,
    pub(crate) check_remote: bool,
}

/// Policy only: caller rechecks the live setting, managed target, identity and
/// exclusive claim before performing any action. `report` must already be
/// scoped to this executable (not a cached record for another tool).
/// `local_probe_available` means the coordinator has not already attempted or
/// reserved a fallback for this executable/event. The coordinator must claim
/// the probe before launching it and retain failure evidence to avoid loops.
/// A bare --version result can provide a number but never prove stable origin.
pub(crate) fn plan_after_use(
    enabled: bool,
    managed_target: bool,
    outcome: UseOutcome,
    report: VersionReport,
    times: &RemoteCheckTimes,
    local_probe_available: bool,
    query_in_flight: bool,
    now: u64,
) -> MaintenancePlan {
    if !enabled
        || !managed_target
        || !matches!(outcome, UseOutcome::Success | UseOutcome::ExtractionFailed)
        || matches!(report, VersionReport::Unsupported | VersionReport::Conflicting)
    {
        return MaintenancePlan::default();
    }
    MaintenancePlan {
        probe_local: local_probe_available
            && outcome == UseOutcome::ExtractionFailed
            && report == VersionReport::Missing,
        // A normal use without JSON may check the fixed official repository,
        // but cannot authorize installation until local stable origin/version
        // is independently established. No --version on normal success.
        check_remote: !query_in_flight && times.remote_due(now, outcome),
    }
}

fn valid_sha256(hash: &str) -> bool {
    hash.len() == 64 && hash.bytes().all(|byte| byte.is_ascii_hexdigit())
}

/// Narrow candidate filter for the existing Component Update provider.
/// Call only for an exact managed target whose current identity was verified.
/// A true result is NOT installation permission; the real updater must bind
/// the official release/asset/checksum, verify bytes and recheck under writer
/// access before any publication. In particular, direct-latest fallback with
/// no checksum is not eligible.
pub(crate) fn is_strict_stable_upgrade(
    local: VersionReport,
    remote_repository: &str,
    remote_tag: &str,
    asset_name: &str,
    expected_sha256: Option<&str>,
) -> bool {
    let VersionReport::Stable(local) = local else {
        return false;
    };
    remote_repository == STABLE_REPOSITORY
        && asset_name == "yt-dlp.exe"
        && expected_sha256.is_some_and(valid_sha256)
        && YtDlpVersion::parse(remote_tag).is_some_and(|remote| remote > local)
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn stable(tag: &str) -> VersionReport {
        VersionReport::Stable(YtDlpVersion::parse(tag).unwrap())
    }

    #[test]
    fn numeric_dates_and_hotfixes() {
        assert!(YtDlpVersion::parse("2026.10.01") > YtDlpVersion::parse("2026.9.30"));
        assert!(YtDlpVersion::parse("2026.11.23.2") > YtDlpVersion::parse("2026.11.23"));
        assert_eq!(YtDlpVersion::parse("2026.01.02"), YtDlpVersion::parse("2026.1.2"));
        assert!(YtDlpVersion::parse("2024.02.29").is_some());
        for tag in ["latest", "v2026.11.23", "2026.11.23-nightly", "2026.02.29",
                    "2026.13.01", "2026.00.01", "2026.04.31", "2026.11.00",
                    "2026.11.23.1.2", "2026.11.23.", "2026.11.23.4294967296"] {
            assert_eq!(YtDlpVersion::parse(tag), None, "{tag}");
        }
    }

    #[test]
    fn json_is_report_only_and_channel_is_explicit() {
        assert_eq!(VersionReport::from_json(&json!({"title":"a"})), VersionReport::Missing);
        let info = json!({"_version":{"version":"2026.11.23","repository":"yt-dlp/yt-dlp"}});
        let copy = info.clone();
        assert_eq!(VersionReport::from_json(&info), stable("2026.11.23"));
        assert_eq!(info, copy);
        for repo in ["yt-dlp/yt-dlp-nightly-builds", "yt-dlp/yt-dlp-master-builds", "third/party"] {
            assert_eq!(VersionReport::from_json(&json!({"_version":{"version":"2026.11.23","repository":repo}})), VersionReport::Unsupported);
        }
        assert_eq!(VersionReport::from_json(&json!({"_version":{"version":"2026.11.23"}})), VersionReport::Unsupported);
        assert_eq!(VersionReport::from_json(&json!({"entries":[info]})), VersionReport::Missing);
    }

    #[test]
    fn partial_records_do_not_hide_conflicts() {
        let report = stable("2026.11.23");
        assert_eq!(report.merge(VersionReport::Missing), report);
        assert_eq!(report.merge(report), report);
        assert_eq!(report.merge(stable("2026.11.24")), VersionReport::Conflicting);
        assert_eq!(VersionReport::Unsupported.merge(report), VersionReport::Conflicting);
        assert_eq!(VersionReport::Conflicting.merge(report), VersionReport::Conflicting);
    }

    #[test]
    fn changed_binary_invalidates_observation() {
        let path = std::env::temp_dir().join("yt-dlp.exe");
        let first = ExecutableIdentity::from_verified_parts(path.clone(), &"a".repeat(64)).unwrap();
        let second = ExecutableIdentity::from_verified_parts(path, &"b".repeat(64)).unwrap();
        let observation = VersionObservation { executable: first.clone(), report: stable("2026.11.23") };
        assert_eq!(observation.report_for(&first), observation.report);
        assert_eq!(observation.report_for(&second), VersionReport::Missing);
        assert!(ExecutableIdentity::from_verified_parts(PathBuf::from("yt-dlp.exe"), &"a".repeat(64)).is_none());
    }

    #[test]
    fn normal_and_failure_check_boundaries() {
        let times = RemoteCheckTimes { last_success_unix: Some(100), last_attempt_unix: Some(100), retry_not_before_unix: None };
        assert!(!times.remote_due(100 + NORMAL_CHECK_INTERVAL_SECS - 1, UseOutcome::Success));
        assert!(times.remote_due(100 + NORMAL_CHECK_INTERVAL_SECS, UseOutcome::Success));
        assert!(!times.remote_due(100 + FAILURE_CHECK_INTERVAL_SECS - 1, UseOutcome::ExtractionFailed));
        assert!(times.remote_due(100 + FAILURE_CHECK_INTERVAL_SECS, UseOutcome::ExtractionFailed));
        assert!(RemoteCheckTimes::default().remote_due(100, UseOutcome::Success));
    }

    #[test]
    fn interrupted_and_failed_queries_are_not_success() {
        let mut times = RemoteCheckTimes::default();
        times.record_attempt(100);
        assert_eq!(times.last_success_unix, None);
        assert!(!times.remote_due(101, UseOutcome::ExtractionFailed));
        times.record_failure(101, Some(10_000));
        assert!(!times.remote_due(9_999, UseOutcome::Success));
        assert!(times.remote_due(10_000, UseOutcome::Success));
        times.record_attempt(10_000);
        times.record_success(10_001);
        assert!(!times.remote_due(10_002, UseOutcome::ExtractionFailed));
        assert!(times.remote_due(20, UseOutcome::Success)); // clock correction
    }

    #[test]
    fn use_events_not_missing_json_trigger_fallback() {
        let times = RemoteCheckTimes::default();
        let plan = |enabled, managed, outcome, report, busy| plan_after_use(enabled, managed, outcome, report, &times, true, busy, 100);
        assert_eq!(plan(true, true, UseOutcome::Success, VersionReport::Missing, false), MaintenancePlan { probe_local: false, check_remote: true });
        assert_eq!(plan(true, true, UseOutcome::ExtractionFailed, VersionReport::Missing, false), MaintenancePlan { probe_local: true, check_remote: true });
        assert_eq!(plan(true, true, UseOutcome::ExtractionFailed, stable("2026.11.23"), true), MaintenancePlan::default());
        for outcome in [UseOutcome::Cancelled, UseOutcome::SpawnFailed, UseOutcome::OtherFailure] {
            assert_eq!(plan(true, true, outcome, VersionReport::Missing, false), MaintenancePlan::default());
        }
        assert_eq!(
            plan_after_use(true, true, UseOutcome::ExtractionFailed, VersionReport::Missing, &times, false, true, 100),
            MaintenancePlan::default(),
        );
        assert_eq!(plan(false, true, UseOutcome::ExtractionFailed, VersionReport::Missing, false), MaintenancePlan::default());
        assert_eq!(plan(true, false, UseOutcome::ExtractionFailed, VersionReport::Missing, false), MaintenancePlan::default());
        assert_eq!(plan(true, true, UseOutcome::ExtractionFailed, VersionReport::Unsupported, false), MaintenancePlan::default());
    }

    #[test]
    fn only_newer_stable_pinned_asset_with_checksum_is_candidate() {
        let hash = "a".repeat(64);
        let local = stable("2026.11.23");
        let eligible = |tag: &str, hash: Option<&str>| is_strict_stable_upgrade(local, STABLE_REPOSITORY, tag, "yt-dlp.exe", hash);
        assert!(eligible("2026.11.24", Some(hash.as_str())));
        assert!(!eligible("2026.11.23", Some(hash.as_str())));
        assert!(!eligible("2026.11.22", Some(hash.as_str())));
        assert!(!eligible("latest", Some(hash.as_str())));
        assert!(!eligible("2026.11.24", None));
        assert!(!eligible("2026.11.24", Some("not-a-hash")));
        assert!(!is_strict_stable_upgrade(VersionReport::Missing, STABLE_REPOSITORY, "2026.11.24", "yt-dlp.exe", Some(&hash)));
        assert!(!is_strict_stable_upgrade(local, "yt-dlp/yt-dlp-nightly-builds", "2026.11.24", "yt-dlp.exe", Some(&hash)));
        assert!(!is_strict_stable_upgrade(local, STABLE_REPOSITORY, "2026.11.24", "yt-dlp_x86.exe", Some(&hash)));
    }
}
