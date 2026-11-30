//! Chapter exports preserve the full track and publish the actual split
//! directory as a unit. The journal survives partial group publication.
use super::{DownloadWorkspace, DELIVERY_CANCELLED, RECORD_NAME, random_id, publish_without_overwrite, publish_without_overwrite_observed, PublicationEvidence};
use super::artifacts::{actual_family_suffix, choose_group_destinations, is_unfinished_suffix, lock_media_delivery, validate_destination_name};
use super::super::runtime_paths::{cache_metadata_is_link, plain_cache_directory};
use super::super::yaml_store::write_yaml_file;
use serde::{Deserialize, Serialize};
use super::replacement::{publication_file_stamp, PublicationFileStamp};
use std::{fs, io, path::{Path, PathBuf}, sync::atomic::{AtomicBool, Ordering}};
use std::collections::HashSet;

#[derive(Serialize)]
struct ChapterPublication {
    source: PathBuf,
    destination: PathBuf,
    state: &'static str,
    #[serde(skip_serializing_if = "Option::is_none")]
    staging: Option<PathBuf>,
    #[serde(skip_serializing_if = "Option::is_none")]
    publication: Option<PublicationEvidence>,
    #[serde(skip_serializing_if = "Option::is_none")]
    directory_publication: Option<ChapterDirectoryEvidence>,
}

/// Proof of the exact set of files prepared for a directory rename. A folder
/// name, count or matching file sizes alone do not establish publication.
#[derive(Serialize, Deserialize)]
pub(in crate::infrastructure) struct ChapterDirectoryEvidence {
    candidate: PathBuf,
    files: Vec<(String, PublicationFileStamp)>,
}

impl ChapterDirectoryEvidence {
    fn capture(candidate: &Path, files: &[PathBuf]) -> Option<Self> {
        if files.is_empty() { return None; }
        let files = files.iter().map(|file| {
            let name = file.file_name()?.to_str()?.to_owned();
            Some((name, publication_file_stamp(file)?))
        }).collect::<Option<Vec<_>>>()?;
        Some(Self { candidate: candidate.to_path_buf(), files })
    }

    pub(in crate::infrastructure) fn confirms(&self, workspace: &Path, source: &Path, target: &Path, chapters: &[PathBuf]) -> bool {
        let Some(parent) = source.parent() else { return false; };
        let Some(target_parent) = target.parent() else { return false; };
        if !source.is_absolute() || !target.is_absolute() || !self.candidate.is_absolute()
            || source.file_name().and_then(|n| n.to_str()) != Some("chapters")
            || !plain_cache_directory(parent) || !plain_cache_directory(target_parent)
            || parent.canonicalize().ok().as_deref() != Some(workspace)
            || !target_parent.canonicalize().is_ok_and(|p| !p.starts_with(workspace))
            || !plain_cache_directory(target) { return false; }
        let candidate_valid = self.candidate == source || (self.candidate.parent() == Some(target_parent)
            && self.candidate.file_name().and_then(|n| n.to_str()).is_some_and(|n| {
                n.strip_prefix(".v2-chapters-").and_then(|n| n.strip_suffix(".tmp"))
                    .is_some_and(|id| id.len() == 32 && id.bytes().all(|b| b.is_ascii_hexdigit()))
            }));
        if !candidate_valid || self.candidate == target
            || !fs::symlink_metadata(&self.candidate).is_err_and(|e| e.kind() == io::ErrorKind::NotFound)
            || self.files.is_empty() || self.files.len() != chapters.len() { return false; }
        let Ok(actual) = inventory_chapters(target) else { return false; };
        if actual.len() != self.files.len() { return false; }
        self.files.iter().zip(chapters).zip(actual).all(|(((name, stamp), chapter), file)| {
            chapter.parent() == Some(source) && chapter.file_name().and_then(|n| n.to_str()) == Some(name.as_str())
                && file.file_name().and_then(|n| n.to_str()) == Some(name.as_str())
                && stamp.has_publication_identity()
                && publication_file_stamp(&file).is_some_and(|actual| &actual == stamp)
        })
    }
}

#[derive(Serialize)]
struct ChapterJournal<'a> {
    operation: &'static str,
    destination: &'a Path,
    state: &'static str,
    artifacts: &'a [ChapterPublication],
    chapter_files: &'a [PathBuf],
}

impl DownloadWorkspace {
    pub(crate) fn music_chapter_directory(&self) -> PathBuf { self.path.join("chapters") }

    /// Called only after the yt-dlp process and both pipes have finished.
    /// None means no chapters were produced; the full-track path continues.
    pub(crate) fn deliver_music_chapters(&self, primaries: &[PathBuf], directory: &Path, folder_name: &str,
        cancel: &AtomicBool) -> Result<Option<String>, String> {
        if directory != self.music_chapter_directory().as_path() || !plain_cache_directory(directory) {
            return Err("Invalid private music chapter directory.".to_owned());
        }
        let chapters = inventory_chapters(directory)?;
        let full_files = self.discover_media_artifacts_except(primaries, false, Some(directory))?;
        if chapters.is_empty() {
            fs::remove_dir(directory).map_err(|e| format!("Could not remove empty chapter folder: {e}"))?;
            return Ok(None);
        }
        validate_destination_name(folder_name)?;
        let mut names = Vec::new();
        let mut records = Vec::new();
        for source in &full_files {
            let name = source.file_name().and_then(|n| n.to_str()).ok_or("Invalid full-track name.")?;
            let suffix = actual_family_suffix(source, primaries, false)?;
            let stem = name.strip_suffix(suffix).filter(|s| !s.is_empty()).ok_or("Invalid full-track stem.")?;
            names.push((stem.to_owned(), suffix.to_owned()));
            records.push(ChapterPublication { source: source.clone(), destination: self.destination.join(name), state: "pending", staging: None, publication: None, directory_publication: None });
        }
        names.push((folder_name.to_owned(), String::new()));
        records.push(ChapterPublication { source: directory.to_path_buf(), destination: self.destination.join(folder_name), state: "pending", staging: None, publication: None, directory_publication: None });
        self.record_chapter_group("ready_to_deliver", &records, &chapters)?;
        let _lock = lock_media_delivery()?;
        let targets = choose_group_destinations(&self.destination, &names, cancel)?;
        for (record, target) in records.iter_mut().zip(targets) { record.destination = target; }
        self.record_chapter_group("ready_to_deliver", &records, &chapters)?;
        let count = records.len();
        let folder = records.last().ok_or("Missing chapter folder target.")?.destination.clone();
        for index in 0..count {
            let partial = |error: String| if index == 0 { error } else { format!("{error} Published {index}/{count} group entries; committed outputs retained.") };
            if cancel.load(Ordering::Relaxed) { return Err(partial(DELIVERY_CANCELLED.to_owned())); }
            records[index].state = "publishing";
            self.record_chapter_group("delivering", &records, &chapters).map_err(&partial)?;
            let source = records[index].source.clone();
            let target = records[index].destination.clone();
            if index + 1 == count {
                publish_chapter_directory(&source, &target, &chapters, cancel, |candidate, files| {
                    if candidate != source.as_path() { records[index].staging = Some(candidate.to_path_buf()); }
                    records[index].directory_publication = files.and_then(|files| ChapterDirectoryEvidence::capture(candidate, files));
                    self.record_chapter_group("delivering", &records, &chapters)
                }).map_err(&partial)?;
            } else {
                self.validate_source(&source).map_err(&partial)?;
                publish_without_overwrite_observed(&source, &target, true, cancel, |candidate| {
                    records[index].publication = PublicationEvidence::capture(candidate);
                    self.record_chapter_group("delivering", &records, &chapters)
                }).map_err(&partial)?;
            }
            records[index].state = "committed";
            if let Err(error) = self.record_chapter_group(if index + 1 == count { "delivered" } else { "delivering" }, &records, &chapters) {
                if index + 1 == count {
                    eprintln!("[music chapters] Entire group committed; final journal failed: {error}");
                    return Ok(Some(folder.display().to_string()));
                }
                return Err(format!("Published {}/{count} entries but journal update failed: {error}", index + 1));
            }
        }
        // The cross-volume path leaves source copies until the entire group is
        // committed. Remove only known files, never an unexplained directory.
        for source in full_files.iter().chain(chapters.iter()) {
            if let Err(e) = fs::remove_file(source) {
                if e.kind() != io::ErrorKind::NotFound {
                    eprintln!("[music chapters] Source cleanup failed: {e}");
                    return Ok(Some(folder.display().to_string()));
                }
            }
        }
        if let Err(e) = fs::remove_dir(directory) {
            if e.kind() != io::ErrorKind::NotFound {
                eprintln!("[music chapters] Chapter workspace cleanup failed: {e}");
                return Ok(Some(folder.display().to_string()));
            }
        }
        if fs::read_dir(&self.path).ok().is_some_and(|mut entries| {
            entries.next().is_some_and(|e| e.is_ok_and(|entry| entry.file_name() == RECORD_NAME)) && entries.next().is_none()
        }) {
            if let Err(e) = fs::remove_file(self.path.join(RECORD_NAME)).and_then(|_| fs::remove_dir(&self.path)) {
                eprintln!("[music chapters] Workspace cleanup failed: {e}");
            }
        }
        Ok(Some(folder.display().to_string()))
    }

    fn record_chapter_group(&self, state: &'static str, artifacts: &[ChapterPublication], chapters: &[PathBuf]) -> Result<(), String> {
        write_yaml_file(&self.path.join(RECORD_NAME), &ChapterJournal {
            operation: "music_chapters", destination: &self.destination, state, artifacts, chapter_files: chapters,
        })
    }
}

fn inventory_chapters(directory: &Path) -> Result<Vec<PathBuf>, String> {
    let mut names = HashSet::new();
    let mut files = Vec::new();
    for entry in fs::read_dir(directory).map_err(|e| e.to_string())? {
        let entry = entry.map_err(|e| e.to_string())?;
        let path = entry.path();
        let m = fs::symlink_metadata(&path).map_err(|e| e.to_string())?;
        let name = path.file_name().and_then(|n| n.to_str()).ok_or("Invalid chapter filename.")?;
        validate_destination_name(name)?;
        let extension = path.extension().and_then(|e| e.to_str()).ok_or("Chapter output has no extension.")?;
        if !m.is_file() || cache_metadata_is_link(&m) || m.len() == 0 || is_unfinished_suffix(extension)
            || path.file_stem().and_then(|s| s.to_str()).and_then(|s| s.rsplit_once('.')).is_some_and(|(_, tail)| is_unfinished_suffix(tail))
            || !names.insert(name.to_lowercase()) {
            return Err(format!("Invalid or unfinished chapter output: {}", path.display()));
        }
        files.push(path);
    }
    files.sort();
    Ok(files)
}

fn publish_chapter_directory(source: &Path, target: &Path, files: &[PathBuf], cancel: &AtomicBool,
    mut record_candidate: impl FnMut(&Path, Option<&[PathBuf]>) -> Result<(), String>) -> Result<(), String> {
    if !plain_cache_directory(source) || inventory_chapters(source)?.as_slice() != files {
        return Err("Chapter inventory changed before publication.".to_owned());
    }
    let parent = target.parent().ok_or("Missing chapter destination parent.")?;
    fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    if cancel.load(Ordering::Relaxed) { return Err(DELIVERY_CANCELLED.to_owned()); }
    record_candidate(source, Some(files))?;
    if cancel.load(Ordering::Relaxed) { return Err(DELIVERY_CANCELLED.to_owned()); }
    match commit_new_directory(source, target) {
        Ok(()) => return Ok(()),
        Err(e) if e.kind() == io::ErrorKind::CrossesDevices => {},
        Err(e) => return Err(format!("Could not deliver chapter directory: {e}")),
    }
    // Cross-volume: build a complete private folder on the target volume,
    // then publish its name without replacing anything. Keep source intact.
    let staging = reserve_chapter_staging(parent)?;
    let mut copied = Vec::new();
    let result = (|| {
        record_candidate(&staging, None)?;
        for file in files {
            let dest = staging.join(file.file_name().ok_or("Missing chapter filename.")?);
            publish_without_overwrite(file, &dest, false, cancel)?;
            copied.push(dest);
        }
        if cancel.load(Ordering::Relaxed) { return Err(DELIVERY_CANCELLED.to_owned()); }
        if !plain_cache_directory(&staging) || inventory_chapters(&staging)?.as_slice() != copied.as_slice() {
            return Err("Unexpected staged chapter inventory.".to_owned());
        }
        if cancel.load(Ordering::Relaxed) { return Err(DELIVERY_CANCELLED.to_owned()); }
        record_candidate(&staging, Some(&copied))?;
        if cancel.load(Ordering::Relaxed) { return Err(DELIVERY_CANCELLED.to_owned()); }
        commit_new_directory(&staging, target).map_err(|e| format!("Could not publish staged chapter directory: {e}"))
    })();
    if result.is_err() {
        for path in copied { let _ = fs::remove_file(path); }
        if let Err(e) = fs::remove_dir(&staging) { eprintln!("[music chapters] Retained staging {}: {e}", staging.display()); }
    }
    result
}

fn reserve_chapter_staging(parent: &Path) -> Result<PathBuf, String> {
    for _ in 0..16 {
        let p = parent.join(format!(".v2-chapters-{}.tmp", random_id()?));
        match fs::create_dir(&p) {
            Ok(()) => return Ok(p),
            Err(e) if e.kind() == io::ErrorKind::AlreadyExists => continue,
            Err(e) => return Err(format!("Could not reserve chapter staging directory: {e}")),
        }
    }
    Err("Could not reserve chapter staging directory.".to_owned())
}

#[cfg(windows)]
fn commit_new_directory(source: &Path, destination: &Path) -> io::Result<()> {
    // MoveFileExW without REPLACE_EXISTING or COPY_ALLOWED. Works for a
    // directory on the same volume; cross-volume is explicitly staged.
    super::move_workspace_file(source, destination, 0x8)
}

#[cfg(not(windows))]
fn commit_new_directory(_source: &Path, _destination: &Path) -> io::Result<()> {
    Err(io::Error::new(io::ErrorKind::Unsupported, "No-replace chapter directory publication requires Windows"))
}
