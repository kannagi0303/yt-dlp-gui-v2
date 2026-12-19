//! Hierarchical sparse YAML with generated English comments.
use serde_yaml::{Mapping, Value};

use super::AppConfig;

#[path = "config_schema.rs"]
mod schema;

const HEADER: &str = "# Only settings that differ from the application defaults are stored.\n";

/// The schema's `state.*` prefix is virtual. Only the children of that
/// namespace are written to data/state.yaml. Keep the original mappings so
/// writes preserve unknown keys and only touch fields owned by this edit.
pub(super) struct Document {
    root: Value,
    pub(super) rewrite_settings: bool,
    import_state: bool,
}

fn mapping(text: Option<&str>, name: &str) -> Result<Mapping, String> {
    let Some(text) = text else {
        return Ok(Mapping::new());
    };
    match serde_yaml::from_str(text).map_err(|e| format!("Invalid {name}: {e}"))? {
        Value::Null => Ok(Mapping::new()),
        Value::Mapping(map) => Ok(map),
        _ => Err(format!("{name} must be a YAML mapping.")),
    }
}

fn is_schema_group(path: &str) -> bool {
    schema::FIELDS.iter().any(|field| {
        field
            .path
            .strip_prefix(path)
            .is_some_and(|suffix| suffix.starts_with('.'))
    })
}

/// Merge independent leaves such as the two scroll offsets. Worker-owned
/// values like component history must remain whole, even if they are maps.
fn import_missing(saved: &mut Mapping, inline: Mapping, parent: &str) -> bool {
    let mut changed = false;
    for (key, value) in inline {
        if let Some(existing) = saved.get_mut(&key) {
            if let (Some(name), Some(children), Value::Mapping(entries)) =
                (key.as_str(), existing.as_mapping_mut(), value)
            {
                let path = format!("{parent}.{name}");
                if is_schema_group(&path) {
                    changed |= import_missing(children, entries, &path);
                }
            }
        } else {
            saved.insert(key, value);
            changed = true;
        }
    }
    changed
}

impl Document {
    pub(super) fn parse(settings: Option<&str>, state: Option<&str>) -> Result<Self, String> {
        let mut main = mapping(settings, "settings")?;
        let mut saved = mapping(state, "runtime state")?;
        let mut rewrite_settings = settings.is_none();
        for obsolete in ["interface.graphics.backend", "interface.graphics.wgpu_api"] {
            rewrite_settings |= take_path(&mut main, obsolete)?.is_some();
        }

        // If interrupted after publishing state, prefer the committed copy
        // on retry. Import only missing entries, never roll back worker data.
        let mut import_state = false;
        if let Some(inline) = main.remove("state") {
            rewrite_settings = true;
            match inline {
                Value::Mapping(entries) => {
                    import_state = import_missing(&mut saved, entries, "state")
                }
                Value::Null => {}
                _ => return Err("Expected a settings group at state.".into()),
            }
        }
        if let Some(host) = take_path(&mut main, "updates.host_app")? {
            rewrite_settings = true;
            if !saved.contains_key("host_app") {
                saved.insert("host_app".into(), host);
                import_state = true;
            }
        }
        main.insert("state".into(), Value::Mapping(saved));
        Ok(Self {
            root: Value::Mapping(main),
            rewrite_settings,
            import_state,
        })
    }

    pub(super) fn config(&self) -> Result<AppConfig, String> {
        let mut snapshot = Value::Mapping(Mapping::new());
        for field in schema::FIELDS {
            if let Some(value) = read_path(&self.root, field.path)? {
                insert_path(&mut snapshot, field.source, value.clone());
            }
        }
        serde_yaml::from_value(snapshot).map_err(|e| e.to_string())
    }

    /// Prepare both outputs before publishing either. Unchanged documents
    /// retain their exact text (including manual comments) and revision.
    pub(super) fn changes(self, config: &AppConfig) -> Result<Changes, String> {
        let before = serde_yaml::to_value(self.config()?).map_err(|e| e.to_string())?;
        let edited = serde_yaml::to_value(config).map_err(|e| e.to_string())?;
        let defaults = serde_yaml::to_value(AppConfig::default()).map_err(|e| e.to_string())?;
        let mut root = self.root;
        let mut settings_changed = self.rewrite_settings;
        let mut state_changed = self.import_state;
        for field in schema::FIELDS {
            let value = read_path(&edited, field.source)?;
            if value == read_path(&before, field.source)? {
                continue;
            }
            if field.path.starts_with("state.") {
                state_changed = true;
            } else {
                settings_changed = true;
            }
            if let Some(value) = value
                && Some(value) != read_path(&defaults, field.source)?
                && !is_standard_path(field.source, value)
            {
                insert_path(&mut root, field.path, value.clone());
            } else {
                take_path(root.as_mapping_mut().unwrap(), field.path)?;
            }
        }
        let main = root.as_mapping_mut().unwrap();
        let state = main
            .remove("state")
            .unwrap_or_else(|| Value::Mapping(Mapping::new()));
        Ok(Changes {
            settings: settings_changed
                .then(|| encode_settings(main))
                .transpose()?,
            state: state_changed
                .then(|| serde_yaml::to_string(&state).map_err(|e| e.to_string()))
                .transpose()?,
        })
    }
}

pub(super) struct Changes {
    pub(super) settings: Option<String>,
    pub(super) state: Option<String>,
}

fn encode_settings(document: &Mapping) -> Result<String, String> {
    let mut output = HEADER.to_owned();
    if document.is_empty() {
        output.push_str("{}\n");
    } else {
        write_mapping(&mut output, document, "", 0)?;
    }
    Ok(output)
}

/// Merge GUI edits against the snapshot that this GUI actually loaded/saved.
/// Independently committed fields remain owned by their explicit transactions.
pub(super) fn merge_gui_changes(
    current: AppConfig,
    previous: &Value,
    edited: &Value,
) -> Result<Option<AppConfig>, String> {
    let mut latest = serde_yaml::to_value(&current).map_err(|e| e.to_string())?;
    let mut changed = false;
    for field in schema::FIELDS {
        if matches!(
            field.source,
            "download_dir"
                | "auto_update_dependencies"
                | "component_update_cache"
                | "host_update_cache"
                | "passive_yt_dlp_state"
        ) {
            continue;
        }
        let before = read_path(previous, field.source)?;
        let after = read_path(edited, field.source)?;
        if before == after || read_path(&latest, field.source)? == after {
            continue;
        }
        match after {
            Some(value) => insert_path(&mut latest, field.source, value.clone()),
            None => {
                take_path(
                    latest
                        .as_mapping_mut()
                        .ok_or("Settings snapshot is not a mapping")?,
                    field.source,
                )?;
            }
        }
        changed = true;
    }
    if !changed {
        return Ok(None);
    }
    serde_yaml::from_value(latest)
        .map(Some)
        .map_err(|e| e.to_string())
}

/// Remove a single leaf without dropping unknown siblings.
fn take_path(mapping: &mut Mapping, path: &str) -> Result<Option<Value>, String> {
    let Some((group, remainder)) = path.split_once('.') else {
        return Ok(mapping.remove(path));
    };
    let Some(value) = mapping.get_mut(group) else {
        return Ok(None);
    };
    let (taken, empty) = match value {
        Value::Null => (None, true),
        Value::Mapping(children) => {
            let taken = take_path(children, remainder)?;
            (taken, children.is_empty())
        }
        _ => return Err(format!("Expected a settings group at {group}.")),
    };
    if empty {
        mapping.remove(group);
    }
    Ok(taken)
}

fn read_path<'a>(value: &'a Value, path: &str) -> Result<Option<&'a Value>, String> {
    let mut node = value;
    for part in path.split('.') {
        if node.is_null() {
            return Ok(None);
        }
        let mapping = node
            .as_mapping()
            .ok_or_else(|| format!("Expected a settings group at {path}."))?;
        let Some(child) = mapping.get(Value::String(part.to_owned())) else {
            return Ok(None);
        };
        node = child;
    }
    Ok(Some(node))
}

fn insert_path(root: &mut Value, path: &str, value: Value) {
    let mut node = root;
    let mut parts = path.split('.').peekable();
    while let Some(part) = parts.next() {
        if node.is_null() {
            *node = Value::Mapping(Mapping::new());
        }
        let mapping = node.as_mapping_mut().expect("schema paths form mappings");
        let key = Value::String(part.to_owned());
        if parts.peek().is_none() {
            mapping.insert(key, value);
            return;
        }
        node = mapping
            .entry(key)
            .or_insert_with(|| Value::Mapping(Mapping::new()));
    }
}

fn is_standard_path(source: &str, value: &Value) -> bool {
    let standard = match source {
        "download_dir" => ".\\download",
        "cache_dir" => ".\\cache",
        // Explicit executable selections, even the standard portable path,
        // are distinct from omitted (auto-detect) preferences.
        _ => return false,
    };
    value.as_str().is_some_and(|path| path == standard)
}

fn write_mapping(
    output: &mut String,
    mapping: &Mapping,
    parent: &str,
    depth: usize,
) -> Result<(), String> {
    let indent = "  ".repeat(depth);
    for (key, value) in mapping {
        if let Some(name) = key.as_str().filter(|name| !name.contains('.')) {
            let path = if parent.is_empty() {
                name.to_owned()
            } else {
                format!("{parent}.{name}")
            };
            let comment = schema::FIELDS
                .iter()
                .find(|field| field.path == path)
                .map(|field| field.comment)
                .or_else(|| {
                    schema::GROUPS
                        .iter()
                        .find(|(p, _)| *p == path)
                        .map(|(_, c)| *c)
                });
            if let Some(comment) = comment {
                output.push_str(&format!("{indent}# {comment}\n"));
            }
            if is_schema_group(&path)
                && let Some(children) = value.as_mapping().filter(|m| !m.is_empty())
            {
                output.push_str(&format!("{indent}{name}:\n"));
                write_mapping(output, children, &path, depth + 1)?;
                continue;
            }
        }
        // Serialize the whole entry to preserve YAML quoting and block scalars.
        let mut leaf = Mapping::new();
        leaf.insert(key.clone(), value.clone());
        let yaml = serde_yaml::to_string(&leaf).map_err(|e| e.to_string())?;
        for line in yaml.lines() {
            output.push_str(&indent);
            output.push_str(line);
            output.push('\n');
        }
    }
    Ok(())
}
