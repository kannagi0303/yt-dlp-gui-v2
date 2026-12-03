//! Hierarchical sparse YAML with generated English comments.
use serde_yaml::{Mapping, Value};

use super::AppConfig;

#[path = "config_schema.rs"]
mod schema;

const HEADER: &str = "# Only settings that differ from the application defaults are stored.\n";

pub(super) fn decode(content: &str) -> Result<AppConfig, String> {
    let document: Value = serde_yaml::from_str(content).map_err(|e| e.to_string())?;
    let mut unrecognized = match document {
        Value::Null => Mapping::new(),
        Value::Mapping(mapping) => mapping,
        _ => return Err("Settings must be a YAML mapping.".to_owned()),
    };
    let mut snapshot = Value::Mapping(Mapping::new());
    for field in schema::FIELDS {
        if let Some(value) = take_path(&mut unrecognized, field.path)? {
            insert_path(&mut snapshot, field.source, value);
        }
    }
    let mut config: AppConfig = serde_yaml::from_value(snapshot).map_err(|e| e.to_string())?;
    config.unrecognized_settings = unrecognized;
    Ok(config)
}

pub(super) fn encode(config: &AppConfig) -> Result<String, String> {
    let snapshot = serde_yaml::to_value(config).map_err(|e| e.to_string())?;
    let defaults = serde_yaml::to_value(AppConfig::default()).map_err(|e| e.to_string())?;
    let mut document = Value::Mapping(config.unrecognized_settings.clone());
    for field in schema::FIELDS {
        let Some(value) = read_path(&snapshot, field.source)? else {
            continue;
        };
        if Some(value) == read_path(&defaults, field.source)?
            || is_standard_path(field.source, value)
        {
            continue;
        }
        insert_path(&mut document, field.path, value.clone());
    }
    let mut output = HEADER.to_owned();
    if document.as_mapping().is_some_and(Mapping::is_empty) {
        output.push_str("{}\n");
    } else {
        write_mapping(&mut output, document.as_mapping().unwrap(), "", 0)?;
    }
    Ok(output)
}

/// Merge GUI edits against the snapshot that this GUI actually loaded/saved.
/// Independently committed fields remain owned by their explicit transactions.
pub(super) fn merge_gui_changes(
    current: AppConfig, previous: &Value, edited: &Value,
) -> Result<Option<AppConfig>, String> {
    let mut latest = serde_yaml::to_value(&current).map_err(|e| e.to_string())?;
    let mut changed = false;
    for field in schema::FIELDS {
        if matches!(field.source, "download_dir" | "auto_update_dependencies"
            | "component_update_cache" | "host_update_cache" | "passive_yt_dlp_state") {
            continue;
        }
        let before = read_path(previous, field.source)?;
        let after = read_path(edited, field.source)?;
        if before == after || read_path(&latest, field.source)? == after { continue; }
        match after {
            Some(value) => insert_path(&mut latest, field.source, value.clone()),
            None => {
                take_path(latest.as_mapping_mut().ok_or("Settings snapshot is not a mapping")?, field.source)?;
            }
        }
        changed = true;
    }
    if !changed { return Ok(None); }
    let mut merged: AppConfig = serde_yaml::from_value(latest).map_err(|e| e.to_string())?;
    merged.unrecognized_settings = current.unrecognized_settings;
    Ok(Some(merged))
}

/// Move schema-owned leaves out of the input, retaining their unknown siblings.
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
            let is_schema_group = schema::FIELDS.iter().any(|field| {
                field.path.strip_prefix(&path).is_some_and(|suffix| suffix.starts_with('.'))
            });
            if is_schema_group && let Some(children) = value.as_mapping().filter(|m| !m.is_empty()) {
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
