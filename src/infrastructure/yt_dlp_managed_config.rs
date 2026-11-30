//! A deliberately limited, task-local snapshot of reviewed yt-dlp options.
//! Default output naming and literal destination paths are kept out of argv;
//! only the private, flat filename template is passed to a managed child.
//! This is not a general yt-dlp config parser or a process sandbox. An unknown
//! option or unsupported syntax rejects the managed download before execution.
use std::{fs, path::{Path, PathBuf}};

const DEFAULT_OUTPUT_TEMPLATE: &str = "%(title)s [%(id)s].%(ext)s";

#[derive(Clone, Default)]
struct ManagedOutputConfig {
    home: Option<PathBuf>,
    directory: Option<PathBuf>,
    template: Option<String>,
}

impl ManagedOutputConfig {
    fn is_configured(&self) -> bool {
        self.home.is_some() || self.template.is_some()
    }

    fn destination(&self, application_root: &Path) -> PathBuf {
        let home = self.home.as_deref().map_or_else(|| application_root.to_path_buf(), |path| application_root.join(path));
        // Joining an absolute output directory replaces home, just as yt-dlp
        // ignores --paths for an absolute output template.
        self.directory.as_deref().map_or_else(|| home.clone(), |path| home.join(path))
    }
}

#[derive(Clone)]
pub(crate) struct ManagedDownloadConfig {
    pub(crate) explicit: bool,
    pub(crate) args: Vec<String>,
    output: ManagedOutputConfig,
}

impl ManagedDownloadConfig {
    pub(crate) fn load(path: Option<&Path>, explicit: bool) -> Result<Self, String> {
        let (args, output) = match path {
            Some(path) => {
                let text = fs::read_to_string(path)
                    .map_err(|_| "Configuration is not readable UTF-8.".to_owned())?;
                parse_reviewed_options(text.trim_start_matches('\u{feff}'))?
            }
            None => (Vec::new(), ManagedOutputConfig::default()),
        };
        Ok(Self { explicit, args, output })
    }

    pub(crate) fn owns_output(&self) -> bool {
        self.output.is_configured()
    }

    pub(crate) fn output_template(&self) -> Option<&str> {
        self.owns_output().then(|| self.output.template.as_deref().unwrap_or(DEFAULT_OUTPUT_TEMPLATE))
    }

    pub(crate) fn output_destination(&self, application_root: &Path) -> Option<PathBuf> {
        self.owns_output().then(|| self.output.destination(application_root))
    }

    pub(crate) fn has_any(&self, names: &[&str]) -> bool {
        self.args.iter().any(|arg| {
            let name = arg.split_once('=').map_or(arg.as_str(), |(name, _)| name);
            names.contains(&name)
        })
    }
}

// Canonicalize value-taking switches to a single --name=value argv element.
// No argument value can become a second option. No shell is involved.
fn parse_reviewed_options(text: &str) -> Result<(Vec<String>, ManagedOutputConfig), String> {
    let mut result = Vec::new();
    let mut output = ManagedOutputConfig::default();
    for (index, line) in text.lines().enumerate() {
        let unsupported = || format!("Unsupported managed configuration syntax or option on line {}.", index + 1);
        let tokens = tokenize_line(line).ok_or_else(|| unsupported())?;
        let mut tokens = tokens.iter();
        while let Some(token) = tokens.next() {
            let (name, inline) = if token.starts_with("--") {
                token.split_once('=').map_or((token.as_str(), None), |(n, v)| (n, Some(v)))
            } else {
                (token.as_str(), None)
            };
            // Never put a user-owned output directory or typed template in
            // managed argv. Capture only a reviewed default/home specification.
            if matches!(name, "-o" | "--output" | "-P" | "--paths") {
                let value = inline.or_else(|| tokens.next().map(String::as_str))
                    .filter(|value| !value.is_empty() && !value.starts_with('-'))
                    .ok_or_else(|| unsupported())?;
                if matches!(name, "-o" | "--output") {
                    let (directory, template) = split_default_output(value).ok_or_else(|| unsupported())?;
                    output.directory = directory;
                    output.template = Some(template);
                } else {
                    let path = value.strip_prefix("home:").unwrap_or(value);
                    output.home = Some(literal_output_directory(path).ok_or_else(|| unsupported())?);
                }
                continue;
            }
            let canonical = match name {
                "-f" | "--format" => "--format",
                "-S" | "--format-sort" => "--format-sort",
                "-r" | "--limit-rate" => "--limit-rate",
                "-N" | "--concurrent-fragments" => "--concurrent-fragments",
                "-R" | "--retries" => "--retries",
                "--fragment-retries" | "--file-access-retries" | "--extractor-retries"
                | "--retry-sleep" | "--socket-timeout" | "--throttled-rate"
                | "--buffer-size" | "--http-chunk-size" => name,
                "--format-sort-force" | "--no-format-sort-force" | "--no-resize-buffer"
                | "--live-from-start" | "--no-live-from-start" | "--mtime" | "--no-mtime"
                | "--force-ipv4" | "--force-ipv6" | "--no-check-certificates"
                | "--ignore-config" => {
                    if inline.is_some() { return Err(unsupported()); }
                    result.push(name.to_owned());
                    continue;
                }
                _ => return Err(unsupported()),
            };
            let value = inline.or_else(|| tokens.next().map(String::as_str))
                .filter(|value| !value.is_empty() && !value.starts_with("--"))
                .ok_or_else(|| unsupported())?;
            result.push(format!("{canonical}={value}"));
        }
    }
    Ok((result, output))
}

// Only a literal directory, not a dynamic directory template, environment
// variable, home expansion, typed output, drive-relative path, UNC/device
// path or parent traversal. Forward slashes or POSIX single-quoted Windows
// backslashes are supported; the original configuration is never rewritten.
fn literal_output_directory(value: &str) -> Option<PathBuf> {
    let normalized = value.replace('\\', "/");
    if normalized.is_empty() || normalized.trim() != normalized || normalized.starts_with('/')
        || normalized.contains(['%', '$', '~', '*', '?', '"', '<', '>', '|'])
        || normalized.chars().any(char::is_control) {
        return None;
    }
    let bytes = normalized.as_bytes();
    let rest = if bytes.get(1) == Some(&b':') {
        if !bytes[0].is_ascii_alphabetic() || bytes.get(2) != Some(&b'/') { return None; }
        &normalized[3..]
    } else { normalized.as_str() };
    if rest.contains(':') || rest.split('/').any(|part| {
        part == ".." || (part != "." && (part.ends_with('.') || part.ends_with(' ') || part.starts_with(' ')))
    }) { return None; }
    Some(PathBuf::from(normalized))
}

fn split_default_output(value: &str) -> Option<(Option<PathBuf>, String)> {
    let normalized = value.replace('\\', "/");
    let (directory, name) = match normalized.rsplit_once('/') {
        Some((dir, name)) => (Some(literal_output_directory(&format!("{dir}/"))?), name),
        None => (None, normalized.as_str()),
    };
    // Require an actual dynamic extension. Hard-coded extensions, typed
    // outputs, arbitrary printf conversions and field traversal are not
    // approximated. yt-dlp sanitizes the selected scalar metadata fields.
    let mut stem = name.strip_suffix(".%(ext)s")?;
    if stem.trim().is_empty() || stem.starts_with(['.', ' ']) || stem.ends_with(['.', ' '])
        || stem.contains([':', '$', '~', '*', '?', '"', '<', '>', '|'])
        || stem.chars().any(char::is_control) { return None; }
    while let Some(percent) = stem.find('%') {
        let field_start = stem[percent..].strip_prefix("%(")?;
        let (field, tail) = field_start.split_once(")s")?;
        if !matches!(field, "title" | "id" | "uploader" | "uploader_id" | "channel" | "channel_id"
            | "artist" | "album" | "track" | "upload_date" | "release_date" | "playlist_title"
            | "playlist_index" | "extractor" | "extractor_key") { return None; }
        stem = tail;
    }
    Some((directory, name.to_owned()))
}

// Restricted POSIX-style quoting, as used by yt-dlp configurations. Reject
// escape sequences (except literal backslashes inside POSIX single quotes),
// multiline quotes, control characters and unusual syntax
// instead of approximating them. Comments only outside quotes.
fn tokenize_line(line: &str) -> Option<Vec<String>> {
    let mut tokens = Vec::new();
    let mut token = String::new();
    let mut started = false;
    let mut quote = None;
    for ch in line.chars() {
        if quote.is_none() && ch == '#' { break; }
        if (ch == '\\' && quote != Some('\'')) || (ch.is_control() && ch != '\t') { return None; }
        if let Some(delimiter) = quote {
            if ch == delimiter { quote = None; } else { token.push(ch); }
            continue;
        }
        match ch {
            '\'' | '"' => { quote = Some(ch); started = true; }
            ' ' | '\t' => {
                if started { tokens.push(std::mem::take(&mut token)); started = false; }
            }
            _ => { token.push(ch); started = true; }
        }
    }
    if quote.is_some() { return None; }
    if started { tokens.push(token); }
    Some(tokens)
}
