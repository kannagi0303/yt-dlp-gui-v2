//! Complete, unpublished GUI media. The journal is authoritative; a queue
//! pointer never authorizes reuse or deletion on its own.
use std::{collections::{HashMap, HashSet}, ffi::OsString, fs, io::ErrorKind, path::{Path, PathBuf}, sync::Arc};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use crate::domain::{PersistentItemId, QueueItem};
use super::{DownloadWorkspace, DownloadTaskLease, flat_record_id};
use super::replacement::{PublicationFileStamp, publication_file_stamp};
use super::super::{DownloadRequest, ToolPaths, TranscodeIntentSettings, runtime_paths, yaml_store};

const STATE: &str = "awaiting_delivery";

pub(crate) struct PendingDeliveryIntent {
    pub(crate) owner: PersistentItemId,
    spec: Value,
}

/// Keep exact launch choices. Chapter-index ranges can be transformed into
/// time ranges by queue persistence; such a changed representation requires
/// normal resolved-request validation rather than assuming equivalence.
/// Delivery-only and transport choices do not change the complete family.
pub(crate) fn pending_queue_selection(item: &QueueItem) -> Option<Value> {
    if !item.metadata_loaded() { return None; }
    let mut selection = item.selection.clone();
    selection.file_name.clear();
    selection.output_dir.clear();
    selection.use_cookies = false;
    selection.use_aria2 = false;
    serde_json::to_value(selection).ok()
}

fn external_options_fingerprint(tools: &ToolPaths) -> String {
    let config = tools.managed_download_config.as_ref();
    let external_options = json!({
        "args": config.map(|c| &c.args), "explicit": config.map(|c| c.explicit),
        "extractor": tools.youtube_extractor_args, "po_token": tools.youtube_subs_po_token,
        "impersonate": tools.impersonate,
    });
    super::super::sha256::sha256_hex_bytes(external_options.to_string().as_bytes())
}

/// No extractor metadata or executable is required to check the original
/// queue choices. Keep every global content/naming option from the resolved
/// launch intent; an unknown or changed option must use normal analysis.
fn queue_replay_spec(url: &str, playlist_index: Option<usize>, selection: &Value,
    tools: &ToolPaths, conversion: Option<&TranscodeIntentSettings>) -> Value {
    json!({
        "url": url, "playlist_index": playlist_index, "selection": selection,
        "global_sections": tools.download_sections, "live_from_start": tools.live_from_start,
        "chapter_compatibility": tools.chapter_compatibility_mode,
        "file_time": tools.file_time_mode,
        "template": tools.managed_download_config.as_ref().and_then(|c| c.output_template()),
        "external_options": external_options_fingerprint(tools),
        "conversion": conversion.map(|value| format!("{value:?}")),
    })
}

impl PendingDeliveryIntent {
    pub(crate) fn new(owner: PersistentItemId, request: &DownloadRequest, tools: &ToolPaths,
        conversion: Option<&TranscodeIntentSettings>, selection: Option<&Value>) -> Self {
        // Compare launch intent, not predicted or downloaded extensions. Never
        // persist transient subtitle URLs or raw custom arguments/credentials.
        let config = tools.managed_download_config.as_ref();
        let mut spec = json!({
            "url": request.url, "playlist_index": request.playlist_index,
            "format": request.format_selector, "video": request.video_selector,
            "audio": request.audio_selector, "muxed": request.is_muxed_video,
            "video_ext": request.video_ext, "audio_ext": request.audio_ext,
            "merge": request.merge_output_container, "extension": request.output_extension_override,
            "subtitle_lang": request.subtitle_lang, "subtitle_ext": request.subtitle_ext,
            "subtitle_source_ext": request.subtitle_source_ext, "auto_subs": request.write_auto_subs,
            "translated": request.subtitle_is_auto_translated, "write_subs": request.write_subtitles,
            "embed_subs": request.embed_subtitles, "write_chapters": request.write_chapters,
            "embed_chapters": request.embed_chapters, "write_thumbnail": request.write_thumbnail,
            "embed_thumbnail": request.embed_thumbnail, "sections": request.download_section_args,
            "global_sections": tools.download_sections, "live_from_start": tools.live_from_start,
            "chapter_compatibility": tools.chapter_compatibility_mode,
            "file_time": tools.file_time_mode, "upload_date": request.upload_date,
            "template": config.and_then(|c| c.output_template()),
            "external_options": external_options_fingerprint(tools),
            // The config serde projection intentionally skips several runtime
            // conversion settings; compare the full resolved launch snapshot.
            "conversion": conversion.map(|value| format!("{value:?}")),
        });
        if let Some(selection) = selection {
            spec["queue_replay"] = queue_replay_spec(&request.url, request.playlist_index,
                selection, tools, conversion);
        }
        Self { owner, spec }
    }
}

#[derive(Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
struct PendingFile {
    source: PathBuf,
    name: String,
    stamp: PublicationFileStamp,
}

#[derive(Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub(crate) struct PendingDelivery {
    managed_lifecycle: bool,
    attempt_id: String,
    operation: String,
    state: String,
    destination: PathBuf,
    owner: PersistentItemId,
    spec: Value,
    pub(crate) primary_paths: Vec<PathBuf>,
    files: Vec<PendingFile>,
    sections: bool,
}

impl PendingDelivery {
    pub(crate) fn actual(&self) -> Vec<PathBuf> {
        let mut files: Vec<_> = self.files.iter().map(|file| file.source.clone()).collect();
        files.sort(); files
    }

    pub(crate) fn matches(&self, intent: &PendingDeliveryIntent) -> bool {
        // Full analysis compares the exact resolved launch request, as before.
        // The extra queue projection only admits offline replay; old journals
        // and equivalent resolved selections still use this existing rule.
        let mut saved = self.spec.clone();
        let mut resolved = intent.spec.clone();
        if let Some(object) = saved.as_object_mut() { object.remove("queue_replay"); }
        if let Some(object) = resolved.as_object_mut() { object.remove("queue_replay"); }
        saved == resolved
    }

    pub(crate) fn matches_queue_replay(&self, intent: &PendingDeliveryIntent) -> bool {
        self.spec.get("queue_replay").is_some_and(|saved| {
            !saved.is_null() && intent.spec.get("queue_replay") == Some(saved)
        })
    }

    pub(crate) fn original_intent(&self) -> PendingDeliveryIntent {
        PendingDeliveryIntent { owner: self.owner.clone(), spec: self.spec.clone() }
    }
    pub(crate) fn sections(&self) -> bool { self.sections }

    pub(crate) fn name(&self, source: &Path, tools: &ToolPaths, request: &DownloadRequest) -> Result<OsString, String> {
        let file = self.files.iter().find(|file| file.source == source).ok_or("Missing retained artifact name.")?;
        let suffix = super::artifacts::actual_family_suffix(source, &self.primary_paths, self.sections)?;
        tools.retained_media_artifact_name(request, &file.name, suffix)
    }
}

fn read_pending(record: &Path) -> Result<Option<PendingDelivery>, String> {
    match fs::symlink_metadata(record) {
        Err(e) if e.kind() == ErrorKind::NotFound => return Ok(None),
        Ok(m) if m.is_file() && !runtime_paths::cache_metadata_is_link(&m) => {},
        _ => return Err("Unsafe or inaccessible pending delivery journal.".into()),
    }
    // Only the exact dedicated state can be reopened. In particular never
    // replay a ready/publishing/replacement/partially committed journal.
    let raw = yaml_store::read_yaml_file::<serde_yaml::Value>(record).ok_or("Unreadable pending delivery journal.")?;
    let state = raw.get("state").and_then(|v| v.as_str()).ok_or("Missing delivery journal state.")?;
    if state != STATE {
        // A recognizable successor journal is stale for pending replay, not
        // permission to touch any of its files. Unknown state/identity is an error.
        if raw.get("attempt_id").and_then(|v| v.as_str()) != flat_record_id(record)
            || raw.get("operation").and_then(|v| v.as_str()) != Some("media_download")
            || !matches!(state, "downloading" | "discarded" | "media_ready" | "post_processing"
                | "post_processed" | "ready_to_deliver" | "delivering" | "publishing"
                | "delivered" | "delivery_cancelled" | "replacement_staging" | "replacement_delivering") {
            return Err("Unrecognized retained delivery journal identity or state.".into());
        }
        return Ok(None);
    }
    let pending: PendingDelivery = serde_yaml::from_value(raw).map_err(|e| format!("Invalid pending delivery journal: {e}"))?;
    if !pending.managed_lifecycle || pending.operation != "media_download"
        || flat_record_id(record) != Some(pending.attempt_id.as_str()) || pending.state != STATE
        || !pending.destination.is_absolute() || pending.files.is_empty() || pending.primary_paths.is_empty() {
        return Err("Invalid pending delivery identity.".into());
    }
    Ok(Some(pending))
}

/// Read-only pointer check. A stale queue snapshot can still point at a
/// discarded or delivered attempt while a newer awaiting journal exists.
/// Unknown roots, unreadable journals and owner mismatches are not absence.
pub(crate) fn pending_record_is_current(record: &Path, owner: &PersistentItemId) -> Result<bool, String> {
    flat_record_id(record).ok_or("Invalid retained attempt ID.")?;
    let root = record.parent().filter(|p| p.is_absolute()).ok_or("Invalid retained cache root.")?;
    if runtime_paths::managed_cache_cleanup_root(root).map_err(|e| e.to_string())?.is_none() {
        return Ok(false);
    }
    match read_pending(record)? {
        Some(pending) if &pending.owner == owner => Ok(true),
        Some(_) => Err("Retained download belongs to a different queue item.".into()),
        None => Ok(false),
    }
}

/// Admission hint only: the worker must reopen under the task lease and
/// recheck the same replay spec before it can publish. No discovery/cleanup
/// is performed on the GUI thread.
pub(crate) fn can_replay_pending(record: &Path, item: &QueueItem, tools: &ToolPaths,
    conversion: Option<&TranscodeIntentSettings>, selection: &Value) -> bool {
    if !matches!(pending_record_is_current(record, &item.persistent_id), Ok(true)) { return false; }
    let mut tools = tools.clone();
    if tools.snapshot_managed_download_config().is_err() { return false; }
    let expected = queue_replay_spec(&item.source_url, item.playlist_index, selection, &tools, conversion);
    read_pending(record).ok().flatten().is_some_and(|pending| {
        pending.owner == item.persistent_id && pending.spec.get("queue_replay") == Some(&expected)
    })
}

/// Prefer a valid explicit pointer (including one in a previous cache root).
/// Only a missing/stale pointer permits discovery in the current root.
pub(crate) fn resolve_pending_record(root: &Path, owner: &PersistentItemId,
    record: Option<&Path>) -> Result<Option<PathBuf>, String> {
    if let Some(record) = record {
        if pending_record_is_current(record, owner)? {
            return Ok(Some(record.to_path_buf()));
        }
    }
    find_pending(root, owner)
}

/// Read one inventory for queue owners missing their durable pointer. This
/// is discovery only: task leases and the exact file stamps are checked on
/// reopen, not inferred from a journal found during startup.
pub(crate) fn find_pending_for_owners(root: &Path, owners: &HashSet<PersistentItemId>)
    -> Result<HashMap<PersistentItemId, Vec<PathBuf>>, String> {
    let mut found = HashMap::<PersistentItemId, Vec<PathBuf>>::new();
    if owners.is_empty() || runtime_paths::managed_cache_cleanup_root(root).map_err(|e| e.to_string())?.is_none() {
        return Ok(found);
    }
    for entry in fs::read_dir(root).map_err(|e| e.to_string())? {
        let path = entry.map_err(|e| e.to_string())?.path();
        if flat_record_id(&path).is_none() { continue; }
        if let Some(pending) = read_pending(&path).ok().flatten() {
            if owners.contains(&pending.owner) {
                found.entry(pending.owner).or_default().push(path);
            }
        }
    }
    Ok(found)
}

/// Crash between a journal commit and queue snapshot commit: recover only an
/// unambiguous owner in the current verified cache root, never by title.
pub(crate) fn find_pending(root: &Path, owner: &PersistentItemId) -> Result<Option<PathBuf>, String> {
    let mut found = find_pending_for_owners(root, &HashSet::from([owner.clone()]))?;
    let Some(mut paths) = found.remove(owner) else { return Ok(None); };
    if paths.len() != 1 { return Err("Multiple retained deliveries for one queue item; no automatic reuse.".into()); }
    Ok(paths.pop())
}

impl DownloadWorkspace {
    /// Called after all conversions, before any destination publication.
    pub(super) fn record_pending(&self, intent: &PendingDeliveryIntent, primaries: &[PathBuf],
        actual: &[PathBuf], sections: bool, names: &[(PathBuf, String)]) -> Result<bool, String> {
        if self.is_gallery() || self.operation != "media_download"
            || self.task_lease.as_ref().is_none_or(|lease| Arc::strong_count(lease) != 1) {
            return Err("Complete media ownership is not confirmed.".into());
        }
        let observed = self.discover_media_artifacts(primaries, sections)?;
        if observed != actual || names.len() != actual.len() { return Err("Retained media inventory changed.".into()); }
        let mut files = Vec::with_capacity(names.len());
        for (source, name) in names {
            self.validate_source(source)?;
            super::artifacts::validate_destination_name(name)?;
            let Some(stamp) = publication_file_stamp(source).filter(|stamp| stamp.has_publication_identity()) else {
                return Ok(false);
            };
            files.push(PendingFile { source: source.clone(), name: name.clone(), stamp });
        }
        yaml_store::write_yaml_file(&self.verified_record_path()?, &PendingDelivery {
            managed_lifecycle: true, attempt_id: self.id.clone(), operation: self.operation.to_owned(), state: STATE.to_owned(),
            destination: self.destination.clone(), owner: intent.owner.clone(), spec: intent.spec.clone(),
            primary_paths: primaries.to_vec(), files, sections,
        })?;
        Ok(true)
    }

    pub(crate) fn pending_record(&self, owner: &PersistentItemId) -> Option<PathBuf> {
        let path = self.record_path();
        read_pending(&path).ok().flatten().filter(|p| &p.owner == owner).map(|_| path)
    }

    pub(crate) fn reopen_pending(record: &Path, owner: &PersistentItemId,
        destination: Option<&Path>) -> Result<Option<(Self, PendingDelivery)>, String> {
        let id = flat_record_id(record).ok_or("Invalid retained attempt ID.")?.to_owned();
        let root = record.parent().filter(|p| p.is_absolute()).ok_or("Invalid retained cache root.")?;
        let cache_access = super::super::app_instance_registry::try_child_cache_access().map_err(|e| e.to_string())?;
        if runtime_paths::managed_cache_cleanup_root(root).map_err(|e| e.to_string())?.is_none() { return Ok(None); }
        let lease = DownloadTaskLease::try_acquire(&id).map_err(|e| format!("Retained download is still in use: {e}"))?;
        let Some(pending) = read_pending(record)? else { return Ok(None); };
        if &pending.owner != owner { return Err("Retained download belongs to a different queue item.".into()); }
        super::super::download_workspace_recovery::verify_replacement_recovery_outside_cleanup(&[record.to_path_buf()])?;
        let target = destination.unwrap_or(&pending.destination);
        let target = std::path::absolute(runtime_paths::resolve_application_path(target)?).map_err(|e| e.to_string())?;
        if destination.is_some() { runtime_paths::verify_output_outside_cache(&target, root)?; }
        let workspace = Self { cache_access: Some(cache_access), task_lease: Some(Arc::new(lease)), id,
            path: root.to_path_buf(), destination: target, operation: "media_download" };
        let actual = workspace.discover_media_artifacts(&pending.primary_paths, pending.sections)?;
        if actual != pending.actual() || pending.files.iter().any(|file| {
            super::artifacts::validate_destination_name(&file.name).is_err()
                || !file.stamp.has_publication_identity() || publication_file_stamp(&file.source).as_ref() != Some(&file.stamp)
        }) { return Err("Retained download files changed; automatic reuse or deletion is unsafe.".into()); }
        Ok(Some((workspace, pending)))
    }

    /// The caller owns the reopened lease and has validated every member.
    /// Mark disposable before dropping it; the existing reaper handles I/O
    /// failure without ever mixing this attempt into a new download.
    pub(crate) fn discard_pending(&self) -> Result<(), String> {
        self.record("discarded", None, &self.destination)
    }
}

pub(crate) fn retire_pending(record: &Path, owner: &PersistentItemId) -> Result<(), String> {
    if let Some((workspace, _)) = DownloadWorkspace::reopen_pending(record, owner, None)? {
        workspace.discard_pending()?;
    }
    Ok(())
}
