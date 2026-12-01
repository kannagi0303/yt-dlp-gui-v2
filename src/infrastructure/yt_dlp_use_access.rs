//! Shared admission for the exact v2-managed yt-dlp executable.
//!
//! Keep the lock outside the configurable cache and outside the replaceable
//! executable. All instances of this installation use one stable lock file.
//! Captured-output and direct-spawn readers use the same admission protocol.
//! Both existing deployment paths use the short publication-only writer.
//! The staged version probe happens before the writer is acquired.
use std::fs::{self, File, OpenOptions};
use std::io::{self, ErrorKind};
use std::path::Path;
use std::process::{Child, Command};
use std::sync::Mutex;

use super::runtime_paths::{application_root, cache_metadata_is_link, plain_cache_directory};
use super::tool_install::{DependencyTool, resolve_support_path};

const LOCK_NAME: &str = ".yt-dlp-use.lock";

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
fn matches_target(program: &Path, target: &Path) -> bool {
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

fn open_lock_at(root: &Path) -> io::Result<File> {
    let data = root.join("data");
    fs::create_dir_all(&data)?;
    if !plain_cache_directory(&data) {
        return Err(io::Error::other("Unsafe yt-dlp coordination directory"));
    }
    let path = data.join(LOCK_NAME);
    match fs::symlink_metadata(&path) {
        Ok(metadata) if metadata.is_file() && !cache_metadata_is_link(&metadata) => {},
        Err(error) if error.kind() == ErrorKind::NotFound => {},
        Ok(_) => return Err(io::Error::other("Unsafe yt-dlp coordination file")),
        Err(error) => return Err(error),
    }
    let mut options = OpenOptions::new();
    options.read(true).write(true).create(true).truncate(false);
    #[cfg(windows)]
    {
        use std::os::windows::fs::OpenOptionsExt;
        // FILE_SHARE_READ | FILE_SHARE_WRITE, deliberately no FILE_SHARE_DELETE.
        // Prevent deleting/renaming the lock while a participant holds it.
        options.share_mode(0x1 | 0x2);
    }
    let file = options.open(&path)?;
    let metadata = file.metadata()?;
    if !metadata.is_file() || cache_metadata_is_link(&metadata) {
        return Err(io::Error::other("Unsafe opened yt-dlp coordination file"));
    }
    Ok(file)
}

/// Hold from before Command::spawn through actual exit and pipe drainage.
/// This does not authenticate the executable or authorize any update.
#[derive(Debug)]
pub(crate) struct ManagedYtDlpUse {
    _lock: File,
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

    /// wait_with_output consumes Child even on error. If its exit/EOF was not
    /// established, conservatively retain the lease for this owner process's
    /// lifetime, instead of falsely reporting an idle executable. No new thread,
    /// process polling or fake completion. Replace with explicit child error
    /// recovery when the direct-spawn lifetime work is integrated.
    pub(super) fn retain_after_uncertain_exit(self) {
        static UNCERTAIN: Mutex<Vec<ManagedYtDlpUse>> = Mutex::new(Vec::new());
        UNCERTAIN.lock().unwrap_or_else(std::sync::PoisonError::into_inner).push(self);
    }
}

/// Error-path cleanup for a child still owned by the caller. Close parent
/// pipe ends before waiting; any reader threads that already own their ends
/// must still be joined by the caller. A failed kill or wait is not exit proof.
pub(crate) fn stop_and_reap_failed_child(child: &mut Child) -> bool {
    drop(child.stdin.take());
    drop(child.stdout.take());
    drop(child.stderr.take());
    match child.try_wait() {
        Ok(Some(_)) => return true,
        Ok(None) => super::process_guard::terminate_process_tree(child.id()),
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
    passive_event: Option<super::passive_yt_dlp_maintenance::PassiveUseEvent>,
    // A streaming JSON producer can reuse its already decoded records.
    observation: Option<super::passive_dependency_observer::ObservationToken>,
    report: super::passive_dependency_update::VersionReport,
    observation_valid: bool,
}

impl ManagedYtDlpChildUse {
    pub(crate) fn spawn(command: &mut Command) -> io::Result<(Child, Self)> {
        Self::spawn_inner(command, None)
    }

    pub(crate) fn spawn_json_lines(command: &mut Command, label: &str) -> io::Result<(Child, Self)> {
        Self::spawn_inner(command, Some(label))
    }

    fn spawn_inner(command: &mut Command, label: Option<&str>) -> io::Result<(Child, Self)> {
        let access = ManagedYtDlpUse::acquire_for_command(command)?;
        let passive_event = access.as_ref().and_then(|_| super::passive_use_events::capture_for_scoped_use(command));
        let observation = passive_event.as_ref().and_then(|event| {
            label.and_then(|label| super::passive_dependency_observer::begin_for_event(command, label, event))
        });
        // Failed spawn has no child to protect. Drop the lease normally.
        let child = command.spawn()?;
        Ok((child, Self { access, passive_event, observation,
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
    pub(crate) fn finish_successful(mut self, completion_confirmed: bool, use_succeeded: bool) {
        if completion_confirmed {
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
    }

    /// Call only after the worker has observed child exit and pipe completion
    /// (or deliberate pipe closure following an intentional stop). The result
    /// of the media operation, including cancellation, is not exit evidence.
    pub(crate) fn finish(mut self, completion_confirmed: bool) {
        if completion_confirmed {
            drop(self.access.take());
        }
    }
}

impl Drop for ManagedYtDlpChildUse {
    fn drop(&mut self) {
        // Early return, panic, wait or pipe error: do not authorize a writer
        // merely because the worker lost ownership of its Child or pipes.
        if let Some(access) = self.access.take() {
            access.retain_after_uncertain_exit();
        }
    }
}

/// Short publication-only writer. Do not hold while fetching release
/// data, downloading assets, waiting for other readers, or running a normal
/// captured-output version probe (that would acquire its own shared lease).
/// The existing component-update action lock must be acquired first.
#[derive(Debug)]
pub(super) struct ManagedYtDlpPublication {
    _lock: File,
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

    /// Nonblocking admission: an active reader defers publication.
    pub(super) fn try_acquire() -> io::Result<Self> {
        Self::try_acquire_at(&application_root())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::path::PathBuf;

    struct TestRoot(PathBuf);
    impl TestRoot {
        fn new() -> Self {
            let mut random = [0u8; 16];
            getrandom::fill(&mut random).unwrap();
            let root = std::env::temp_dir().join(format!("v2-yt-dlp-access-{:032x}", u128::from_le_bytes(random)));
            fs::create_dir(&root).unwrap();
            Self(root)
        }
    }
    impl Drop for TestRoot {
        fn drop(&mut self) { let _ = fs::remove_dir_all(&self.0); }
    }

    #[test]
    fn readers_coexist_and_writer_defers_until_last_release() {
        let root = TestRoot::new();
        let first = ManagedYtDlpUse::acquire_at(&root.0).unwrap();
        let second = ManagedYtDlpUse::acquire_at(&root.0).unwrap();
        assert_eq!(ManagedYtDlpPublication::try_acquire_at(&root.0).unwrap_err().kind(), ErrorKind::WouldBlock);
        drop(first);
        assert!(ManagedYtDlpPublication::try_acquire_at(&root.0).is_err());
        drop(second);
        let writer = ManagedYtDlpPublication::try_acquire_at(&root.0).unwrap();
        assert!(ManagedYtDlpPublication::try_acquire_at(&root.0).is_err());
        let another = open_lock_at(&root.0).unwrap();
        assert!(another.try_lock_shared().is_err());
        drop(another);
        drop(writer);
        let _reader = ManagedYtDlpUse::acquire_at(&root.0).unwrap();
        assert!(root.0.join("data").join(LOCK_NAME).is_file());
    }

    #[test]
    fn direct_spawn_guard_releases_on_confirmed_completion() {
        let root = TestRoot::new();
        let access = ManagedYtDlpUse::acquire_at(&root.0).unwrap();
        let guard = ManagedYtDlpChildUse { access: Some(access), passive_event: None, observation: None,
            report: crate::infrastructure::passive_dependency_update::VersionReport::Missing, observation_valid: true };
        assert!(ManagedYtDlpPublication::try_acquire_at(&root.0).is_err());
        guard.finish(true);
        assert!(ManagedYtDlpPublication::try_acquire_at(&root.0).is_ok());
    }

    #[test]
    fn already_exited_child_is_reaped_without_retaining_pipe_ends() {
        #[cfg(windows)]
        let mut command = { let mut command = Command::new("cmd.exe"); command.args(["/D", "/C", "exit 0"]); command };
        #[cfg(not(windows))]
        let mut command = { let mut command = Command::new("sh"); command.args(["-c", "exit 0"]); command };
        command.stdin(std::process::Stdio::piped()).stdout(std::process::Stdio::piped()).stderr(std::process::Stdio::piped());
        let mut child = command.spawn().unwrap();
        assert!(child.wait().unwrap().success());
        assert!(stop_and_reap_failed_child(&mut child));
        assert!(child.stdin.is_none() && child.stdout.is_none() && child.stderr.is_none());
    }

    #[test]
    fn target_selection_does_not_depend_on_executable_presence() {
        let root = TestRoot::new();
        let managed = root.0.join("tools").join("yt-dlp");
        let external = root.0.join("external");
        fs::create_dir_all(&managed).unwrap();
        fs::create_dir(&external).unwrap();
        let target = managed.join("yt-dlp.exe");
        assert!(!target.exists());
        assert!(matches_target(&target, &target));
        assert!(matches_target(&managed.join("..").join("yt-dlp").join("yt-dlp.exe"), &target));
        assert!(!matches_target(&external.join("yt-dlp.exe"), &target));
        assert!(!matches_target(Path::new("yt-dlp.exe"), &target));
        fs::write(&target, b"fixture, not executable").unwrap();
        assert!(matches_target(&target.canonicalize().unwrap(), &target));
    }

    #[test]
    fn rejects_directory_in_place_of_lock_file() {
        let root = TestRoot::new();
        fs::create_dir_all(root.0.join("data").join(LOCK_NAME)).unwrap();
        assert!(ManagedYtDlpUse::acquire_at(&root.0).is_err());
        assert!(ManagedYtDlpPublication::try_acquire_at(&root.0).is_err());
    }
}
