//! Per-directory Music cache writer coordination. Callers hold the shared
//! registry cleanup gate before taking a key lock; lock files are retained.
use std::fs::{self, File, OpenOptions};
use std::io::ErrorKind;
use std::path::{Component, Path};

use crate::infrastructure::runtime_paths::{cache_metadata_is_link, managed_cache_cleanup_root, plain_cache_directory};

pub(super) fn prepare_music_cache_directory(audio_root: &Path, dir: &Path) -> Result<(), String> {
    let root = audio_root.parent().ok_or("Missing Music cache root.")?;
    if audio_root.file_name() != Some(std::ffi::OsStr::new("audio")) || dir == audio_root {
        return Err("Invalid Music audio cache directory.".to_owned());
    }
    dir.strip_prefix(audio_root).map_err(|_| "Music cache directory escapes audio root.")?;
    let relative = dir.strip_prefix(root).map_err(|_| "Music cache directory escapes its root.")?;
    fs::create_dir_all(root).map_err(|e| format!("Could not create cache root: {e}"))?;
    managed_cache_cleanup_root(root).map_err(|e| e.to_string())?.ok_or("Music cache root is unavailable.")?;
    let mut path = root.to_path_buf();
    for component in relative.components() {
        let Component::Normal(name) = component else { return Err("Invalid Music cache directory.".to_owned()); };
        path.push(name);
        match fs::create_dir(&path) {
            Ok(()) => {},
            Err(e) if e.kind() == ErrorKind::AlreadyExists => {},
            Err(e) => return Err(format!("Could not create Music cache directory: {e}")),
        }
        if !plain_cache_directory(&path) {
            return Err(format!("Unsafe Music cache directory: {}", path.display()));
        }
    }
    Ok(())
}

pub(super) fn verify_music_cache_file(path: &Path) -> Result<(), String> {
    match fs::symlink_metadata(path) {
        Ok(meta) if meta.is_file() && !cache_metadata_is_link(&meta) => Ok(()),
        Err(e) if e.kind() == ErrorKind::NotFound => Ok(()),
        _ => Err(format!("Unsafe Music cache file: {}", path.display())),
    }
}

pub(super) fn lock_music_cache_writer(dir: &Path, name: &str) -> Result<File, String> {
    let path = dir.join(name);
    verify_music_cache_file(&path)?;
    let file = OpenOptions::new().read(true).write(true).create(true).truncate(false)
        .open(&path).map_err(|e| format!("Could not open Music cache lock: {e}"))?;
    file.lock().map_err(|e| format!("Could not lock Music cache writer: {e}"))?;
    Ok(file)
}
