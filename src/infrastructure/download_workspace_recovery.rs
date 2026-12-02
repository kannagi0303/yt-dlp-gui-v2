//! Recovery inspection and proof-based journal reconciliation. A journal is
//! not authority to retry, replace, delete, or attach files to a restored queue.
use std::collections::HashSet;
use std::fs;
use std::io::ErrorKind;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};

use super::runtime_paths::{cache_metadata_is_link, managed_cache_cleanup_root, plain_cache_directory};
use super::yaml_store::{read_yaml_file, write_yaml_file};
use super::download_workspace::{flat_record_id, PublicationEvidence, music_chapters::ChapterDirectoryEvidence, replacement::{ReplacementPublicationEvidence, ExistingFileStamp, PublicationFileStamp, publication_directory_stamp, publication_file_stamp, verify_expected}};

#[path = "download_workspace_cleanup.rs"]
pub(crate) mod cleanup;

#[path = "download_workspace_locations.rs"]
pub(super) mod locations;

const LOCATOR_PREFIX: &str = "recover-";
const RECORD: &str = "workspace.yaml";

#[derive(Deserialize, Serialize)]
struct ReplacementLocator {
    workspace: PathBuf,
    recovery_record: PathBuf,
    #[serde(default)]
    parent_stamp: Option<PublicationFileStamp>,
}

#[derive(Deserialize)]
struct Journal {
    #[serde(default)]
    managed_lifecycle: bool,
    #[serde(default)]
    attempt_id: Option<String>,
    operation: String,
    state: String,
    #[serde(default)]
    workspace: Option<PathBuf>,
    #[serde(default)]
    recovery_record: Option<PathBuf>,
    #[serde(default)]
    artifacts: Option<Vec<JournalArtifact>>,
    #[serde(default)]
    source: Option<PathBuf>,
    #[serde(default)]
    destination: Option<PathBuf>,
    #[serde(default)]
    publication: Option<PublicationEvidence>,
    #[serde(default)]
    chapter_files: Vec<PathBuf>,
}

impl Journal {
    fn belongs_to(&self, record: &Path) -> bool {
        flat_record_id(record).is_some_and(|id| self.attempt_id.as_deref() == Some(id))
    }
}

#[derive(Deserialize)]
struct JournalArtifact {
    state: String,
    #[serde(default)]
    source: Option<PathBuf>,
    #[serde(default)]
    destination: Option<PathBuf>,
    #[serde(default)]
    publication: Option<PublicationEvidence>,
    #[serde(default)]
    directory_publication: Option<ChapterDirectoryEvidence>,
    #[serde(default)]
    reused_existing: Option<bool>,
    #[serde(default)]
    staged: Option<PathBuf>,
    #[serde(default)]
    backup: Option<PathBuf>,
    #[serde(default)]
    replacement_publication: Option<ReplacementPublicationEvidence>,
    #[serde(default)]
    expected: Option<ExistingFileStamp>,
    #[serde(default)]
    staged_identity: Option<PublicationFileStamp>,
}

/// Only discovery records for old cache roots or destination-volume staging
/// remain installation-local. All payloads and private journals stay in cache
/// or the destination volume required for atomic publication.
fn locator_directory() -> Result<PathBuf, String> {
    let path = super::component_update::update_state_dir();
    super::app_update_files::ensure_update_directory(&path)?;
    Ok(path)
}

fn locator_read_directories() -> Result<Vec<PathBuf>, String> {
    let mut directories = Vec::new();
    let manifest = super::component_update::update_state_dir();
    super::app_update_files::validate_update_directory(&manifest, true)?;
    match fs::symlink_metadata(&manifest) {
        Ok(_) => directories.push(manifest),
        Err(e) if e.kind() == ErrorKind::NotFound => {},
        Err(e) => return Err(e.to_string()),
    }
    Ok(directories)
}

fn identifier(name: &str, prefix: &str) -> Option<String> {
    let id = name.strip_prefix(prefix)?;
    (id.len() == 32 && id.bytes().all(|b| b.is_ascii_hexdigit())).then(|| id.to_owned())
}

fn workspace_id(path: &Path) -> Option<String> {
    identifier(path.file_name()?.to_str()?, "v2-download-")
}

fn replacement_id(path: &Path) -> Option<String> {
    identifier(path.file_name()?.to_str()?.strip_suffix(".replacement.yaml")?, "replace-")
}

fn read_regular_yaml<T: serde::de::DeserializeOwned>(path: &Path) -> Option<T> {
    let metadata = fs::symlink_metadata(path).ok()?;
    if !metadata.is_file() || cache_metadata_is_link(&metadata) { return None; }
    read_yaml_file(path)
}

/// Called with the delivery lock held, after both initial replacement journals
/// are saved but before staging/publication. Only a pointer is persistent: the
/// destination-volume journal remains authoritative even after cache changes.
pub(super) fn save_replacement_locator(workspace: &Path, recovery: &Path) -> Result<PathBuf, String> {
    let id = replacement_id(recovery).ok_or("Invalid replacement recovery directory name.")?;
    if flat_record_id(workspace) != Some(id.as_str()) || !workspace.is_absolute() || !recovery.is_absolute() {
        return Err("Invalid replacement recovery paths.".to_owned());
    }
    let locator = locator_directory()?.join(format!("{LOCATOR_PREFIX}{id}.yaml"));
    match fs::symlink_metadata(&locator) {
        Err(error) if error.kind() == ErrorKind::NotFound => {},
        _ => return Err("Replacement recovery locator already exists or is inaccessible.".to_owned()),
    }
    write_yaml_file(&locator, &ReplacementLocator { workspace: workspace.to_path_buf(), recovery_record: recovery.to_path_buf(), parent_stamp: recovery.parent().and_then(publication_directory_stamp) })?;
    Ok(locator)
}

fn describe(journal: &Journal) -> String {
    let artifacts = journal.artifacts.as_deref().unwrap_or_default();
    let committed = artifacts.iter().filter(|a| a.state == "committed").count();
    let publishing = artifacts.iter().filter(|a| a.state == "publishing").count();
    let count = artifacts.len();
    // No interpretation of mere target existence as proof of publication.
    let explanation = match journal.state.as_str() {
        "delivered" if publishing == 0 && committed == count
            && (journal.artifacts.is_none() && journal.recovery_record.is_none() || count > 0) => "journal records completed publication; retained data is not a retry request",
        "delivery_cancelled" if committed == 0 && publishing == 0 => "journal records cancelled delivery; do not replay",
        "delivering" | "publishing" | "replacement_delivering" | "delivered" | "delivery_cancelled" => "publication outcome may be incomplete or uncertain; inspect before any retry",
        "awaiting_delivery" => "verified complete GUI media retained before publication; reopen only with its queue owner and matching launch intent",
        "ready_to_deliver" => "delivery preparation recorded; consent and publication must not be inferred (older single-file journals may already have published)",
        "replacement_staging" => "replacement preparation recorded; preserve staging and original files",
        "downloading" | "media_ready" | "post_processing" | "post_processed" | "packing_gallery" | "packed_gallery" => "private processing record; no confirmed publication",
        _ => "unrecognized journal state; preserve and inspect",
    };
    let counts = if journal.artifacts.is_some() { format!(" Recorded artifact commits: {committed}/{count}; publishing: {publishing}.") } else { String::new() };
    format!("{} / {}: {explanation}.{counts}", journal.operation, journal.state)
}

/// Destination-side replacement journal is authoritative. The old cache
/// snapshot may lag or be absent. Never copy back into an unverified cache
/// path and never remove original backups during startup inspection.
fn reconcile_replacement(locator: &ReplacementLocator, journal: &mut Journal, mut raw: serde_yaml::Value) -> Option<String> {
    if journal.state != "replacement_delivering" || !matches!(journal.operation.as_str(), "media_download" | "subtitle_export") { return None; }
    let recovery = &locator.recovery_record;
    let parent = recovery.parent()?;
    if !plain_cache_directory(parent) { return None; }
    let artifacts = journal.artifacts.as_mut()?;
    if !valid_replacement_artifacts(locator, artifacts)
        || artifacts.iter().any(|a| !matches!(a.state.as_str(), "staged" | "publishing" | "committed")) { return None; }
    let indices: Vec<usize> = artifacts.iter().enumerate().filter_map(|(index, a)| {
        if a.state != "publishing" { return None; }
        let proof = a.replacement_publication.as_ref()?;
        proof.confirms(a.staged.as_deref()?, a.destination.as_deref()?, a.backup.as_deref()).then_some(index)
    }).collect();
    if indices.is_empty() { return None; }
    let complete = artifacts.iter().enumerate().all(|(index, a)| a.state == "committed" || indices.contains(&index));
    let raw_artifacts = raw.get_mut("artifacts").and_then(serde_yaml::Value::as_sequence_mut)?;
    if raw_artifacts.len() != artifacts.len() { return None; }
    for &index in &indices { raw_artifacts[index]["state"] = serde_yaml::Value::String("committed".to_owned()); }
    if complete { raw["state"] = serde_yaml::Value::String("delivered".to_owned()); }
    match write_yaml_file(recovery, &raw) {
        Ok(()) => {
            for &index in &indices { artifacts[index].state = "committed".to_owned(); }
            if complete { journal.state = "delivered".to_owned(); }
            Some(format!("Reconciled {} observed replacement/publication(s); {}. Original backups and retained sources unchanged.", indices.len(), if complete { "all publications recorded complete" } else { "group remains incomplete" }))
        }
        Err(error) => Some(format!("Replacement evidence matched, but destination journal repair failed: {error}")),
    }
}

fn inspect_replacement(locator: &ReplacementLocator, seen: &mut HashSet<PathBuf>, notices: &mut Vec<String>) {
    let recovery = &locator.recovery_record;
    if !seen.insert(recovery.clone()) { return; }
    let journal = if valid_replacement_locator(locator)
        && recovery.parent().is_some_and(plain_cache_directory) {
        read_regular_yaml::<serde_yaml::Value>(recovery).and_then(|raw| {
            let journal = serde_yaml::from_value::<Journal>(raw.clone()).ok()?;
            (journal.belongs_to(&locator.workspace) && journal.workspace.as_ref() == Some(&locator.workspace)
                && journal.recovery_record.as_ref() == Some(recovery)).then_some((raw, journal))
        })
    } else { None };
    let description = match journal {
        Some((raw, mut journal)) => {
            let repair = reconcile_replacement(locator, &mut journal, raw);
            let detail = repair.map(|message| format!("\n{message}")).unwrap_or_default();
            format!("{}{detail}", describe(&journal))
        }
        None => "Replacement journal absent, invalid or inaccessible; preserve locator and any remaining files. Completion cannot be inferred.".to_owned(),
    };
    notices.push(format!("{description}\nRecovery directory: {}\nCache workspace: {}", recovery.display(), locator.workspace.display()));
}

/// Gallery output preserves the extractor's directory hierarchy. Validate
/// both parents against their roots before applying the ordinary file proof.
fn confirms_gallery_publication(workspace: &Path, destination: &Path, artifact: &JournalArtifact) -> bool {
    let (Some(source), Some(target), Some(proof)) = (&artifact.source, &artifact.destination, &artifact.publication) else { return false; };
    if artifact.reused_existing != Some(false) || !destination.is_absolute() || !plain_cache_directory(destination) { return false; }
    let (Some(source_parent), Some(target_parent)) = (source.parent(), target.parent()) else { return false; };
    let (Ok(source_parent), Ok(target_parent), Ok(destination)) = (source_parent.canonicalize(), target_parent.canonicalize(), destination.canonicalize()) else { return false; };
    let gallery = workspace.join("gallery");
    if !plain_cache_directory(&gallery) || destination.starts_with(workspace) || target_parent.starts_with(workspace) { return false; }
    let Ok(relative) = source_parent.strip_prefix(&gallery) else { return false; };
    if destination.join(relative) != target_parent { return false; }
    let mut source_dir = gallery;
    let mut target_dir = destination;
    for part in relative.components() {
        let std::path::Component::Normal(name) = part else { return false; };
        source_dir.push(name);
        target_dir.push(name);
        if !plain_cache_directory(&source_dir) || !plain_cache_directory(&target_dir) { return false; }
    }
    proof.confirms_in_directory(&source_parent, source, target)
}

/// Repair only the journal, never a destination or a retained source. The
/// Windows file identity was captured immediately before the no-replace
/// rename. A missing candidate and matching full ID and metadata provide
/// evidence of publication, not merely that a similarly named file exists.
/// Preserve unknown YAML fields; older journals lacking proof remain intact.
fn reconcile_publication(workspace: &Path, record: &Path, journal: &mut Journal, mut raw: serde_yaml::Value) -> Option<String> {
    if journal.recovery_record.is_some() || journal.workspace.is_some() { return None; }
    let id = flat_record_id(record);
    let cached_lyrics = journal.operation == "lyrics_cache";
    let confirmed = |source: Option<&PathBuf>, destination: Option<&PathBuf>, proof: Option<&PublicationEvidence>| {
        match (source, destination, proof) {
            (Some(source), Some(destination), Some(proof)) if id.is_none() || cleanup::flat_source(record, source) => {
                if cached_lyrics { proof.confirms_cached_lyrics(workspace, source, destination) }
                else { proof.confirms(workspace, source, destination) }
            }
            _ => false,
        }
    };
    if matches!(journal.operation.as_str(), "subtitle_export" | "lyrics_cache")
        && journal.state == "publishing" && journal.artifacts.is_none() {
        if !confirmed(journal.source.as_ref(), journal.destination.as_ref(), journal.publication.as_ref()) { return None; }
        raw["state"] = serde_yaml::Value::String("delivered".to_owned());
        match write_yaml_file(record, &raw) {
            Ok(()) => { journal.state = "delivered".to_owned(); return Some(format!("Reconciled confirmed file publication: {}. Retained source and destination unchanged.", journal.destination.as_ref()?.display())); }
            Err(error) => return Some(format!("Confirmed file identity, but journal repair failed: {error}")),
        }
    }
    if !matches!(journal.operation.as_str(), "media_download" | "gallery_zip" | "gallery_files" | "music_chapters") || journal.state != "delivering" { return None; }
    let operation = journal.operation.as_str();
    let destination = journal.destination.as_deref();
    let chapters = &journal.chapter_files;
    let artifacts = journal.artifacts.as_mut()?;
    if artifacts.is_empty() || artifacts.iter().any(|a| !matches!(a.state.as_str(), "pending" | "publishing" | "committed")) { return None; }
    let indices: Vec<usize> = artifacts.iter().enumerate().filter_map(|(index, a)| {
        if a.state != "publishing" { return None; }
        let matched = match operation {
            "gallery_files" => destination.is_some_and(|destination| confirms_gallery_publication(workspace, destination, a)),
            "music_chapters" if a.directory_publication.is_some() => {
                match (&a.source, &a.destination, &a.directory_publication) {
                    (Some(source), Some(target), Some(proof)) => id.is_some_and(|id| proof.confirms(workspace, id, source, target, chapters)),
                    _ => false,
                }
            }
            _ => confirmed(a.source.as_ref(), a.destination.as_ref(), a.publication.as_ref()),
        };
        matched.then_some(index)
    }).collect();
    if indices.is_empty() { return None; }
    let complete = artifacts.iter().enumerate().all(|(index, a)| a.state == "committed" || indices.contains(&index));
    let Some(raw_artifacts) = raw.get_mut("artifacts").and_then(serde_yaml::Value::as_sequence_mut) else { return None; };
    if raw_artifacts.len() != artifacts.len() { return None; }
    for &index in &indices { raw_artifacts[index]["state"] = serde_yaml::Value::String("committed".to_owned()); }
    if complete { raw["state"] = serde_yaml::Value::String("delivered".to_owned()); }
    match write_yaml_file(record, &raw) {
        Ok(()) => {
            for &index in &indices { artifacts[index].state = "committed".to_owned(); }
            if complete { journal.state = "delivered".to_owned(); }
            let targets = indices.iter().filter_map(|&i| artifacts[i].destination.as_ref()).map(|p| p.display().to_string()).collect::<Vec<_>>().join("\n");
            Some(format!("Reconciled {} confirmed file publication(s); {}; no replay or file removal.\n{targets}", indices.len(), if complete { "all publications recorded complete" } else { "group remains incomplete" }))
        }
        Err(error) => Some(format!("Confirmed file identity, but journal repair failed: {error}")),
    }
}

/// Startup only, before GUI workers start. The instance gate excludes other
/// registered v2 processes; it does not prove an orphan external tool is dead.
/// No recursive scans or mutations of media files are performed; proven
/// no-replace and replacement publications may update only their private journal.
pub(crate) fn inspect_retained_download_workspaces(root: &Path) -> Vec<String> {
    let Ok(_access) = super::app_instance_registry::try_cache_cleanup_access() else { return Vec::new(); };
    let mut notices = Vec::new();
    let mut seen = HashSet::new();
    let directories = match locator_read_directories() {
        Ok(directories) => directories,
        Err(e) => { notices.push(e); Vec::new() }
    };
    for data in directories {
        match fs::read_dir(&data) {
            Ok(entries) => for entry in entries {
                let entry = match entry { Ok(entry) => entry, Err(e) => { notices.push(format!("Could not inspect recovery locators: {e}")); continue; } };
                let name = entry.file_name();
                let Some(id) = name.to_str().and_then(|n| n.strip_suffix(".yaml")).and_then(|n| identifier(n, LOCATOR_PREFIX)) else { continue; };
                match read_regular_yaml::<ReplacementLocator>(&entry.path()) {
                    Some(locator) if replacement_id(&locator.recovery_record).as_deref() == Some(id.as_str()) => inspect_replacement(&locator, &mut seen, &mut notices),
                    _ => notices.push(format!("Unreadable or invalid replacement locator: {}", entry.path().display())),
                }
            },
            Err(e) => notices.push(format!("Could not inspect recovery locators: {e}")),
        }
    }
    let mut roots = locations::inspect_locations(&mut notices, false);
    let active = match managed_cache_cleanup_root(root) {
        Ok(Some(canonical)) => { roots.push(canonical.clone()); Some(canonical) }
        Ok(None) => None,
        Err(e) => { notices.push(format!("Could not verify download workspace root: {e}")); None }
    };
    roots.sort();
    roots.dedup();
    for candidate in roots {
        let found = inspect_workspace_root(&candidate, &mut notices);
        if found && active.as_ref() == Some(&candidate) {
            if let Err(e) = locations::remember_root(root) {
                notices.push(format!("Could not remember active download workspace root: {e}"));
            }
        }
    }
    notices
}

fn inspect_workspace_root(root: &Path, notices: &mut Vec<String>) -> bool {
    let mut found = false;
    let entries = match fs::read_dir(&root) {
        Ok(entries) => entries,
        Err(e) => { notices.push(format!("Could not inspect download workspaces {}: {e}", root.display())); return false; }
    };
    for entry in entries {
        let entry = match entry { Ok(entry) => entry, Err(e) => { notices.push(format!("Could not inspect workspace entry: {e}")); continue; } };
        let path = entry.path();
        let (workspace, record) = if flat_record_id(&path).is_some() {
            (root, path.clone())
        } else if workspace_id(&path).is_some() && plain_cache_directory(&path) {
            (path.as_path(), path.join(RECORD))
        } else { continue; };
        let Some((raw, mut journal)) = read_regular_yaml::<serde_yaml::Value>(&record).and_then(|raw| {
            let journal = serde_yaml::from_value::<Journal>(raw.clone()).ok()?;
            let gallery = matches!(journal.operation.as_str(), "gallery_files" | "gallery_zip");
            ((journal.belongs_to(&record) && !gallery) || (flat_record_id(&record).is_none() && gallery))
                .then_some((raw, journal))
        }) else { continue; };
        found = true;
        let repair = reconcile_publication(workspace, &record, &mut journal, raw);
        let detail = repair.map(|message| format!("\n{message}")).unwrap_or_default();
        notices.push(format!("{}{detail}\nCache workspace: {}", describe(&journal), record.display()));
    }
    found
}

/// Only verified, terminal replacement transactions can reclaim staged files.
pub(super) fn maintain_replacement_locations(notices: &mut Vec<String>, verify_root: impl Fn(&Path) -> Result<(), String>) {
    let Ok(directories) = locator_read_directories() else { return; };
    for directory in directories {
        let Ok(entries) = fs::read_dir(directory) else { continue; };
        for entry in entries.flatten() {
            let name = entry.file_name();
            let Some(id) = name.to_str().and_then(|n| n.strip_suffix(".yaml")).and_then(|n| identifier(n, LOCATOR_PREFIX)) else { continue; };
            let path = entry.path();
            let Some(locator) = read_regular_yaml::<ReplacementLocator>(&path).filter(|locator| {
                valid_replacement_locator(locator) && replacement_id(&locator.recovery_record).as_deref() == Some(id.as_str())
            }) else { continue; };
            match reclaim_replacement(&locator, &verify_root) {
                Ok(true) => if let Err(e) = fs::remove_file(&path) { notices.push(format!("Could not retire replacement locator {}: {e}", path.display())); },
                Ok(false) => {}
                Err(e) => notices.push(format!("Could not reclaim replacement {}: {e}", locator.recovery_record.display())),
            }
        }
    }
}

fn valid_replacement_locator(locator: &ReplacementLocator) -> bool {
    locator.workspace.is_absolute() && locator.recovery_record.is_absolute()
        && flat_record_id(&locator.workspace).is_some_and(|id| replacement_id(&locator.recovery_record).as_deref() == Some(id))
}

fn valid_replacement_artifacts(locator: &ReplacementLocator, artifacts: &[JournalArtifact]) -> bool {
    let Some(id) = flat_record_id(&locator.workspace) else { return false; };
    let Some(parent) = locator.recovery_record.parent() else { return false; };
    let mut targets = HashSet::new();
    let mut sources = HashSet::new();
    !artifacts.is_empty() && artifacts.iter().enumerate().all(|(index, artifact)| {
        let (Some(source), Some(target), Some(staged)) = (&artifact.source, &artifact.destination, &artifact.staged) else { return false; };
        cleanup::flat_source(&locator.workspace, source)
            && target.parent() == Some(parent) && target.file_name().is_some()
            && !target.file_name().and_then(|n| n.to_str()).is_some_and(|name| name.to_ascii_lowercase().starts_with(&format!("replace-{id}.")))
            && staged == &parent.join(format!("replace-{id}.new-{index}"))
            && artifact.backup.as_ref().is_none_or(|backup| backup == &parent.join(format!("replace-{id}.original-{index}")))
            && targets.insert(target.to_string_lossy().to_lowercase())
            && sources.insert(source.to_string_lossy().to_lowercase())
    })
}

fn reclaim_replacement(locator: &ReplacementLocator, verify_root: &impl Fn(&Path) -> Result<(), String>) -> Result<bool, String> {
    let recovery = &locator.recovery_record;
    let Some(parent) = recovery.parent().filter(|p| plain_cache_directory(p)) else { return Ok(false); };
    let parent_verified = locator.parent_stamp.as_ref().is_some_and(|stamp|
        publication_directory_stamp(parent).is_some_and(|actual| stamp.same_object(&actual)));
    if !parent_verified { return Ok(false); }
    let missing = |path: &Path| fs::symlink_metadata(path).is_err_and(|e| e.kind() == ErrorKind::NotFound);
    let workspace = &locator.workspace;
    if missing(recovery) { return Ok(missing(workspace)); }
    let Some(raw) = read_regular_yaml::<serde_yaml::Value>(recovery) else { return Ok(false); };
    let Ok(mut journal) = serde_yaml::from_value::<Journal>(raw.clone()) else { return Ok(false); };
    if !journal.belongs_to(workspace) || journal.workspace.as_ref() != Some(workspace) || journal.recovery_record.as_ref() != Some(recovery)
        || !matches!(journal.operation.as_str(), "media_download" | "subtitle_export") { return Ok(false); }
    let _ = reconcile_replacement(locator, &mut journal, raw);
    let cancelled = journal.state == "delivery_cancelled";
    if !cancelled && journal.state != "delivered" { return Ok(false); }
    let Some(artifacts) = journal.artifacts.as_ref().filter(|items| valid_replacement_artifacts(locator, items)) else { return Ok(false); };
    let mut disposable = Vec::new();
    for artifact in artifacts {
        let (Some(target), Some(staged)) = (&artifact.destination, &artifact.staged) else { return Ok(false); };
        if cancelled {
            if !matches!(artifact.state.as_str(), "pending" | "staged") || artifact.replacement_publication.is_some()
                || artifact.backup.as_deref().is_some_and(|backup| !missing(backup))
                || verify_expected(target, artifact.expected.as_ref()).is_err() { return Ok(false); }
            if !missing(staged) {
                if !artifact.staged_identity.as_ref().is_some_and(|expected| publication_file_stamp(staged).as_ref() == Some(expected)) { return Ok(false); }
                disposable.push(staged);
            }
        } else {
            if artifact.state != "committed" || !artifact.replacement_publication.as_ref().is_some_and(|proof|
                proof.confirms_committed(staged, target, artifact.backup.as_deref())) { return Ok(false); }
            if let Some(backup) = artifact.backup.as_ref().filter(|path| !missing(path)) { disposable.push(backup); }
        }
    }
    if !missing(workspace) {
        let Some(root) = workspace.parent() else { return Ok(false); };
        let Ok(Some(root)) = managed_cache_cleanup_root(root) else { return Ok(false); };
        verify_root(&root)?;
        let Some(local) = read_regular_yaml::<Journal>(workspace) else { return Ok(false); };
        if !local.belongs_to(workspace) || local.workspace.as_ref() != Some(workspace) || local.recovery_record.as_ref() != Some(recovery)
            || local.operation != journal.operation || !local.artifacts.as_ref().is_some_and(|a| a.len() == artifacts.len()
                && a.iter().zip(artifacts).all(|(x,y)| x.source == y.source && x.destination == y.destination && x.staged == y.staged && x.backup == y.backup)) { return Ok(false); }
        let canonical = workspace.canonicalize().map_err(|e| e.to_string())?;
        if parent.canonicalize().map_err(|e| e.to_string())?.starts_with(&root) { return Ok(false); }
        locations::verify_staging_outside_cleanup(&[canonical])?;
        let members = cleanup::flat_members(workspace).map_err(|e| e.to_string())?;
        if members.iter().any(|(path, _)| !artifacts.iter().any(|item| item.source.as_ref() == Some(path))) { return Ok(false); }
        cleanup::remove_flat_members(workspace, members).map_err(|e| e.to_string())?;
    }
    for path in disposable { fs::remove_file(path).map_err(|e| e.to_string())?; }
    fs::remove_file(recovery).map_err(|e| e.to_string())?;
    Ok(true)
}

/// Caller holds the exclusive installation cleanup gate or the matching
/// flat attempt lease plus shared installation access. This is read-only;
/// cross-volume recovery mutation still requires the exclusive gate.
pub(crate) fn verify_replacement_recovery_outside_cleanup(targets: &[PathBuf]) -> Result<(), String> {
    let mut existing = Vec::new();
    for target in targets {
        match target.canonicalize() {
            Ok(path) => existing.push(path),
            Err(e) if e.kind() == ErrorKind::NotFound => {}
            Err(e) => return Err(format!("Cannot verify cleanup target {}: {e}", target.display())),
        }
    }
    if existing.is_empty() { return Ok(()); }
    locations::verify_staging_outside_cleanup(&existing)?;
    for data in locator_read_directories()? {
        for entry in fs::read_dir(&data).map_err(|e| e.to_string())? {
            let entry = entry.map_err(|e| e.to_string())?;
            let name = entry.file_name();
            let Some(id) = name.to_str().and_then(|n| n.strip_suffix(".yaml")).and_then(|n| identifier(n, LOCATOR_PREFIX)) else { continue; };
            let Some(locator) = read_regular_yaml::<ReplacementLocator>(&entry.path()).filter(|locator| {
                valid_replacement_locator(locator) && replacement_id(&locator.recovery_record).as_deref() == Some(id.as_str())
            }) else { continue; };
            if let Ok(workspace) = locator.workspace.canonicalize() {
                if existing.iter().any(|target| target == &workspace || cleanup::flat_source(&workspace, target)) {
                    return Err(format!("Cache cleanup would overlap retained replacement workspace: {}", workspace.display()));
                }
            }
            let Some(parent) = locator.recovery_record.parent() else { continue; };
            let parent = match parent.canonicalize() {
                Ok(path) => path,
                Err(e) if e.kind() == ErrorKind::NotFound => continue,
                Err(e) => return Err(format!("Cannot verify replacement destination {}: {e}", parent.display())),
            };
            let prefix = format!("replace-{id}.");
            if existing.iter().any(|target| parent.starts_with(target) || (target.parent() == Some(&parent)
                && target.file_name().and_then(|name| name.to_str()).is_some_and(|name| name.starts_with(&prefix)))) {
                return Err(format!("Cache cleanup would overlap retained replacement data: {}", locator.recovery_record.display()));
            }
        }
    }
    Ok(())
}
