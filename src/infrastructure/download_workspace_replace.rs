//! Explicitly authorized replacement only. Destination-volume recovery records
//! survive cache removal; no automatic rollback of a possibly changed target.
use std::fs;
use std::io::ErrorKind;
#[cfg(windows)]
use std::io;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use serde::{Deserialize, Serialize};
use super::{DownloadWorkspace, DELIVERY_CANCELLED, RECORD_NAME, random_id, publish_without_overwrite, commit_new_file};
use super::super::runtime_paths::cache_metadata_is_link;
use super::super::yaml_store::write_yaml_file;

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub(super) struct ExistingFileStamp {
    volume: u32,
    index: [u32; 2],
    creation: [u32; 2],
    modified: [u32; 2],
    size: [u32; 2],
}

/// Separate full-width identity for recovery across process lifetimes.
/// The existing replacement stamp remains unchanged for its live checks.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub(super) struct PublicationFileStamp {
    volume: u64,
    id: [u8; 16],
    creation: [u32; 2],
    modified: [u32; 2],
    size: [u32; 2],
}

impl PublicationFileStamp {
    pub(super) fn has_publication_identity(&self) -> bool { self.id != [0; 16] }
}

#[cfg(windows)]
fn read_file_stamps(path: &Path, publication: bool) -> Result<(ExistingFileStamp, Option<PublicationFileStamp>), String> {
    use std::os::windows::{fs::OpenOptionsExt, io::AsRawHandle};
    #[repr(C)]
    #[derive(Default)]
    struct ByHandleFileInformation {
        attributes: u32,
        creation: [u32; 2],
        access: [u32; 2],
        modified: [u32; 2],
        volume: u32,
        size_high: u32,
        size_low: u32,
        links: u32,
        index_high: u32,
        index_low: u32,
    }
    #[link(name = "kernel32")]
    unsafe extern "system" {
        fn GetFileInformationByHandle(handle: *mut std::ffi::c_void, info: *mut ByHandleFileInformation) -> i32;
        fn GetFileInformationByHandleEx(handle: *mut std::ffi::c_void, class: i32,
            info: *mut std::ffi::c_void, size: u32) -> i32;
        fn GetVolumeInformationByHandleW(handle: *mut std::ffi::c_void, volume_name: *mut u16,
            volume_name_size: u32, serial: *mut u32, max_component: *mut u32, flags: *mut u32,
            filesystem_name: *mut u16, filesystem_name_size: u32) -> i32;
    }
    // Open the final component itself, not a reparse target.
    let file = fs::OpenOptions::new().read(true).custom_flags(0x00200000).open(path)
        .map_err(|e| format!("Could not inspect replacement target {}: {e}", path.display()))?;
    let mut info = ByHandleFileInformation::default();
    if unsafe { GetFileInformationByHandle(file.as_raw_handle(), &mut info) } == 0 {
        return Err(format!("Could not identify replacement target {}: {}", path.display(), io::Error::last_os_error()));
    }
    // Refuse directories, reparse points, read-only files and hard links.
    if info.attributes & (0x10 | 0x400 | 0x1) != 0 || info.links != 1 {
        return Err(format!("Not a replaceable regular file: {}", path.display()));
    }
    let existing = ExistingFileStamp { volume: info.volume, index: [info.index_high, info.index_low],
        creation: info.creation, modified: info.modified, size: [info.size_high, info.size_low] };
    let identity = if publication {
        #[repr(C)]
        #[derive(Default)]
        struct FileIdInfo { volume: u64, id: [u8; 16] }
        let mut fs_name = [0u16; 32];
        let mut id = FileIdInfo::default();
        let handle = file.as_raw_handle();
        let volume_ok = unsafe { GetVolumeInformationByHandleW(handle, std::ptr::null_mut(), 0,
            std::ptr::null_mut(), std::ptr::null_mut(), std::ptr::null_mut(),
            fs_name.as_mut_ptr(), fs_name.len() as u32) } != 0;
        let filesystem = String::from_utf16_lossy(&fs_name[..fs_name.iter().position(|&c| c == 0).unwrap_or(fs_name.len())]);
        // FAT file identifiers may change after rename. Only accept the
        // full FileIdInfo on reviewed filesystems, and never infer an ID
        // from the legacy 64-bit index if the full query fails.
        let id_ok = volume_ok && matches!(filesystem.as_str(), "NTFS" | "ReFS")
            && unsafe { GetFileInformationByHandleEx(handle, 18, (&mut id as *mut FileIdInfo).cast(),
                std::mem::size_of::<FileIdInfo>() as u32) } != 0;
        if id_ok && id.id != [0; 16] {
            Some(PublicationFileStamp { volume: id.volume, id: id.id, creation: info.creation,
                modified: info.modified, size: [info.size_high, info.size_low] })
        } else { None }
    } else { None };
    Ok((existing, identity))
}

#[cfg(windows)]
pub(super) fn existing_file_stamp(path: &Path) -> Result<ExistingFileStamp, String> {
    read_file_stamps(path, false).map(|(stamp, _)| stamp)
}

#[cfg(windows)]
pub(super) fn publication_file_stamp(path: &Path) -> Option<PublicationFileStamp> {
    read_file_stamps(path, true).ok()?.1
}

#[cfg(not(windows))]
pub(super) fn publication_file_stamp(_: &Path) -> Option<PublicationFileStamp> { None }

#[cfg(not(windows))]
pub(super) fn existing_file_stamp(_: &Path) -> Result<ExistingFileStamp, String> {
    Err("Explicit replacement is only supported on Windows.".to_owned())
}

pub(super) fn verify_expected(target: &Path, expected: Option<&ExistingFileStamp>) -> Result<(), String> {
    let unchanged = match (fs::symlink_metadata(target), expected) {
        (Err(e), None) if e.kind() == ErrorKind::NotFound => true,
        (Ok(m), Some(stamp)) if m.is_file() && !cache_metadata_is_link(&m) => {
            existing_file_stamp(target).is_ok_and(|actual| &actual == stamp)
        }
        _ => false,
    };
    if unchanged { Ok(()) } else { Err(format!("Destination changed since replacement was approved: {}", target.display())) }
}

/// ReplaceFileW preserves the replacement's file ID, but can inherit the
/// original's creation time and other metadata. Require independent evidence
/// for both the new destination and the original backup; never replay an API.
#[derive(Clone, Serialize, Deserialize)]
pub(in crate::infrastructure) struct ReplacementPublicationEvidence {
    staged: PublicationFileStamp,
    original: Option<PublicationFileStamp>,
}

impl ReplacementPublicationEvidence {
    fn capture(staged: &Path, target: &Path, expected: Option<&ExistingFileStamp>) -> Option<Self> {
        let staged = publication_file_stamp(staged)?;
        let original = match expected {
            Some(expected) => {
                // Do not capture a different original after the consent check.
                verify_expected(target, Some(expected)).ok()?;
                let original = publication_file_stamp(target)?;
                verify_expected(target, Some(expected)).ok()?;
                if original.volume != staged.volume || original.id == staged.id { return None; }
                Some(original)
            }
            None => None,
        };
        Some(Self { staged, original })
    }

    pub(in crate::infrastructure) fn confirms(&self, staged: &Path, target: &Path, backup: Option<&Path>) -> bool {
        if !self.staged.has_publication_identity()
            || !fs::symlink_metadata(staged).is_err_and(|e| e.kind() == ErrorKind::NotFound) { return false; }
        let Some(actual) = publication_file_stamp(target) else { return false; };
        match (&self.original, backup) {
            (None, None) => actual == self.staged,
            (Some(original), Some(backup)) => {
                original.has_publication_identity() && original.volume == self.staged.volume
                    && original.id != self.staged.id
                    && actual.volume == self.staged.volume && actual.id == self.staged.id
                    && actual.size == self.staged.size && actual.modified == self.staged.modified
                    // ReplaceFileW inherits creation time from the replaced file.
                    && actual.creation == original.creation
                    && publication_file_stamp(backup).is_some_and(|stamp| stamp == *original)
            }
            _ => false,
        }
    }
}

#[derive(Serialize)]
struct ReplacementEntry {
    source: PathBuf,
    destination: PathBuf,
    staged: PathBuf,
    backup: Option<PathBuf>,
    expected: Option<ExistingFileStamp>,
    #[serde(skip_serializing_if = "Option::is_none")]
    replacement_publication: Option<ReplacementPublicationEvidence>,
    state: &'static str,
}

impl ReplacementEntry {
    fn verify_backup(&self, backup: &Path) -> Result<(), String> {
        verify_expected(backup, self.expected.as_ref())?;
        if let Some(original) = self.replacement_publication.as_ref().and_then(|proof| proof.original.as_ref()) {
            if publication_file_stamp(backup).as_ref() != Some(original) {
                return Err(format!("Original backup identity changed: {}", backup.display()));
            }
        }
        Ok(())
    }
}

#[derive(Serialize)]
struct ReplacementJournal<'a> {
    operation: &'static str,
    state: &'static str,
    workspace: &'a Path,
    recovery_directory: &'a Path,
    artifacts: &'a [ReplacementEntry],
}

impl DownloadWorkspace {
    /// All new files are staged before touching any old file. The caller holds
    /// the cooperative delivery lock. Windows replacement is per-file, not a
    /// group transaction. On uncertainty leave both records and backups intact.
    pub(super) fn deliver_replacing(&self, pairs: &[(PathBuf, PathBuf)], expected: Vec<Option<ExistingFileStamp>>,
        representative: String, cancel: &AtomicBool) -> Result<String, String> {
        if pairs.len() != expected.len() || pairs.is_empty() || !expected.iter().any(Option::is_some) {
            return Err("Invalid authorized replacement plan.".to_owned());
        }
        let parent = pairs[0].1.parent().ok_or("Missing replacement destination folder.")?;
        for ((source, target), stamp) in pairs.iter().zip(&expected) {
            self.validate_source(source)?;
            if target.parent() != Some(parent) { return Err("Replacement destinations do not share a directory.".to_owned()); }
            verify_expected(target, stamp.as_ref())?;
        }
        if cancel.load(Ordering::Relaxed) { return Err(DELIVERY_CANCELLED.to_owned()); }
        // ReplaceFileW requires all three files on the same volume. A private
        // destination sibling directory also keeps backups outside cache cleanup.
        let recovery = parent.join(format!(".v2-replacement-{}", random_id()?));
        fs::create_dir(&recovery).map_err(|e| format!("Could not reserve replacement recovery directory: {e}"))?;
        let mut entries: Vec<_> = pairs.iter().zip(expected).enumerate().map(|(i, ((source, target), stamp))| ReplacementEntry {
            source: source.clone(), destination: target.clone(), staged: recovery.join(format!("new-{i}")),
            backup: stamp.as_ref().map(|_| recovery.join(format!("original-{i}"))), expected: stamp, replacement_publication: None, state: "pending",
        }).collect();
        let save = |state: &'static str, entries: &[ReplacementEntry]| {
            let record = ReplacementJournal { operation: self.operation, state, workspace: &self.path,
                recovery_directory: &recovery, artifacts: entries };
            // Destination journal is authoritative, even if cache is cleared.
            write_yaml_file(&recovery.join(RECORD_NAME), &record)?;
            write_yaml_file(&self.path.join(RECORD_NAME), &record)
        };
        let result = (|| -> Result<(), String> {
            save("replacement_staging", &entries)?;
            let locator = super::super::download_workspace_recovery::save_replacement_locator(&self.path, &recovery)?;
            for i in 0..entries.len() {
                let entry = &entries[i];
                self.validate_source(&entry.source)?;
                publish_without_overwrite(&entry.source, &entry.staged, false, cancel)?;
                entries[i].state = "staged";
                save("replacement_staging", &entries)?;
            }
            for entry in &entries { verify_expected(&entry.destination, entry.expected.as_ref())?; }
            for i in 0..entries.len() {
                if cancel.load(Ordering::Relaxed) { return Err(DELIVERY_CANCELLED.to_owned()); }
                let entry = &entries[i];
                verify_expected(&entry.destination, entry.expected.as_ref())?;
                let proof = ReplacementPublicationEvidence::capture(&entry.staged, &entry.destination, entry.expected.as_ref());
                entries[i].replacement_publication = proof;
                entries[i].state = "publishing";
                save("replacement_delivering", &entries)?;
                if cancel.load(Ordering::Relaxed) {
                    // No filesystem operation has begun for this entry.
                    entries[i].state = "staged";
                    entries[i].replacement_publication = None;
                    save(if i == 0 { "replacement_staging" } else { "replacement_delivering" }, &entries)?;
                    return Err(DELIVERY_CANCELLED.to_owned());
                }
                let entry = &entries[i];
                verify_expected(&entry.destination, entry.expected.as_ref())?;
                // A full original identity, if available, must still match
                // before touching the approved target (legacy checks remain).
                if let Some(original) = entry.replacement_publication.as_ref().and_then(|proof| proof.original.as_ref()) {
                    if publication_file_stamp(&entry.destination).as_ref() != Some(original) {
                        return Err(format!("Original changed before replacement: {}", entry.destination.display()));
                    }
                }
                if let Some(backup) = &entry.backup {
                    replace_with_backup(&entry.staged, &entry.destination, backup)?;
                    // Detect a different original caught by an external race.
                    // Preserve it and stop; never delete an unexpected backup.
                    entry.verify_backup(backup)?;
                } else {
                    commit_new_file(&entry.staged, &entry.destination).map_err(|e| format!("Could not publish {}: {e}", entry.destination.display()))?;
                }
                entries[i].state = "committed";
                if let Err(e) = save(if i + 1 == entries.len() { "delivered" } else { "replacement_delivering" }, &entries) {
                    if i + 1 == entries.len() {
                        eprintln!("[replacement] All files committed but journal update failed: {e}; retained {}", recovery.display());
                        return Ok(());
                    }
                    return Err(e);
                }
            }
            // Both delivered records must be durable before reclaiming originals.
            // Cleanup failures after a successful group are diagnostic only.
            let cleanup = (|| -> Result<(), String> {
                for entry in &entries {
                    if let Some(backup) = &entry.backup { entry.verify_backup(backup)?; }
                }
                for entry in &entries {
                    if let Some(backup) = &entry.backup {
                        entry.verify_backup(backup)?;
                        fs::remove_file(backup).map_err(|e| e.to_string())?;
                    }
                    fs::remove_file(&entry.source).map_err(|e| e.to_string())?;
                }
                remove_record_only_directory(&self.path)?;
                remove_record_only_directory(&recovery)?;
                // The locator must outlive the destination journal and backups.
                if fs::symlink_metadata(&recovery).is_err_and(|e| e.kind() == ErrorKind::NotFound) {
                    fs::remove_file(&locator).map_err(|e| e.to_string())?;
                }
                Ok(())
            })();
            if let Err(e) = cleanup { eprintln!("[replacement] Committed; cleanup retained at {}: {e}", recovery.display()); }
            Ok(())
        })();
        if let Err(error) = result {
            let committed = entries.iter().filter(|entry| entry.state == "committed").count();
            let ambiguous = entries.iter().any(|entry| entry.state == "publishing");
            if error == DELIVERY_CANCELLED && committed == 0 && !ambiguous {
                if let Err(e) = save("delivery_cancelled", &entries) {
                    eprintln!("[replacement] Could not record cancelled delivery: {e}");
                }
                eprintln!("[replacement] Cancelled before publication; retained {}", recovery.display());
                return Err(error);
            }
            return Err(format!("{error} Confirmed {committed}/{} replacements/publications; original backups and remaining files retained at {} (workspace {}). Do not retry blindly.", entries.len(), recovery.display(), self.path.display()));
        }
        Ok(representative)
    }
}

fn remove_record_only_directory(directory: &Path) -> Result<(), String> {
    let mut files = fs::read_dir(directory).map_err(|e| e.to_string())?;
    if files.next().is_some_and(|e| e.is_ok_and(|e| e.file_name() == RECORD_NAME)) && files.next().is_none() {
        fs::remove_file(directory.join(RECORD_NAME)).and_then(|_| fs::remove_dir(directory)).map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[cfg(windows)]
fn replace_with_backup(staged: &Path, target: &Path, backup: &Path) -> Result<(), String> {
    use std::os::windows::ffi::OsStrExt;
    #[link(name = "kernel32")]
    unsafe extern "system" {
        fn ReplaceFileW(replaced: *const u16, replacement: *const u16, backup: *const u16,
            flags: u32, exclude: *mut std::ffi::c_void, reserved: *mut std::ffi::c_void) -> i32;
    }
    verify_expected(backup, None)?;
    let wide = |path: &Path| path.as_os_str().encode_wide().chain(Some(0)).collect::<Vec<u16>>();
    let (target, staged, backup) = (wide(target), wide(staged), wide(backup));
    // No ignored metadata/ACL errors and no unsupported WRITE_THROUGH flag.
    if unsafe { ReplaceFileW(target.as_ptr(), staged.as_ptr(), backup.as_ptr(), 0, std::ptr::null_mut(), std::ptr::null_mut()) } == 0 {
        return Err(format!("Windows replacement failed: {}", io::Error::last_os_error()));
    }
    Ok(())
}

#[cfg(not(windows))]
fn replace_with_backup(_: &Path, _: &Path, _: &Path) -> Result<(), String> {
    Err("Explicit replacement is only supported on Windows.".to_owned())
}
