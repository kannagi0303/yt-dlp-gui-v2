//! Actual media artifact discovery and per-file publication journal.
//! Only v2-owned, freshly isolated attempts enter this path. No guessed
//! sidecar extension list, no automatic replay of an ambiguous publication.
use crate::infrastructure::cache_lock::CacheLock;
use std::collections::HashSet;
use std::ffi::OsString;
use std::fs;
use std::io::ErrorKind;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};

use serde::Serialize;

use super::{DownloadWorkspace, DeliveryBatch, DeliveryConflictDecision, DeliveryConflictPair, DELIVERY_CANCELLED, RECORD_NAME, publish_without_overwrite_observed, PublicationEvidence};
use super::replacement::{ExistingFileStamp, existing_file_stamp, verify_expected};
use super::super::runtime_paths::{application_root, cache_metadata_is_link, plain_cache_directory};
use crate::infrastructure::yaml_store::write_yaml_file;

#[derive(Serialize)]
#[serde(rename_all = "snake_case")]
enum ArtifactState { Pending, Publishing, Committed }

#[derive(Serialize)]
struct ArtifactRecord {
    source: PathBuf,
    destination: PathBuf,
    primary: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    reused_existing: Option<bool>,
    state: ArtifactState,
    #[serde(skip_serializing_if = "Option::is_none")]
    publication: Option<PublicationEvidence>,
}

#[derive(Serialize)]
struct ArtifactJournal<'a> {
    managed_lifecycle: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    attempt_id: Option<&'a str>,
    operation: &'static str,
    destination: &'a Path,
    state: &'static str,
    artifacts: &'a [ArtifactRecord],
}

#[derive(Serialize)]
struct MediaInventoryRecord<'a> {
    managed_lifecycle: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    attempt_id: Option<&'a str>,
    operation: &'static str,
    destination: &'a Path,
    state: &'static str,
    source: Option<&'a Path>,
    primary_paths: &'a [PathBuf],
    files: &'a [PathBuf],
}

impl DownloadWorkspace {
    /// Shared GUI / Native Host primary and chapter verification. Call only
    /// after successful tool exit and both readers have completed to EOF.
    pub(crate) fn confirm_yt_dlp_media_outputs(&self, stdout_lines: &[String], stderr_lines: &[String]) -> Result<Vec<PathBuf>, String> {
        // yt-dlp can report a successful exit even when removing a superseded
        // intermediate failed. Never interpret that leftover as an artifact.
        if stdout_lines.iter().chain(stderr_lines).any(|line| line.trim_start().starts_with("WARNING: Unable to delete file ")) {
            return Err("yt-dlp reported an intermediate file removal failure; workspace retained for inspection.".to_owned());
        }
        let mut paths = Vec::new();
        for payload in stdout_lines.iter().filter_map(|line| line.trim().strip_prefix(super::super::FINAL_OUTPUT_PATH_PREFIX)) {
            let reported = serde_json::from_str::<String>(payload.trim())
                .map_err(|e| format!("Invalid yt-dlp final output event: {e}"))?;
            let source = self.verified_media_source(Path::new(&reported))?;
            if paths.contains(&source) {
                return Err(format!("Repeated primary output path: {}. Possible output collision.", source.display()));
            }
            paths.push(source);
        }
        if paths.is_empty() { return Err("No confirmed media output event.".to_owned()); }
        // Chapter writer is a v2 operation: resolve relative tool paths inside
        // this workspace and only write beside a confirmed primary.
        crate::infrastructure::yt_dlp_chapters::write_managed_chapter_sidecars(stdout_lines, |reported| {
            let source = self.verified_media_source(reported)?;
            if !paths.contains(&source) { return Err("Chapter event refers to an unconfirmed primary.".to_owned()); }
            Ok(source)
        })?;
        Ok(paths)
    }

    /// Scan only after successful process exit and both pipes' EOF. The
    /// reported primary paths anchor families; extra real files are accepted
    /// by family membership, never by a predicted list of language/extensions.
    /// An unexplained entry fails closed, preserving the whole workspace.
    pub(crate) fn discover_media_artifacts(&self, primaries: &[PathBuf], sections: bool) -> Result<Vec<PathBuf>, String> {
        self.discover_media_artifacts_except(primaries, sections, &[])
    }

    pub(super) fn discover_media_artifacts_except(&self, primaries: &[PathBuf], sections: bool, excluded: &[PathBuf]) -> Result<Vec<PathBuf>, String> {
        if primaries.is_empty() { return Err("No primary media to associate artifacts with.".to_owned()); }
        let mut stems = Vec::new();
        let mut primary_names = HashSet::new();
        for primary in primaries {
            self.validate_source(primary)?;
            let name = primary.file_name().and_then(|name| name.to_str()).ok_or("Invalid primary name.")?;
            if !primary_names.insert(name.to_lowercase()) {
                return Err("Primary filenames collide.".to_owned());
            }
            let stem = primary.file_stem().and_then(|name| name.to_str()).ok_or("Invalid primary stem.")?;
            stems.push(stem.to_owned());
            // yt-dlp may leave a shared subtitle/cover for several sections.
            // Derive its base only from an actual numbered output, not a
            // precomputed list of section files.
            if sections {
                if let Some((base, number)) = stem.rsplit_once(" - ") {
                    if !base.is_empty() && !number.is_empty() && number.bytes().all(|b| b.is_ascii_digit()) {
                        stems.push(base.to_owned());
                    }
                }
            }
        }
        stems.sort_by_key(|stem| std::cmp::Reverse(stem.len()));
        stems.dedup();
        let mut actual = Vec::new();
        for path in self.attempt_files()? {
            if excluded.contains(&path) { continue; }
            self.validate_source(&path)?;
            let name = path.file_name().and_then(|name| name.to_str()).ok_or("Invalid artifact name.")?;
            if name.contains(['/', '\\', ':']) {
                return Err(format!("Invalid artifact name: {name}"));
            }
            if !primaries.contains(&path) {
                let suffix = stems.iter().find_map(|stem| name.strip_prefix(stem.as_str())
                    .and_then(|rest| rest.strip_prefix('.')))
                    .ok_or_else(|| format!("Unassociated workspace file: {}", path.display()))?;
                if suffix.is_empty() || is_unfinished_suffix(suffix) {
                    return Err(format!("Unfinished or ambiguous workspace file: {}", path.display()));
                }
            }
            actual.push(path);
        }
        if primaries.iter().any(|primary| !actual.contains(primary)) {
            return Err("A confirmed primary is missing from the actual inventory.".to_owned());
        }
        actual.sort();
        Ok(actual)
    }

    pub(crate) fn record_media_inventory(&self, state: &'static str, primaries: &[PathBuf], files: &[PathBuf], active: Option<&Path>) -> Result<(), String> {
        write_yaml_file(&self.verified_record_path()?, &MediaInventoryRecord {
            managed_lifecycle: true, attempt_id: (!self.is_gallery()).then(|| self.id()),
            operation: self.operation, destination: &self.destination, state,
            source: active, primary_paths: primaries, files,
        })
    }

    /// Build and persist the whole mapping before touching the destination.
    /// Per-file no-replace publication protects each existing target. A set
    /// of files is not a filesystem transaction: on partial commit, retain
    /// the journal and report the partial result, never roll back user files.
    /// Noninteractive exports never authorize replacement or retain a GUI queue owner.
    pub(crate) fn deliver_media_artifacts_keep_both(
        &self, primaries: &[PathBuf], actual: &[PathBuf], sections: bool, cancel: &AtomicBool,
        destination_name: impl Fn(&Path) -> Result<OsString, String>,
    ) -> Result<String, String> {
        self.deliver_media_artifacts_with_policy(primaries, actual, sections, cancel,
            destination_name, None, None,
            None::<fn(&[DeliveryConflictPair], bool, bool) -> Result<DeliveryConflictDecision, String>>)
    }

    pub(crate) fn deliver_media_artifacts_with_conflict_decision(
        &self, primaries: &[PathBuf], actual: &[PathBuf], sections: bool, cancel: &AtomicBool,
        destination_name: impl Fn(&Path) -> Result<OsString, String>,
        batch: Option<&DeliveryBatch>,
        pending: Option<&super::PendingDeliveryIntent>,
        decide: impl FnOnce(&[DeliveryConflictPair], bool, bool) -> Result<DeliveryConflictDecision, String>,
    ) -> Result<String, String> {
        self.deliver_media_artifacts_with_policy(primaries, actual, sections, cancel,
            destination_name, batch, pending, Some(decide))
    }

    fn deliver_media_artifacts_with_policy(
        &self, primaries: &[PathBuf], actual: &[PathBuf], sections: bool, cancel: &AtomicBool,
        destination_name: impl Fn(&Path) -> Result<OsString, String>,
        batch: Option<&DeliveryBatch>,
        pending: Option<&super::PendingDeliveryIntent>,
        decide: Option<impl FnOnce(&[DeliveryConflictPair], bool, bool) -> Result<DeliveryConflictDecision, String>>,
    ) -> Result<String, String> {
        // A verified complete GUI family can be recorded even if Stop arrived
        // just before delivery. No destination access is authorized by this.
        if pending.is_none() && cancel.load(Ordering::Relaxed) { return Err(DELIVERY_CANCELLED.to_owned()); }
        let representative = primaries.last().ok_or("No primary output to deliver.")?;
        let mut artifacts = Vec::new();
        let mut names = Vec::new();
        let mut initial_names = HashSet::new();
        // Publish sidecars first and primaries in event order. This also
        // preserves the existing UI convention of the last primary path.
        for source in actual.iter().filter(|path| !primaries.contains(path)).chain(primaries.iter()) {
            self.validate_source(source)?;
            let name = destination_name(source)?;
            let name = name.into_string().map_err(|_| "Invalid artifact destination name.")?;
            validate_destination_name(&name)?;
            if !initial_names.insert(name.to_lowercase()) {
                return Err(format!("Artifact destination names collide: {name}"));
            }
            let suffix = actual_family_suffix(source, primaries, sections)?;
            let stem = name.strip_suffix(suffix).filter(|stem| !stem.is_empty())
                .ok_or("Destination does not preserve the actual family suffix.")?;
            names.push((stem.to_owned(), suffix.to_owned()));
            artifacts.push(ArtifactRecord { source: source.clone(), destination: self.destination.join(name),
                primary: primaries.contains(source), reused_existing: None, state: ArtifactState::Pending, publication: None });
        }
        // Save the original plan even if lock acquisition or conflict
        // resolution fails. No destination has been touched at this point.
        // A verified normal GUI attempt is reusable until publication begins.
        // Do not downgrade an existing retained journal before consent.
        let retained = if let Some(intent) = pending {
            let planned = artifacts.iter().map(|a| (a.source.clone(), a.destination.file_name()
                .expect("Validated destination name").to_string_lossy().into_owned())).collect::<Vec<_>>();
            let saved = self.record_pending(intent, primaries, actual, sections, &planned)?;
            if !saved {
                // Filesystems without usable publication IDs retain the
                // original delivery capability, but cannot authorize replay.
                if self.pending_record(&intent.owner).is_some() {
                    return Err("Retained media file identity is no longer verifiable.".into());
                }
                eprintln!("[download workspace] Complete media cannot be retained for automatic replay: file identity unavailable");
            }
            saved
        } else { false };
        if !retained { self.record_artifacts("ready_to_deliver", &artifacts)?; }
        if pending.is_some() {
            // A new destination directory is valid for both fresh and retained
            // GUI media. Batch reservation canonicalizes the parent before
            // publication, so prepare it while the full family is still
            // replayable. A failed mkdir must not downgrade a pending journal.
            if cancel.load(Ordering::Relaxed) { return Err(DELIVERY_CANCELLED.to_owned()); }
            super::super::runtime_paths::verify_output_outside_cache(&self.destination, self.path())?;
            fs::create_dir_all(&self.destination)
                .map_err(|e| format!("Could not create destination folder: {e}"))?;
            super::super::runtime_paths::verify_output_outside_cache(&self.destination, self.path())?;
        }
        // Different processes of this installation must not interleave group
        // selection and publication. External writers are not bound by this
        // lock: keep-both uses no-replace; explicit replacement rechecks IDs
        // and preserves the actual replaced file in its recovery directory.
        let selection = if let Some(decide) = decide {
            resolve_group_destinations(&self.destination, &names, cancel, batch, |conflicts, can_replace| {
                let pairs = conflicts.iter().map(|target| {
                    let artifact = artifacts.iter().find(|a| &a.destination == target)
                        .ok_or("Conflict target absent from actual artifact plan.")?;
                    Ok(DeliveryConflictPair::inspect(&artifact.source, target))
                }).collect::<Result<Vec<_>, String>>()?;
                decide(&pairs, can_replace, retained)
            })
        } else {
            // No human decision or replacement identity is needed. Keep the
            // cooperative lock from selection through journal and publication.
            if batch.is_some() || pending.is_some() {
                return Err("Automatic delivery cannot own an interactive queue decision.".into());
            }
            reserve_keep_both_group(&self.destination, &names, cancel)
                .map(|(lock, targets)| (lock, targets, None))
        };
        let (_delivery_lock, chosen, replacement) = match selection {
            Ok(selection) => selection,
            Err(error) => {
                if error == DELIVERY_CANCELLED && pending.is_none() {
                    if let Err(record_error) = self.record_artifacts("delivery_cancelled", &artifacts) {
                        eprintln!("[download workspace] Could not record cancelled delivery: {record_error}");
                    }
                }
                if error == DELIVERY_CANCELLED && pending.is_some() && !retained {
                    // No trustworthy source identity: do not report an ordinary
                    // pending cancellation that the queue cannot replay. The
                    // ready journal is still protected from cleanup.
                    return Err(format!("Delivery cancelled; completed files are protected but cannot be automatically reused. Workspace retained at {}", self.path().display()));
                }
                return Err(error);
            }
        };
        // Stop before replacing the replayable journal with a publication
        // journal when cancellation is already visible and nothing was moved.
        if retained && cancel.load(Ordering::Acquire) {
            return Err(DELIVERY_CANCELLED.to_owned());
        }
        for (artifact, target) in artifacts.iter_mut().zip(chosen) {
            artifact.destination = target;
        }
        let representative_target = artifacts.iter().find(|artifact| &artifact.source == representative)
            .ok_or("Representative artifact is missing.")?.destination.display().to_string();
        if let Some(expected) = replacement {
            let pairs: Vec<_> = artifacts.iter().map(|a| (a.source.clone(), a.destination.clone())).collect();
            return self.deliver_replacing(&pairs, expected, representative_target, cancel);
        }
        // Keep the replayable journal until the first publication is about
        // to start. The delivering journal itself records the entire plan.
        if !retained { self.record_artifacts("ready_to_deliver", &artifacts)?; }
        let total = artifacts.len();
        for index in 0..total {
            if cancel.load(Ordering::Relaxed) {
                return Err(partial_error(DELIVERY_CANCELLED, index, total));
            }
            artifacts[index].state = ArtifactState::Publishing;
            self.record_artifacts("delivering", &artifacts)
                .map_err(|e| partial_error(&e, index, total))?;
            let source = artifacts[index].source.clone();
            let target = artifacts[index].destination.clone();
            self.validate_source(&source).map_err(|e| partial_error(&e, index, total))?;
            publish_without_overwrite_observed(&source, &target, true, cancel, |candidate| {
                artifacts[index].publication = PublicationEvidence::capture(candidate);
                self.record_artifacts("delivering", &artifacts)
            }).map_err(|e| partial_error(&e, index, total))?;
            artifacts[index].state = ArtifactState::Committed;
            // A commit succeeded even if persisting the next snapshot fails.
            // Leave an ambiguous 'publishing' record for later reconciliation.
            if let Err(e) = self.record_artifacts(if index + 1 == total { "delivered" } else { "delivering" }, &artifacts) {
                if index + 1 == total {
                    // The whole set has actually committed. Preserve the
                    // ambiguous journal/sources rather than report a failure
                    // which could cause the UI to repeat a finished delivery.
                    eprintln!("[download workspace] All artifacts published, final journal update failed: {e}");
                    return Ok(representative_target);
                }
                return Err(partial_error(&format!("Publication succeeded but journal update failed: {e}"), index + 1, total));
            }
        }
        // All publications are committed and journaled. Cleanup failure is
        // now diagnostic only; never turn a delivered set into a repeat job.
        for artifact in &artifacts {
            if let Err(error) = fs::remove_file(&artifact.source) {
                if error.kind() != ErrorKind::NotFound {
                    eprintln!("[download workspace] Could not remove delivered source {}: {error}", artifact.source.display());
                    return Ok(representative_target);
                }
            }
        }
        if let Err(e) = self.remove_empty_record() {
            eprintln!("[download workspace] Committed; record cleanup failed: {e}");
        }
        Ok(representative_target)
    }

    fn record_artifacts(&self, state: &'static str, artifacts: &[ArtifactRecord]) -> Result<(), String> {
        write_yaml_file(&self.verified_record_path()?, &ArtifactJournal {
            managed_lifecycle: true, attempt_id: (!self.is_gallery()).then(|| self.id()),
            operation: self.operation, destination: &self.destination, state, artifacts,
        })
    }
}

/// Identify the complete suffix from actual primary names. In a multi-section
/// request, insert the conflict number before the real section suffix too.
/// Use the most specific observed stem when dotted titles overlap.
pub(super) fn actual_family_suffix<'a>(source: &'a Path, primaries: &[PathBuf], sections: bool) -> Result<&'a str, String> {
    let name = source.file_name().and_then(|value| value.to_str()).ok_or("Invalid artifact name.")?;
    let mut best: Option<(&str, usize)> = None;
    for primary in primaries {
        let stem = primary.file_stem().and_then(|value| value.to_str()).ok_or("Invalid primary stem.")?;
        let base = if sections {
            stem.rsplit_once(" - ").filter(|(base, number)| {
                !base.is_empty() && !number.is_empty() && number.bytes().all(|b| b.is_ascii_digit())
            }).map_or(stem, |(base, _)| base)
        } else { stem };
        if primary.as_path() == source {
            return name.strip_prefix(base).filter(|suffix| !suffix.is_empty())
                .ok_or_else(|| "Primary has no family suffix.".to_owned());
        }
        // A shared section sidecar may use the base, while an individual
        // sidecar may use the full numbered primary stem.
        for candidate in [stem, base] {
            if name.strip_prefix(candidate).is_some_and(|suffix| suffix.starts_with('.'))
                && best.is_none_or(|(_, length)| candidate.len() > length) {
                best = Some((base, candidate.len()));
            }
        }
    }
    let (base, _) = best.ok_or("Could not identify actual artifact family.")?;
    name.strip_prefix(base).filter(|suffix| !suffix.is_empty())
        .ok_or_else(|| "Artifact has no family suffix.".to_owned())
}

/// Inspect originals under the cooperative lock, release for a human decision,
/// and recheck the approved identities before authorizing replacement.
pub(super) fn resolve_group_destinations(
    directory: &Path, names: &[(String, String)], cancel: &AtomicBool,
    batch: Option<&DeliveryBatch>,
    decide: impl FnOnce(&[PathBuf], bool) -> Result<DeliveryConflictDecision, String>,
) -> Result<(CacheLock, Vec<PathBuf>, Option<Vec<Option<ExistingFileStamp>>>), String> {
    let mut lock = lock_media_delivery()?;
    if cancel.load(Ordering::Relaxed) { return Err(DELIVERY_CANCELLED.to_owned()); }
    let mut conflicts = Vec::new();
    let mut originals = Vec::new();
    let mut unique = HashSet::new();
    let mut expected = Vec::new();
    let mut can_replace = cfg!(windows);
    for (stem, suffix) in names {
        let name = format!("{stem}{suffix}");
        validate_destination_name(&name)?;
        if !unique.insert(name.to_lowercase()) { return Err(format!("Artifact destination names collide: {name}")); }
        let path = directory.join(name);
        let stamp = match fs::symlink_metadata(&path) {
            Ok(m) => {
                conflicts.push(path.clone());
                let stamp = if m.is_file() && !cache_metadata_is_link(&m) { existing_file_stamp(&path).ok() } else { None };
                if stamp.is_none() { can_replace = false; }
                stamp
            }
            Err(e) if e.kind() == ErrorKind::NotFound => None,
            Err(e) => return Err(format!("Could not inspect destination {}: {e}", path.display())),
        };
        originals.push(path);
        expected.push(stamp);
    }
    if conflicts.is_empty() {
        // Reservation survives deletion or a partial publication. Do not reuse
        // a name selected earlier by this same operation even if now vacant.
        let targets = if let Some(batch) = batch {
            let mut protected = false;
            for target in &originals { protected |= batch.protects(target)?; }
            let targets = if protected {
                choose_group_destinations_in_batch(directory, names, cancel, Some(batch))?
            } else { originals };
            batch.reserve(&targets)?;
            targets
        } else { originals };
        return Ok((lock, targets, None));
    }
    drop(lock);
    let decision = decide(&conflicts, can_replace)?;
    if decision == DeliveryConflictDecision::Cancel || cancel.load(Ordering::Relaxed) { return Err(DELIVERY_CANCELLED.to_owned()); }
    lock = lock_media_delivery()?;
    // The cooperative delivery lock serializes selection, reservation and
    // publication. Never replace a path already selected in this batch,
    // including a partially published set. Rename the entire family instead.
    let mut protected = false;
    if decision == DeliveryConflictDecision::Replace {
        if let Some(batch) = batch {
            for target in &originals { protected |= batch.protects(target)?; }
        }
    }
    let (targets, replacement) = match decision {
        DeliveryConflictDecision::KeepBoth => (choose_group_destinations_in_batch(directory, names, cancel, batch)?, None),
        DeliveryConflictDecision::Replace if protected => (choose_group_destinations_in_batch(directory, names, cancel, batch)?, None),
        DeliveryConflictDecision::Replace if can_replace => {
            for (target, stamp) in originals.iter().zip(&expected) { verify_expected(target, stamp.as_ref())?; }
            (originals, Some(expected))
        }
        _ => return Err("Replacement is unavailable for these destinations.".to_owned()),
    };
    if let Some(batch) = batch { batch.reserve(&targets)?; }
    Ok((lock, targets, replacement))
}

/// Every actual member receives the same conflict ordinal. Validate the
/// original mapping independently; a duplicate mapping cannot be repaired
/// by renaming it repeatedly. Only actual target paths are checked, never a
/// guessed list of extensions. No replacement is authorized by this policy.
pub(super) fn reserve_keep_both_group(directory: &Path, names: &[(String, String)],
    cancel: &AtomicBool) -> Result<(CacheLock, Vec<PathBuf>), String> {
    let lock = lock_media_delivery()?;
    let targets = choose_group_destinations_in_batch(directory, names, cancel, None)?;
    Ok((lock, targets))
}

fn choose_group_destinations_in_batch(directory: &Path, names: &[(String, String)], cancel: &AtomicBool,
    batch: Option<&DeliveryBatch>,
) -> Result<Vec<PathBuf>, String> {
    for ordinal in 1..=10_000 {
        if cancel.load(Ordering::Relaxed) { return Err(DELIVERY_CANCELLED.to_owned()); }
        let mut unique = HashSet::new();
        let mut targets = Vec::with_capacity(names.len());
        let mut occupied = false;
        for (stem, suffix) in names {
            let name = if ordinal == 1 { format!("{stem}{suffix}") }
                else { format!("{stem} ({ordinal}){suffix}") };
            validate_destination_name(&name)?;
            if !unique.insert(name.to_lowercase()) {
                return Err(format!("Artifact destination names collide: {name}"));
            }
            let target = directory.join(name);
            if let Some(batch) = batch {
                occupied |= batch.protects(&target)?;
            }
            match fs::symlink_metadata(&target) {
                Ok(_) => occupied = true,
                Err(e) if e.kind() == ErrorKind::NotFound => {},
                Err(e) => return Err(format!("Could not inspect destination {}: {e}", target.display())),
            }
            targets.push(target);
        }
        if !occupied { return Ok(targets); }
    }
    Err("Could not find a free name for the complete artifact group.".to_owned())
}

pub(in crate::infrastructure) fn validate_destination_name(name: &str) -> Result<(), String> {
    // Windows treats these names as devices even with an extension. Reject
    // alternate data streams, trailing alias characters and invalid names
    // before a file is opened or any existing destination is considered.
    let base = name.split('.').next().unwrap_or_default().trim_end_matches(' ').to_ascii_uppercase();
    let device = matches!(base.as_str(), "CON" | "PRN" | "AUX" | "NUL" | "CONIN$" | "CONOUT$")
        || ["COM", "LPT"].into_iter().any(|prefix| base.strip_prefix(prefix).is_some_and(|suffix| {
            matches!(suffix, "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "¹" | "²" | "³")
        }));
    if Path::new(name).file_name().and_then(|value| value.to_str()) != Some(name)
        || name.contains(['/', '\\', ':', '<', '>', '"', '|', '?', '*'])
        || name.chars().any(char::is_control) || name.ends_with(['.', ' ']) || device {
        return Err(format!("Invalid artifact destination name: {name}"));
    }
    Ok(())
}

/// Dedicated installation-local OS lock; independent of cache cleanup and
/// update gates. Lock acquisition waits on the OS.
pub(super) fn lock_media_delivery() -> Result<CacheLock, String> {
    let directory = application_root().join("data");
    if !plain_cache_directory(&directory) {
        return Err("Unsafe media delivery state directory.".to_owned());
    }
    let lock = super::super::cache_lock::open("delivery.lock")
        .map_err(|e| format!("Could not open media delivery lock: {e}"))?;
    lock.lock().map_err(|e| format!("Could not acquire media delivery lock: {e}"))?;
    Ok(lock)
}

fn partial_error(error: &str, committed: usize, total: usize) -> String {
    if committed == 0 { error.to_owned() }
    else { format!("{error} Published {committed}/{total} artifacts; committed files were not rolled back.") }
}

// These are *rejection* rules for known downloader scratch markers, not a
// list of expected deliverables. Unknown/unassociated files stay in place.
pub(super) fn is_unfinished_suffix(suffix: &str) -> bool {
    suffix.split('.').any(|part| {
        let part = part.to_ascii_lowercase();
        matches!(part.as_str(), "part" | "ytdl" | "aria2" | "tmp" | "temp" | "orig")
            || part.starts_with("part-frag")
            || part.strip_prefix("frag").is_some_and(|digits| !digits.is_empty() && digits.bytes().all(|b| b.is_ascii_digit()))
            || part.strip_prefix('f').is_some_and(|digits| !digits.is_empty() && digits.bytes().all(|b| b.is_ascii_digit()))
    })
}

#[path = "download_workspace_gallery_files.rs"]
mod gallery_files_delivery;
