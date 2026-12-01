//! Application-data queue storage. No cache/legacy lookup or migration.
use std::path::{Path, PathBuf};
use super::yaml_store::write_yaml_text_atomically;

pub(crate) fn queue_snapshot_path() -> PathBuf {
    super::runtime_paths::application_root()
        .join("data")
        .join("queue.yaml")
}

pub(crate) fn read_queue_snapshot<T: serde::de::DeserializeOwned>(
    path: &Path,
) -> Result<Option<T>, String> {
    super::yaml_store::read_yaml_snapshot(path)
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
