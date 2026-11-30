//! Resumable component transfers share the configured temporary root. A
//! component needs a private namespace for its partial file, metadata and
//! multi-file extraction/rollback. Pending app installation is separate.
use std::fs::{self, File, OpenOptions};
use std::io::{ErrorKind, Write};
use std::path::{Path, PathBuf};

use super::runtime_paths::{
    application_root, application_storage_identity, cache_metadata_is_link, plain_cache_directory,
};

/// Hold for an entire managed update action, including the parallel workers
/// and installed-record writes. Different cache settings still target the
/// same installed tools and app manifest, so the lock must not live in cache.
pub(super) fn try_component_update_access() -> Result<File, String> {
    try_component_update_access_at(&application_root())
}

pub(super) fn try_component_update_access_at(root: &Path) -> Result<File, String> {
    let data = root.join("data");
    if !plain_cache_directory(&data) {
        return Err(format!("Unsafe component update state directory: {}", data.display()));
    }
    let path = data.join(".component-update.lock");
    plain_file(&path)?;
    let lock = OpenOptions::new().read(true).write(true).create(true).truncate(false).open(&path)
        .map_err(|e| format!("Could not open {}: {e}", path.display()))?;
    lock.try_lock().map_err(|e| format!("Another component update action is active: {e}"))?;
    Ok(lock)
}

pub(super) struct ComponentUpdateWorkspace {
    pub(super) path: PathBuf,
}

impl ComponentUpdateWorkspace {
    pub(super) fn open(root: &Path, component: &str) -> Result<Self, String> {
        fs::create_dir_all(root).map_err(|e| format!("Could not create {}: {e}", root.display()))?;
        let key = application_storage_identity();
        let path = root.join(format!("v2-update-{}-{component}", &key[..24]));
        let owner = format!("yt-dlp-gui-v2 component workspace\n{key}\n{component}\n");
        let marker = path.join(".owner");
        match fs::create_dir(&path) {
            Ok(()) => {
                let mut file = OpenOptions::new().write(true).create_new(true).open(&marker)
                    .map_err(|e| format!("Could not create {}: {e}", marker.display()))?;
                file.write_all(owner.as_bytes()).map_err(|e| format!("Could not write {}: {e}", marker.display()))?;
            }
            Err(e) if e.kind() == ErrorKind::AlreadyExists => {},
            Err(e) => return Err(format!("Could not create {}: {e}", path.display())),
        }
        if !plain_cache_directory(&path) || !plain_file(&marker)?
            || fs::read_to_string(&marker).ok().as_deref() != Some(owner.as_str())
        {
            return Err(format!("Unowned component workspace: {}", path.display()));
        }
        // Fixed names avoid trusting remote asset names as filesystem paths.
        for name in ["asset", "asset.part", "asset.part.yaml"] {
            plain_file(&path.join(name))?;
        }
        Ok(Self { path })
    }

    pub(super) fn new_stage(&self) -> Result<PathBuf, String> {
        for _ in 0..16 {
            let mut bytes = [0u8; 16];
            getrandom::fill(&mut bytes).map_err(|e| format!("Could not generate staging name: {e}"))?;
            let name = u128::from_le_bytes(bytes);
            let path = self.path.join(format!("stage-{name:032x}"));
            match fs::create_dir(&path) {
                Ok(()) => return Ok(path),
                Err(e) if e.kind() == ErrorKind::AlreadyExists => continue,
                Err(e) => return Err(format!("Could not create {}: {e}", path.display())),
            }
        }
        Err("Could not reserve component staging directory".to_owned())
    }
}

// Missing is allowed; existing non-regular files (including junctions) are not.
fn plain_file(path: &Path) -> Result<bool, String> {
    match fs::symlink_metadata(path) {
        Ok(m) if m.is_file() && !cache_metadata_is_link(&m) => Ok(true),
        Err(e) if e.kind() == ErrorKind::NotFound => Ok(false),
        Err(e) => Err(format!("Could not inspect {}: {e}", path.display())),
        _ => Err(format!("Unsafe component workspace file: {}", path.display())),
    }
}
