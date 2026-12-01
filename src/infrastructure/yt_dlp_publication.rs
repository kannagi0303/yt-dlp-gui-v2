//! Staging and short, exclusive publication of the single managed yt-dlp EXE.
//!
//! Both existing deployment entry points hold the component-update action
//! lock before calling this module. Downloads, checksum validation and the
//! candidate's version probe do NOT hold the executable publication lock.
//! This is a manual-install boundary, not passive-update authorization.
use std::fs::{self, File, OpenOptions};
use std::io::{self, Write};
use std::path::{Path, PathBuf};
use std::process::Command;
use std::time::{SystemTime, UNIX_EPOCH};

use super::app_update_files::{ensure_update_directory, plain_file_exists, random_update_id};
use super::passive_dependency_update::YtDlpVersion;
use super::runtime_paths::{application_root, configure_external_tool_temp};
use super::sha256::sha256_hex_file;
use super::tools::configure_background_command;
use super::yt_dlp_use_access::ManagedYtDlpPublication;

fn managed_target(root: &Path) -> PathBuf {
    root.join("tools").join("yt-dlp").join("yt-dlp.exe")
}

#[derive(Debug, PartialEq, Eq)]
struct StageStamp {
    len: u64,
    modified: SystemTime,
    created: Option<SystemTime>,
}

fn stage_stamp(path: &Path) -> Result<StageStamp, String> {
    if !plain_file_exists(path)? {
        return Err(format!("Staged yt-dlp is missing: {}", path.display()));
    }
    let metadata = fs::metadata(path).map_err(|e| format!("Could not inspect {}: {e}", path.display()))?;
    Ok(StageStamp {
        len: metadata.len(),
        modified: metadata.modified().map_err(|e| format!("Could not inspect staged yt-dlp modification time: {e}"))?,
        created: metadata.created().ok(),
    })
}

const STAGE_PREFIX: &str = ".v2-yt-dlp-";
const STAGE_OWNER_SUFFIX: &str = ".exe.owner";
const STAGE_OWNER_MAGIC: &str = "yt-dlp-gui-v2 private executable stage v1";

fn owned_stage_name(marker_name: &str) -> Option<String> {
    let id = marker_name.strip_prefix(STAGE_PREFIX)?.strip_suffix(STAGE_OWNER_SUFFIX)?;
    if id.len() != 32 || !id.bytes().all(|b| b.is_ascii_digit() || matches!(b, b'a'..=b'f')) {
        return None;
    }
    Some(format!("{STAGE_PREFIX}{id}.exe"))
}

fn stage_owner_text(name: &str, created: (u64, u32)) -> String {
    format!("{STAGE_OWNER_MAGIC}\n{name}\n{}:{}\n", created.0, created.1)
}

fn stage_creation(metadata: &fs::Metadata) -> Option<(u64, u32)> {
    let created = metadata.created().ok()?.duration_since(UNIX_EPOCH).ok()?;
    Some((created.as_secs(), created.subsec_nanos()))
}

fn parse_stage_owner(text: &str, name: &str) -> Option<(u64, u32)> {
    let mut lines = text.lines();
    if lines.next()? != STAGE_OWNER_MAGIC || lines.next()? != name { return None; }
    let (secs, nanos) = lines.next()?.split_once(':')?;
    let created = (secs.parse::<u64>().ok()?, nanos.parse::<u32>().ok()?);
    if created.1 >= 1_000_000_000 || stage_owner_text(name, created) != text { return None; }
    Some(created)
}

/// Best effort, only inside the verified managed tools directory and while
/// the existing component action is exclusively owned. A hard-killed stage
/// may still be mapped by a child; on sharing failure retain its marker.
/// Never infer ownership from an EXE's filename alone (legacy stages have
/// no marker). No recursive deletion, startup scan, or media-path cleanup.
fn clean_owned_orphan_stages(parent: &Path) {
    let Ok(entries) = fs::read_dir(parent) else { return; };
    for entry in entries.flatten() {
        let marker = entry.path();
        let Some(name) = entry.file_name().to_str().and_then(owned_stage_name) else { continue; };
        if plain_file_exists(&marker).ok() != Some(true)
            || !fs::metadata(&marker).is_ok_and(|m| m.len() <= 256) { continue; }
        let Some(created) = fs::read_to_string(&marker).ok().and_then(|text| parse_stage_owner(&text, &name)) else { continue; };
        let executable = parent.join(name);
        let removed = match plain_file_exists(&executable) {
            Ok(false) => true, // publication/cleanup already removed the stage
            Ok(true) => fs::metadata(&executable).ok().and_then(|m| stage_creation(&m)) == Some(created)
                && fs::remove_file(&executable).is_ok(),
            Err(_) => false,
        };
        if removed { let _ = fs::remove_file(&marker); }
    }
}

/// A private, uniquely named sibling of the live EXE. Never delete the live
/// file first, and never copy bytes directly over it. Drop cleans only the
/// stage and marker this object actually created. A durable marker enables
/// safe best-effort orphan cleanup after a process crash.
struct PrivateStage {
    path: PathBuf,
    owner_marker: Option<PathBuf>,
    committed: bool,
}

impl PrivateStage {
    fn record_owner(&mut self, output: &File) -> Result<(), String> {
        let name = self.path.file_name().and_then(|n| n.to_str()).ok_or("Invalid private stage name")?;
        let created = output.metadata().ok().and_then(|m| stage_creation(&m))
            .ok_or("Could not establish private stage creation time")?;
        let marker = self.path.with_file_name(format!("{name}.owner"));
        let mut file = OpenOptions::new().write(true).create_new(true).open(&marker)
            .map_err(|e| format!("Could not create private stage marker: {e}"))?;
        self.owner_marker = Some(marker);
        file.write_all(stage_owner_text(name, created).as_bytes()).and_then(|()| file.sync_all())
            .map_err(|e| format!("Could not persist private stage marker: {e}"))
    }
}

impl Drop for PrivateStage {
    fn drop(&mut self) {
        let removed = self.committed || match plain_file_exists(&self.path) {
            Ok(false) => true,
            Ok(true) => fs::remove_file(&self.path).is_ok(),
            Err(_) => false,
        };
        if removed {
            if let Some(marker) = self.owner_marker.take() { let _ = fs::remove_file(marker); }
        }
    }
}

pub(super) struct StagedYtDlp {
    target: PathBuf,
    stage: PrivateStage,
    sha256: String,
    reported_version: String,
}

/// Successful publication of the exact validated bytes. A version string
/// alone proves no release origin; passive authorization is separate.
pub(super) struct PublishedYtDlp {
    pub(super) version: String,
}

/// Typed outcomes keep a publication collision separate from transfer or
/// verification failure. Only Busy permits reusing a prepared asset without
/// waiting for another transfer-attempt interval. Manual callers retain their
/// existing String error interface.
#[derive(Debug)]
pub(super) enum PublicationFailure {
    Busy(String),
    BeforeCommit(String),
    AfterCommit(String),
}

impl From<String> for PublicationFailure {
    fn from(message: String) -> Self { Self::BeforeCommit(message) }
}
impl From<&str> for PublicationFailure {
    fn from(message: &str) -> Self { Self::BeforeCommit(message.to_owned()) }
}
impl PublicationFailure {
    pub(super) fn into_message(self) -> String {
        match self { Self::Busy(message) | Self::BeforeCommit(message) | Self::AfterCommit(message) => message }
    }
}

#[cfg(windows)]
fn target_denies_delete_sharing(target: &Path) -> bool {
    use std::os::windows::fs::OpenOptionsExt;

    const DELETE_ACCESS: u32 = 0x0001_0000;
    const SHARE_READ_WRITE_DELETE: u32 = 0x0000_0007;
    // Request delete access without deleting anything. MoveFileExW can
    // report ACCESS_DENIED for a target opened without FILE_SHARE_DELETE.
    // Only an independently confirmed sharing/lock violation is retryable.
    OpenOptions::new()
        .access_mode(DELETE_ACCESS)
        .share_mode(SHARE_READ_WRITE_DELETE)
        .open(target)
        .is_err_and(|error| matches!(error.raw_os_error(), Some(32 | 33)))
}

#[cfg(not(windows))]
fn target_denies_delete_sharing(_target: &Path) -> bool {
    false
}

fn rename_failure(error: io::Error, target: &Path) -> PublicationFailure {
    let message = format!("Could not publish yt-dlp; previous executable was not removed: {error}");
    let busy = cfg!(windows) && match error.raw_os_error() {
        Some(32 | 33) => true,
        Some(5) => target_denies_delete_sharing(target),
        _ => false,
    };
    if busy {
        PublicationFailure::Busy(message)
    } else {
        PublicationFailure::BeforeCommit(message)
    }
}

impl StagedYtDlp {
    pub(super) fn prepare(
        source: &Path,
        cache_root: &Path,
        expected_sha256: Option<&str>,
        expected_tag: Option<&str>,
    ) -> Result<Self, String> {
        let cache_access = super::app_instance_registry::lock_background_cache_access()
            .map_err(|e| format!("Could not acquire cache access for yt-dlp validation: {e}"))?;
        Self::prepare_under_cache_access(source, cache_root, expected_sha256, expected_tag, &cache_access, None)
    }

    /// The passive worker already owns shared cache access across its download
    /// and staging. Avoid reacquiring a reader while a cache writer may wait.
    pub(super) fn prepare_under_cache_access(
        source: &Path,
        cache_root: &Path,
        expected_sha256: Option<&str>,
        expected_tag: Option<&str>,
        _cache_access: &File,
        permitted: Option<&dyn Fn() -> bool>,
    ) -> Result<Self, String> {
        let target = managed_target(&application_root());
        let parent = target.parent().ok_or("Managed yt-dlp target has no parent")?;
        ensure_update_directory(parent)?;
        plain_file_exists(&target)?;
        // All three production callers hold the component action lock.
        // The transfer workspace is independent; only owned sibling stages
        // are eligible, and the live target is never a cleanup candidate.
        clean_owned_orphan_stages(parent);
        if !plain_file_exists(source)? {
            return Err("Downloaded yt-dlp executable is missing".to_owned());
        }
        let sha256 = sha256_hex_file(source)?;
        if expected_sha256.is_some_and(|expected| !sha256.eq_ignore_ascii_case(expected.trim())) {
            return Err("Downloaded yt-dlp checksum no longer matches its release asset".to_owned());
        }
        // Create, rather than overwrite, a new same-volume staging file. Use an
        // .exe suffix because Windows must be able to launch the candidate.
        let path = parent.join(format!(".v2-yt-dlp-{}.exe", random_update_id()?));
        let mut output = OpenOptions::new().write(true).create_new(true).open(&path)
            .map_err(|e| format!("Could not stage yt-dlp: {e}"))?;
        let mut stage = PrivateStage { path, owner_marker: None, committed: false };
        // Filesystems without creation timestamps or writable marker support
        // retain the old safe Drop-only behavior, not a weaker deletion rule.
        if let Err(error) = stage.record_owner(&output) {
            eprintln!("[yt-dlp-update] Orphan cleanup marker unavailable: {error}");
        }
        let copied = (|| -> io::Result<()> {
            let mut input = File::open(source)?;
            io::copy(&mut input, &mut output)?;
            output.sync_all()
        })();
        drop(output);
        copied.map_err(|e| format!("Could not copy/sync staged yt-dlp: {e}"))?;
        if sha256_hex_file(&stage.path)? != sha256 {
            return Err("Staged yt-dlp checksum does not match downloaded executable".to_owned());
        }
        let reported_version = probe_staged_version(&stage.path, cache_root, permitted)?;
        let actual = YtDlpVersion::parse(&reported_version)
            .ok_or_else(|| "Staged yt-dlp did not report a supported release version".to_owned())?;
        if let Some(tag) = expected_tag {
            if YtDlpVersion::parse(tag) != Some(actual) {
                return Err(format!("Staged yt-dlp version {reported_version} does not match release {tag}"));
            }
        }
        Ok(Self { target, stage, sha256, reported_version })
    }

    /// `before_publish` runs after exclusive admission, immediately before the
    /// rename. It must not run a child, acquire a shared executable lease, or
    /// do network I/O. The legacy install uses it for a final cancel check.
    /// Automatic maintenance must additionally prove origin, strict upgrade,
    /// and current executable identity; it is NOT enabled by this API alone.
    pub(super) fn publish<T>(self, before_publish: impl FnOnce() -> Result<T, String>) -> Result<PublishedYtDlp, String> {
        self.publish_classified(before_publish).map_err(PublicationFailure::into_message)
    }

    pub(super) fn publish_classified<T>(mut self, before_publish: impl FnOnce() -> Result<T, String>) -> Result<PublishedYtDlp, PublicationFailure> {
        // Recheck the exact staged bytes after executing the version probe and
        // before blocking ordinary launches. A random private filename and
        // the action lock protect against cooperating v2 writers; metadata
        // recheck under the short lock guards accidental last-moment changes.
        let stamp = stage_stamp(&self.stage.path)?;
        if sha256_hex_file(&self.stage.path)? != self.sha256
            || stage_stamp(&self.stage.path)? != stamp
        {
            return Err("Staged yt-dlp changed after verification".into());
        }
        {
            let _publication = ManagedYtDlpPublication::try_acquire().map_err(|e| {
                let message = format!("yt-dlp update deferred; executable publication unavailable: {e}");
                if e.kind() == io::ErrorKind::WouldBlock { PublicationFailure::Busy(message) }
                else { PublicationFailure::BeforeCommit(message) }
            })?;
            let parent = self.target.parent().ok_or("Managed yt-dlp target has no parent")?;
            ensure_update_directory(parent)?;
            plain_file_exists(&self.target)?;
            if stage_stamp(&self.stage.path)? != stamp {
                return Err("Staged yt-dlp changed before publication".into());
            }
            // Keep any caller-supplied commit guards alive through rename.
            let commit_guard = before_publish()?;
            // std::fs::rename uses same-volume replacement on Windows, as
            // already used by app_update_files. No remove/copy fallback on a
            // sharing violation or other rename failure: preserve old EXE.
            let renamed = fs::rename(&self.stage.path, &self.target);
            drop(commit_guard);
            renamed.map_err(|error| rename_failure(error, &self.target))?;
            self.stage.committed = true;
        }
        // A cooperating publisher still cannot race this verification because
        // the caller holds the action lock. Do not hold the short publication
        // lock while hashing the now-installed executable. If verification
        // fails after commit, do not blindly roll back over a live EXE.
        let installed_hash = sha256_hex_file(&self.target)
            .map_err(|e| PublicationFailure::AfterCommit(format!("yt-dlp was published, but installed checksum verification failed: {e}")))?;
        if installed_hash != self.sha256 {
            return Err(PublicationFailure::AfterCommit("yt-dlp was published, but its installed checksum changed; no unsafe rollback was attempted".to_owned()));
        }
        Ok(PublishedYtDlp { version: self.reported_version })
    }
}

fn probe_staged_version(path: &Path, cache_root: &Path, permitted: Option<&dyn Fn() -> bool>) -> Result<String, String> {
    // The candidate is not the live target. This cannot reacquire a shared
    // live-target lease, and the writer has not yet been acquired.
    // The preparation entry point holds the cache lease through the probe.
    let mut command = Command::new(path);
    configure_background_command(&mut command);
    configure_external_tool_temp(&mut command, cache_root)?;
    command.args(["--ignore-config", "--version"]);
    let output = super::process_guard::run_tracked_command_output_with_admission(&mut command, "staged yt-dlp version validation", || {
        permitted.map(super::passive_use_events::try_maintenance_probe_admission).transpose()
    })
        .map_err(|e| format!("Could not validate staged yt-dlp: {e}"))?;
    if !output.status.success() {
        return Err(format!("Staged yt-dlp version validation failed: {}", output.status));
    }
    let text = std::str::from_utf8(&output.stdout)
        .map_err(|_| "Staged yt-dlp version output was not UTF-8".to_owned())?;
    let version = text.trim();
    if YtDlpVersion::parse(version).is_none() {
        return Err("Staged yt-dlp did not report a supported release version".to_owned());
    }
    Ok(version.to_owned())
}

#[cfg(all(test, windows))]
mod tests {
    use super::*;

    #[test]
    fn only_sharing_and_lock_violations_are_publication_busy() {
        let classify = |code| rename_failure(io::Error::from_raw_os_error(code), Path::new(""));
        assert!(matches!(classify(32), PublicationFailure::Busy(_)));
        assert!(matches!(classify(33), PublicationFailure::Busy(_)));
        assert!(matches!(classify(5), PublicationFailure::BeforeCommit(_)));
        assert!(matches!(classify(112), PublicationFailure::BeforeCommit(_)));
    }
}

#[cfg(test)]
mod orphan_tests {
    use super::*;

    #[test]
    fn owner_names_and_records_are_exact() {
        let id = "a".repeat(32);
        let name = format!("{STAGE_PREFIX}{id}.exe");
        assert_eq!(owned_stage_name(&format!("{name}.owner")), Some(name.clone()));
        for bad in ["yt-dlp.exe.owner", ".v2-yt-dlp-short.exe.owner", ".v2-yt-dlp-aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaG.exe.owner"] {
            assert!(owned_stage_name(bad).is_none());
        }
        let record = stage_owner_text(&name, (123, 456));
        assert_eq!(parse_stage_owner(&record, &name), Some((123, 456)));
        assert!(parse_stage_owner(&record, "yt-dlp.exe").is_none());
        assert!(parse_stage_owner(&(record + "extra\n"), &name).is_none());
        assert!(parse_stage_owner(&stage_owner_text(&name, (123, 1_000_000_000)), &name).is_none());
    }

    #[test]
    fn orphan_cleanup_removes_only_owned_stage_and_marker() {
        let root = std::env::temp_dir().join(format!("v2-stage-test-{}", random_update_id().unwrap()));
        fs::create_dir(&root).unwrap();
        struct Root(PathBuf);
        impl Drop for Root { fn drop(&mut self) { let _ = fs::remove_dir_all(&self.0); } }
        let _root = Root(root.clone());
        let live = root.join("yt-dlp.exe");
        fs::write(&live, b"live").unwrap();
        let legacy = root.join(format!("{STAGE_PREFIX}{}.exe", "b".repeat(32)));
        fs::write(&legacy, b"legacy").unwrap();
        let path = root.join(format!("{STAGE_PREFIX}{}.exe", "c".repeat(32)));
        let output = File::create(&path).unwrap();
        let mut stage = PrivateStage { path: path.clone(), owner_marker: None, committed: false };
        if stage_creation(&output.metadata().unwrap()).is_none() {
            #[cfg(windows)]
            panic!("Windows test filesystem must expose stage creation time");
            #[cfg(not(windows))]
            return; // platform filesystem does not expose creation time
        }
        stage.record_owner(&output).unwrap();
        drop(output);
        let marker = stage.owner_marker.clone().unwrap();
        // Model the on-disk residue left by an interrupted stage, without
        // invoking Drop cleanup or leaking a file handle.
        stage.committed = true;
        stage.owner_marker = None;
        drop(stage);
        let other = root.join(format!("{STAGE_PREFIX}{}.exe", "d".repeat(32)));
        fs::write(&other, b"not owned").unwrap();
        let bad_marker = other.with_file_name(format!("{}.owner", other.file_name().unwrap().to_str().unwrap()));
        fs::write(&bad_marker, stage_owner_text(other.file_name().unwrap().to_str().unwrap(), (0, 0))).unwrap();
        clean_owned_orphan_stages(&root);
        assert!(!path.exists() && !marker.exists());
        assert_eq!(fs::read(&live).unwrap(), b"live");
        assert!(legacy.exists() && other.exists() && bad_marker.exists());
    }
}
