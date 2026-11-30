//! Recovery inspection and proof-based journal reconciliation. A journal is
//! not authority to retry, replace, delete, or attach files to a restored queue.
use std::collections::HashSet;
use std::fs;
use std::io::ErrorKind;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};

use super::runtime_paths::{application_root, cache_metadata_is_link, managed_cache_cleanup_root, plain_cache_directory};
use super::yaml_store::{read_yaml_file, write_yaml_file};
use super::download_workspace::{PublicationEvidence, music_chapters::ChapterDirectoryEvidence, replacement::ReplacementPublicationEvidence};

#[path = "download_workspace_cleanup.rs"]
pub(crate) mod cleanup;

const LOCATOR_PREFIX: &str = ".v2-replacement-recovery-";
const RECORD: &str = "workspace.yaml";

#[derive(Deserialize, Serialize)]
struct ReplacementLocator {
    workspace: PathBuf,
    recovery_directory: PathBuf,
}

#[derive(Deserialize)]
struct Journal {
    operation: String,
    state: String,
    #[serde(default)]
    workspace: Option<PathBuf>,
    #[serde(default)]
    recovery_directory: Option<PathBuf>,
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
}

fn identifier(name: &str, prefix: &str) -> Option<String> {
    let id = name.strip_prefix(prefix)?;
    (id.len() == 32 && id.bytes().all(|b| b.is_ascii_hexdigit())).then(|| id.to_owned())
}

fn workspace_id(path: &Path) -> Option<String> {
    identifier(path.file_name()?.to_str()?, "v2-download-")
}

fn replacement_id(path: &Path) -> Option<String> {
    identifier(path.file_name()?.to_str()?, ".v2-replacement-")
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
    if workspace_id(workspace).is_none() || !workspace.is_absolute() || !recovery.is_absolute() {
        return Err("Invalid replacement recovery paths.".to_owned());
    }
    let data = application_root().join("data");
    if !plain_cache_directory(&data) { return Err("Unsafe replacement locator directory.".to_owned()); }
    let locator = data.join(format!("{LOCATOR_PREFIX}{id}.yaml"));
    match fs::symlink_metadata(&locator) {
        Err(error) if error.kind() == ErrorKind::NotFound => {},
        _ => return Err("Replacement recovery locator already exists or is inaccessible.".to_owned()),
    }
    write_yaml_file(&locator, &ReplacementLocator { workspace: workspace.to_path_buf(), recovery_directory: recovery.to_path_buf() })?;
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
            && (journal.artifacts.is_none() && journal.recovery_directory.is_none() || count > 0) => "journal records completed publication; retained data is not a retry request",
        "delivery_cancelled" if committed == 0 && publishing == 0 => "journal records cancelled delivery; do not replay",
        "delivering" | "publishing" | "replacement_delivering" | "delivered" | "delivery_cancelled" => "publication outcome may be incomplete or uncertain; inspect before any retry",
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
    let recovery = &locator.recovery_directory;
    let parent = recovery.parent()?;
    if !plain_cache_directory(parent) || !plain_cache_directory(recovery) { return None; }
    let canonical_parent = parent.canonicalize().ok()?;
    let canonical_recovery = recovery.canonicalize().ok()?;
    if canonical_recovery.parent() != Some(canonical_parent.as_path()) { return None; }
    let artifacts = journal.artifacts.as_mut()?;
    if artifacts.is_empty() || artifacts.iter().any(|a| !matches!(a.state.as_str(), "staged" | "publishing" | "committed")) { return None; }
    // Validate the entire recorded mapping before trusting any entry. The
    // cache may no longer exist, so its source paths are checked structurally
    // only; they are never opened or changed here.
    let mut targets = HashSet::new();
    let mut sources = HashSet::new();
    for (index, artifact) in artifacts.iter().enumerate() {
        let (Some(source), Some(target), Some(staged)) = (&artifact.source, &artifact.destination, &artifact.staged) else { return None; };
        if source.parent() != Some(locator.workspace.as_path()) || source.file_name().is_none()
            || target.parent() != Some(parent) || target.file_name().is_none()
            || target == recovery || target == &locator.workspace
            || staged != &recovery.join(format!("new-{index}"))
            || artifact.backup.as_ref().is_some_and(|backup| backup != &recovery.join(format!("original-{index}")))
            || !targets.insert(target.to_string_lossy().to_lowercase())
            || !sources.insert(source.to_string_lossy().to_lowercase()) { return None; }
    }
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
    match write_yaml_file(&recovery.join(RECORD), &raw) {
        Ok(()) => {
            for &index in &indices { artifacts[index].state = "committed".to_owned(); }
            if complete { journal.state = "delivered".to_owned(); }
            Some(format!("Reconciled {} observed replacement/publication(s); {}. Original backups and retained sources unchanged.", indices.len(), if complete { "all publications recorded complete" } else { "group remains incomplete" }))
        }
        Err(error) => Some(format!("Replacement evidence matched, but destination journal repair failed: {error}")),
    }
}

fn inspect_replacement(locator: &ReplacementLocator, seen: &mut HashSet<PathBuf>, notices: &mut Vec<String>) {
    let recovery = &locator.recovery_directory;
    if !seen.insert(recovery.clone()) { return; }
    let journal = if workspace_id(&locator.workspace).is_some() && replacement_id(recovery).is_some()
        && locator.workspace.is_absolute() && recovery.is_absolute() && plain_cache_directory(recovery) {
        read_regular_yaml::<serde_yaml::Value>(&recovery.join(RECORD)).and_then(|raw| {
            let journal = serde_yaml::from_value::<Journal>(raw.clone()).ok()?;
            (journal.workspace.as_ref() == Some(&locator.workspace) && journal.recovery_directory.as_ref() == Some(recovery)).then_some((raw, journal))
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
fn reconcile_publication(workspace: &Path, journal: &mut Journal, mut raw: serde_yaml::Value) -> Option<String> {
    if journal.recovery_directory.is_some() || journal.workspace.is_some() { return None; }
    let record = workspace.join(RECORD);
    let confirmed = |source: Option<&PathBuf>, destination: Option<&PathBuf>, proof: Option<&PublicationEvidence>| {
        match (source, destination, proof) {
            (Some(source), Some(destination), Some(proof)) => proof.confirms(workspace, source, destination),
            _ => false,
        }
    };
    if journal.operation == "subtitle_export" && journal.state == "publishing" && journal.artifacts.is_none() {
        if !confirmed(journal.source.as_ref(), journal.destination.as_ref(), journal.publication.as_ref()) { return None; }
        raw["state"] = serde_yaml::Value::String("delivered".to_owned());
        match write_yaml_file(&record, &raw) {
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
                    (Some(source), Some(target), Some(proof)) => proof.confirms(workspace, source, target, chapters),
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
    match write_yaml_file(&record, &raw) {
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
    let data = application_root().join("data");
    if plain_cache_directory(&data) {
        match fs::read_dir(&data) {
            Ok(entries) => for entry in entries {
                let entry = match entry { Ok(entry) => entry, Err(e) => { notices.push(format!("Could not inspect recovery locators: {e}")); continue; } };
                let name = entry.file_name();
                let Some(id) = name.to_str().and_then(|n| n.strip_suffix(".yaml")).and_then(|n| identifier(n, LOCATOR_PREFIX)) else { continue; };
                match read_regular_yaml::<ReplacementLocator>(&entry.path()) {
                    Some(locator) if replacement_id(&locator.recovery_directory).as_deref() == Some(id.as_str()) => inspect_replacement(&locator, &mut seen, &mut notices),
                    _ => notices.push(format!("Unreadable or invalid replacement locator: {}", entry.path().display())),
                }
            },
            Err(e) => notices.push(format!("Could not inspect recovery locators: {e}")),
        }
    }
    let root = match managed_cache_cleanup_root(root) {
        Ok(Some(root)) => root,
        Ok(None) => return notices,
        Err(e) => { notices.push(format!("Could not verify download workspace root: {e}")); return notices; }
    };
    let entries = match fs::read_dir(&root) {
        Ok(entries) => entries,
        Err(e) => { notices.push(format!("Could not inspect download workspaces: {e}")); return notices; }
    };
    for entry in entries {
        let entry = match entry { Ok(entry) => entry, Err(e) => { notices.push(format!("Could not inspect workspace entry: {e}")); continue; } };
        let path = entry.path();
        if workspace_id(&path).is_none() { continue; }
        if !plain_cache_directory(&path) { notices.push(format!("Unsafe retained workspace path: {}", path.display())); continue; }
        let Some((raw, mut journal)) = read_regular_yaml::<serde_yaml::Value>(&path.join(RECORD)).and_then(|raw| {
            let journal = serde_yaml::from_value::<Journal>(raw.clone()).ok()?;
            Some((raw, journal))
        }) else {
            notices.push(format!("Missing or invalid retained workspace journal: {}", path.display()));
            continue;
        };
        if let (Some(workspace), Some(recovery_directory)) = (&journal.workspace, &journal.recovery_directory) {
            if workspace.canonicalize().ok().as_ref() == Some(&path) {
                inspect_replacement(&ReplacementLocator { workspace: workspace.clone(), recovery_directory: recovery_directory.clone() }, &mut seen, &mut notices);
                continue;
            }
        }
        let repair = reconcile_publication(&path, &mut journal, raw);
        let detail = repair.map(|message| format!("\n{message}")).unwrap_or_default();
        notices.push(format!("{}{detail}\nCache workspace: {}", describe(&journal), path.display()));
    }
    notices
}

/// Caller holds the existing cleanup gate. A previous replacement destination
/// may no longer be in the configured output directories. Never let a cleanup
/// target contain a located recovery directory, even after settings changed.
pub(crate) fn verify_replacement_recovery_outside_cleanup(targets: &[PathBuf]) -> Result<(), String> {
    let data = application_root().join("data");
    if !plain_cache_directory(&data) { return Err("Cannot verify replacement recovery locators.".to_owned()); }
    let mut existing_targets = Vec::new();
    for target in targets {
        match target.canonicalize() {
            Ok(path) => existing_targets.push(path),
            Err(e) if e.kind() == ErrorKind::NotFound => {},
            Err(e) => return Err(format!("Cannot verify cleanup target {}: {e}", target.display())),
        }
    }
    if existing_targets.is_empty() { return Ok(()); }
    for entry in fs::read_dir(&data).map_err(|e| e.to_string())? {
        let entry = entry.map_err(|e| e.to_string())?;
        let name = entry.file_name();
        let Some(id) = name.to_str().and_then(|n| n.strip_suffix(".yaml")).and_then(|n| identifier(n, LOCATOR_PREFIX)) else { continue; };
        let locator = read_regular_yaml::<ReplacementLocator>(&entry.path())
            .filter(|l| replacement_id(&l.recovery_directory).as_deref() == Some(id.as_str())
                && l.recovery_directory.is_absolute() && l.workspace.is_absolute() && workspace_id(&l.workspace).is_some())
            .ok_or_else(|| format!("Cannot verify replacement recovery locator {}", entry.path().display()))?;
        // Manual workspace disposal also protects the cache-side half of a
        // retained replacement, even if its local journal is stale/missing.
        if existing_targets.iter().any(|target| cleanup::is_download_workspace(target)) {
            match locator.workspace.canonicalize() {
                Ok(workspace) if existing_targets.iter().any(|target| cleanup::is_download_workspace(target) && (workspace.starts_with(target) || target.starts_with(&workspace))) => {
                    return Err(format!("Cache cleanup would overlap retained replacement workspace: {}", workspace.display()));
                }
                Ok(_) => {},
                Err(e) if e.kind() == ErrorKind::NotFound => {},
                Err(e) => return Err(format!("Cannot verify replacement workspace {}: {e}", locator.workspace.display())),
            }
        }
        let recovery = match locator.recovery_directory.canonicalize() {
            Ok(path) => path,
            Err(e) if e.kind() == ErrorKind::NotFound => continue,
            Err(e) => return Err(format!("Cannot verify replacement recovery directory {}: {e}", locator.recovery_directory.display())),
        };
        if existing_targets.iter().any(|target| recovery.starts_with(target) || target.starts_with(&recovery)) {
            return Err(format!("Cache cleanup would overlap retained replacement recovery data: {}", recovery.display()));
        }
    }
    Ok(())
}
