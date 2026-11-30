//! Application-data queue storage. No cache/legacy lookup or migration.
use std::{fs, path::{Path, PathBuf}};
use super::yaml_store::write_yaml_text_atomically;

pub(crate) fn queue_snapshot_path() -> PathBuf {
    super::runtime_paths::application_root()
        .join("data")
        .join("queue.yaml")
}

pub(crate) fn read_queue_snapshot<T: serde::de::DeserializeOwned>(
    path: &Path,
) -> Result<Option<T>, String> {
    match fs::read_to_string(path) {
        Ok(text) => serde_yaml::from_str(&text)
            .map(Some)
            .map_err(|_| format!("Invalid queue snapshot: {}", path.display())),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(error) => Err(format!(
            "Could not read queue snapshot {}: {error}",
            path.display()
        )),
    }
}

pub(crate) fn write_queue_snapshot<T: serde::Serialize>(
    path: &Path,
    value: &T,
) -> Result<(), String> {
    let text = serde_yaml::to_string(value)
        .map_err(|_| "Could not serialize queue snapshot".to_owned())?;
    write_queue_snapshot_text(path, &text)
}

pub(crate) fn write_queue_snapshot_text(path: &Path, text: &str) -> Result<(), String> {
    write_yaml_text_atomically(path, text)
}
