//! A small installation-local transaction locates the rollback files in the
//! same component update workspace as the candidate. Cache deletion never
//! permits a known mixed FFmpeg pair to be used, but an explicit repair can
//! replace that pair without requiring the deleted backups.
use std::{fs, path::{Path, PathBuf}};
use serde::{Serialize, Deserialize};
use super::app_update_files::{copy_verified, ensure_update_directory, plain_file_exists, random_update_id, read_update_yaml, validate_update_directory, write_update_yaml};
use super::sha256::sha256_hex_file;
use super::tool_install::{DependencyTool, resolve_support_path};
use super::component_update_workspace::{owned_stage, stage_is_missing};
use super::runtime_paths::application_root;

const NAMES: [&str; 2] = ["ffmpeg.exe", "ffprobe.exe"];
#[derive(Serialize, Deserialize)]
pub(super) struct Transaction {
    id: String,
    old: [Option<String>; 2],
    new: [String; 2],
    committed: bool,
    backup_directory: PathBuf,
    // A user discarded an earlier rollback cache while the installed pair
    // was mixed. Even a successful rollback to this baseline is not usable.
    #[serde(default)]
    repair_required: bool,
}
fn journal() -> PathBuf { super::component_update::update_state_dir().join("ffmpeg-pending.yaml") }
fn targets() -> PathBuf { resolve_support_path(DependencyTool::Ffmpeg.default_portable_path()).parent().expect("managed FFmpeg parent").to_path_buf() }
fn valid_hash(s: &str) -> bool { s.len() == 64 && s.bytes().all(|c| c.is_ascii_hexdigit()) }
fn hash(path: &Path) -> Result<Option<String>, String> {
    if plain_file_exists(path)? { Ok(Some(sha256_hex_file(path)?)) } else { Ok(None) }
}
fn target_hashes() -> Result<[Option<String>; 2], String> {
    let targets = targets();
    validate_update_directory(&targets, false)?;
    Ok([hash(&targets.join(NAMES[0]))?, hash(&targets.join(NAMES[1]))?])
}
impl Transaction {
    fn validate(&self) -> Result<(), String> {
        if self.id.len() != 32 || !self.id.bytes().all(|c| c.is_ascii_hexdigit())
            || self.new.iter().any(|s| !valid_hash(s)) || self.old.iter().flatten().any(|s| !valid_hash(s)) {
            return Err("Invalid FFmpeg recovery journal".into());
        }
        Ok(())
    }
    fn backup(&self) -> Result<&Path, String> {
        self.validate()?;
        let path = &self.backup_directory;
        let stage = path.parent().ok_or("Missing FFmpeg recovery stage")?;
        if path.file_name().and_then(|n| n.to_str()) != Some("rollback")
            || !(owned_stage(stage, "ffmpeg", &application_root()) || stage_is_missing(stage, "ffmpeg", &application_root())) {
            return Err("Unverified FFmpeg rollback workspace".into());
        }
        validate_update_directory(path, true)?;
        Ok(path)
    }
    fn target_known(&self, current: &[Option<String>; 2]) -> bool {
        (0..2).all(|i| current[i] == self.old[i] || current[i].as_deref() == Some(self.new[i].as_str()))
    }
    fn all_new(&self, current: &[Option<String>; 2]) -> bool {
        (0..2).all(|i| current[i].as_deref() == Some(self.new[i].as_str()))
    }
    fn missing_rollback(&self, backup: &Path, current: &[Option<String>; 2]) -> Result<bool, String> {
        validate_update_directory(backup, true)?;
        let mut missing = false;
        for (i, name) in NAMES.iter().enumerate() {
            if current[i] == self.old[i] { continue; }
            if let Some(expected) = &self.old[i] {
                match hash(&backup.join(name))? {
                    Some(actual) if &actual == expected => {},
                    None => missing = true,
                    Some(_) => return Err("FFmpeg rollback backup changed; preserving files".into()),
                }
            }
        }
        Ok(missing)
    }
    fn can_repair(&self) -> Result<bool, String> {
        let backup = self.backup()?;
        let current = target_hashes()?;
        if self.committed || !self.target_known(&current) { return Ok(false); }
        Ok(self.missing_rollback(backup, &current)? || self.repair_required)
    }
    pub(super) fn begin(stage: &Path, staged: &Path, new: [String; 2]) -> Result<Self, String> {
        let mut repair_required = false;
        let journal = match pending_journal()? {
            Some(path) => {
                let previous = read_update_yaml::<Transaction>(&path)?.ok_or("Previous FFmpeg journal disappeared")?;
                if !previous.can_repair()? { return Err("Previous FFmpeg update requires recovery".into()); }
                repair_required = true;
                path
            }
            None => journal(),
        };
        if !owned_stage(stage, "ffmpeg", &application_root()) { return Err("Unverified FFmpeg update stage".into()); }
        let backup = stage.join("rollback");
        fs::create_dir(&backup).map_err(|e| format!("Could not reserve FFmpeg recovery: {e}"))?;
        let targets = targets();
        validate_update_directory(&targets, false)?;
        let id = random_update_id()?;
        let mut transaction = Self { id, old: [None, None], new, committed: false,
            backup_directory: backup.clone(), repair_required };
        for (i, name) in NAMES.iter().enumerate() {
            if !plain_file_exists(&staged.join(name))? { return Err("Missing staged FFmpeg component".into()); }
            transaction.old[i] = hash(&targets.join(name))?;
            if let Some(old) = &transaction.old[i] { copy_verified(&targets.join(name), &backup.join(name), old)?; }
        }
        // No live file is touched until all backups and this synced journal exist.
        write_update_yaml(&journal, &transaction)?;
        Ok(transaction)
    }
    pub(super) fn publish(mut self, staged: &Path) -> Result<(), String> {
        let targets = targets();
        let journal = pending_journal()?.ok_or("Missing FFmpeg recovery journal before publication")?;
        let result = (|| -> Result<(), String> {
            for (i, name) in NAMES.iter().enumerate() {
                let target = targets.join(name);
                if hash(&target)? != self.old[i] { return Err("FFmpeg target changed before publication".into()); }
                copy_verified(&staged.join(name), &target, &self.new[i])?;
            }
            self.committed = true;
            write_update_yaml(&journal, &self)
        })();
        if let Err(error) = result {
            return match recover_pending_ffmpeg() {
                Ok(()) => Err(error),
                Err(recovery) => Err(format!("{error}; FFmpeg recovery incomplete: {recovery}")),
            };
        }
        recover_pending_ffmpeg()
    }
}

fn pending_journal() -> Result<Option<PathBuf>, String> {
    let path = journal();
    validate_update_directory(path.parent().ok_or("Missing FFmpeg recovery directory")?, true)?;
    Ok(plain_file_exists(&path)?.then_some(path))
}

pub(super) fn has_pending_ffmpeg() -> Result<bool, String> {
    Ok(pending_journal()?.is_some())
}

/// Called under exclusive tool access. A mixed pair can require a verified
/// replacement when a normal rollback no longer has all its source files.
pub(super) fn prepare_ffmpeg_publication() -> Result<bool, String> {
    match recover_pending_ffmpeg() {
        Ok(()) => Ok(false),
        Err(error) => {
            let Some(path) = pending_journal()? else { return Err(error); };
            let tx = read_update_yaml::<Transaction>(&path)?.ok_or("Missing FFmpeg journal")?;
            if tx.can_repair()? { Ok(true) } else { Err(error) }
        }
    }
}

pub(super) fn protected_stage() -> Result<Option<PathBuf>, String> {
    let Some(path) = pending_journal()? else { return Ok(None); };
    let tx = read_update_yaml::<Transaction>(&path)?.ok_or("Missing FFmpeg journal")?;
    let backup = tx.backup()?;
    Ok(backup.parent().map(Path::to_path_buf))
}

pub(super) fn recover_pending_ffmpeg() -> Result<(), String> {
    let Some(journal) = pending_journal()? else { return Ok(()); };
    let tx = read_update_yaml::<Transaction>(&journal)?.ok_or("FFmpeg recovery journal disappeared")?;
    let backup = tx.backup()?;
    let targets = targets();
    let current = target_hashes()?;
    if !tx.target_known(&current) { return Err("FFmpeg target changed outside pending update; preserving files".into()); }
    let all_new = tx.all_new(&current);
    if tx.committed {
        if !all_new { return Err("Committed FFmpeg target changed".into()); }
    } else {
        let missing = tx.missing_rollback(backup, &current)?;
        // The complete verified new pair is usable even if the user deleted
        // the rollback cache after both replacements. A mixed pair is not.
        if !(all_new && (missing || tx.repair_required)) {
            if missing { return Err("FFmpeg rollback cache is missing; repair the managed pair in About".into()); }
            for (i, name) in NAMES.iter().enumerate().rev() {
                if current[i] == tx.old[i] { continue; }
                let target = targets.join(name);
                if hash(&target)?.as_deref() != Some(tx.new[i].as_str()) { return Err("FFmpeg target changed during recovery".into()); }
                match &tx.old[i] {
                    Some(old) => copy_verified(&backup.join(name), &target, old)?,
                    None => fs::remove_file(&target).map_err(|e| e.to_string())?,
                }
            }
            if tx.repair_required {
                return Err("FFmpeg remains a mixed pair; repair the managed pair in About".into());
            }
        }
    }
    // Only the small locator is durable. A completed or restored pair is
    // usable; the remaining private rollback files can now be reclaimed.
    fs::remove_file(&journal).map_err(|e| format!("Could not finalize FFmpeg recovery: {e}"))?;
    for (i, name) in NAMES.iter().enumerate() {
        let path = backup.join(name);
        if let Some(old) = &tx.old[i] {
            if hash(&path).ok().flatten().as_ref() == Some(old) { let _ = fs::remove_file(path); }
        }
    }
    let _ = fs::remove_dir(backup);
    Ok(())
}
