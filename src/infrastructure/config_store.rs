//! Both binaries serialize edits to the preference/state pair. SharedYAML
//! permits one active transaction per thread, so publish each file separately
//! under the same installation-local gate. Never hold the gate while using tools.
use std::path::{Path, PathBuf};

use super::{AppConfig, document::Document};
use crate::infrastructure::{
    runtime_paths,
    yaml_store::{self, YamlWriteGuard},
};

fn state_path(settings: &Path) -> Result<PathBuf, String> {
    let data = settings.with_file_name("data");
    runtime_paths::verify_cache_directory_entry(&data)?;
    let state = data.join("state.yaml");
    runtime_paths::verify_cache_file_entry(&state)?;
    Ok(state)
}

#[cfg(windows)]
pub(in crate::infrastructure) fn runtime_config_paths() -> Result<[PathBuf; 2], String> {
    let settings = super::config_file_path();
    let state = state_path(&settings)?;
    let data = state.parent().unwrap();
    std::fs::create_dir_all(data).map_err(|e| e.to_string())?;
    runtime_paths::verify_cache_directory_entry(data)?;
    Ok([settings, state])
}

#[cfg(windows)]
pub(crate) fn watch_runtime_config(
    callback: impl FnMut(yaml_store::YamlChange) + Clone + Send + 'static,
) -> Result<[yaml_store::YamlWatch; 2], String> {
    let [settings, state] = runtime_config_paths()?;
    Ok([
        yaml_store::watch(&settings, &[], callback.clone())?,
        yaml_store::watch(&state, &[], callback)?,
    ])
}

fn snapshot(path: &Path) -> Result<Document, String> {
    let settings = yaml_store::read_yaml_text(path)?;
    let state = yaml_store::read_yaml_text(&state_path(path)?)?;
    Document::parse(settings.as_deref(), state.as_deref())
}

pub(in crate::infrastructure) fn read_config_from_path(path: &Path) -> Result<AppConfig, String> {
    snapshot(path)?.config()
}

pub(super) fn load_or_initialize(path: &Path) -> Result<AppConfig, String> {
    // The usual read path neither waits for a writer nor publishes a revision.
    let document = snapshot(path)?;
    if !document.rewrite_settings {
        return document.config();
    }
    // First run or inline state. A concurrent startup may already have split it.
    let guard = lock_config_file(path)?;
    let config = guard.config()?;
    guard.commit(&config)?;
    Ok(config)
}

pub(in crate::infrastructure) struct ConfigFileGuard {
    document: Document,
    settings_path: PathBuf,
    state_path: PathBuf,
    state_text: Option<String>,
    settings_writer: YamlWriteGuard,
    nonblocking: bool,
    _gate: yaml_store::DocumentGroupGuard,
}

pub(in crate::infrastructure) fn lock_config_file(path: &Path) -> Result<ConfigFileGuard, String> {
    acquire(path, false)?.ok_or_else(|| "Settings writer unavailable".into())
}

pub(in crate::infrastructure) fn try_lock_config_file(path: &Path) -> Option<ConfigFileGuard> {
    acquire(path, true).ok().flatten()
}

fn writer(path: &Path, nonblocking: bool) -> Result<Option<YamlWriteGuard>, String> {
    if nonblocking {
        yaml_store::try_lock_yaml(path)
    } else {
        yaml_store::lock_yaml(path).map(Some)
    }
}

fn acquire(path: &Path, nonblocking: bool) -> Result<Option<ConfigFileGuard>, String> {
    let Some(gate) = yaml_store::lock_document_group(path, nonblocking)? else {
        return Ok(None);
    };
    let Some(settings_writer) = writer(path, nonblocking)? else {
        return Ok(None);
    };
    let state_path = state_path(path)?;
    let state_text = yaml_store::read_yaml_text(&state_path)?;
    let document = Document::parse(
        settings_writer.read_text()?.as_deref(),
        state_text.as_deref(),
    )?;
    Ok(Some(ConfigFileGuard {
        document,
        settings_path: path.into(),
        state_path,
        state_text,
        settings_writer,
        nonblocking,
        _gate: gate,
    }))
}

impl ConfigFileGuard {
    pub(in crate::infrastructure) fn config(&self) -> Result<AppConfig, String> {
        self.document.config()
    }

    pub(in crate::infrastructure) fn commit(self, edited: &AppConfig) -> Result<(), String> {
        let changes = self.document.changes(edited)?;
        let Some(state) = changes.state else {
            if let Some(text) = changes.settings {
                self.settings_writer.write_text(&text)?;
            }
            return Ok(());
        };

        // Publish state first. An interrupted split retains the source and can
        // safely retry. Check for edits by non-v2 writers during admission.
        let settings_text = self.settings_writer.read_text()?;
        drop(self.settings_writer);
        let publish = |path: &Path, previous: Option<&str>, text: &str| {
            let tx = writer(path, self.nonblocking)?.ok_or("Configuration is busy")?;
            if tx.read_text()?.as_deref() != previous {
                return Err(format!(
                    "{} changed during the update. Retry with the latest settings.",
                    path.display()
                ));
            }
            tx.write_text(text)
        };
        publish(&self.state_path, self.state_text.as_deref(), &state)?;
        if let Some(text) = changes.settings {
            publish(&self.settings_path, settings_text.as_deref(), &text)?;
        }
        Ok(())
    }
}
