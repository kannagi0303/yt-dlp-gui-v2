//! Staging and short, exclusive publication of the single managed yt-dlp EXE.
//!
//! Both existing deployment entry points hold the component-update action
//! lock before calling this module. Downloads, checksum validation and the
//! candidate's version probe do NOT hold the executable publication lock.
//! This is a manual-install boundary, not passive-update authorization.
use std::fs::{self, File, OpenOptions};
use std::io;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::time::SystemTime;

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

/// A private, uniquely named sibling of the live EXE. Never delete the live
/// file first, and never copy bytes directly over it. Drop cleans only the
/// staging file owned by this object; a process crash may leave an orphan.
struct PrivateStage {
    path: PathBuf,
    committed: bool,
}

impl Drop for PrivateStage {
    fn drop(&mut self) {
        if !self.committed {
            let _ = fs::remove_file(&self.path);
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
        let stage = PrivateStage { path, committed: false };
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
    pub(super) fn publish<T>(mut self, before_publish: impl FnOnce() -> Result<T, String>) -> Result<PublishedYtDlp, String> {
        // Recheck the exact staged bytes after executing the version probe and
        // before blocking ordinary launches. A random private filename and
        // the action lock protect against cooperating v2 writers; metadata
        // recheck under the short lock guards accidental last-moment changes.
        let stamp = stage_stamp(&self.stage.path)?;
        if sha256_hex_file(&self.stage.path)? != self.sha256
            || stage_stamp(&self.stage.path)? != stamp
        {
            return Err("Staged yt-dlp changed after verification".to_owned());
        }
        {
            let _publication = ManagedYtDlpPublication::try_acquire()
                .map_err(|e| format!("yt-dlp update deferred; executable publication unavailable: {e}"))?;
            let parent = self.target.parent().ok_or("Managed yt-dlp target has no parent")?;
            ensure_update_directory(parent)?;
            plain_file_exists(&self.target)?;
            if stage_stamp(&self.stage.path)? != stamp {
                return Err("Staged yt-dlp changed before publication".to_owned());
            }
            // Keep any caller-supplied commit guards alive through rename.
            let commit_guard = before_publish()?;
            // std::fs::rename uses same-volume replacement on Windows, as
            // already used by app_update_files. No remove/copy fallback on a
            // sharing violation or other rename failure: preserve old EXE.
            fs::rename(&self.stage.path, &self.target)
                .map_err(|e| format!("Could not publish yt-dlp; previous executable was not removed: {e}"))?;
            self.stage.committed = true;
            drop(commit_guard);
        }
        // A cooperating publisher still cannot race this verification because
        // the caller holds the action lock. Do not hold the short publication
        // lock while hashing the now-installed executable. If verification
        // fails after commit, do not blindly roll back over a live EXE.
        let installed_hash = sha256_hex_file(&self.target)
            .map_err(|e| format!("yt-dlp was published, but installed checksum verification failed: {e}"))?;
        if installed_hash != self.sha256 {
            return Err("yt-dlp was published, but its installed checksum changed; no unsafe rollback was attempted".to_owned());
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
