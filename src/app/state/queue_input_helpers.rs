use super::*;

pub(super) fn read_clipboard_text() -> Option<String> {
    let mut clipboard = arboard::Clipboard::new().ok()?;
    clipboard.get_text().ok()
}

pub(super) fn extract_monitored_youtube_url(text: &str) -> Option<String> {
    text.split_whitespace()
        .map(|candidate| {
            candidate
                .trim_matches(|ch: char| {
                    matches!(
                        ch,
                        '"' | '\''
                            | '`'
                            | '<'
                            | '>'
                            | '('
                            | ')'
                            | '['
                            | ']'
                            | '{'
                            | '}'
                            | '\u{ff0c}'
                            | '\u{3002}'
                            | '\u{3001}'
                            | '\u{ff1b}'
                            | ';'
                            | '\u{ff1a}'
                            | ':'
                            | ','
                    )
                })
                .to_owned()
        })
        .filter(|candidate| !candidate.is_empty())
        .find_map(|candidate| normalize_monitored_youtube_url(&candidate))
}

pub(super) fn normalize_monitored_youtube_url(candidate: &str) -> Option<String> {
    let lowered = candidate.to_ascii_lowercase();
    if !(lowered.contains("youtube.com") || lowered.contains("youtu.be")) {
        return None;
    }

    if lowered.starts_with("http://") || lowered.starts_with("https://") {
        Some(candidate.to_owned())
    } else if lowered.starts_with("www.youtube.com")
        || lowered.starts_with("m.youtube.com")
        || lowered.starts_with("youtube.com")
        || lowered.starts_with("youtu.be")
    {
        Some(format!("https://{candidate}"))
    } else {
        None
    }
}

pub(super) fn canonical_queue_source_key(url: &str) -> String {
    let trimmed = url.trim();
    if let Some(video_id) = youtube_video_id(trimmed) {
        return format!("youtube:video:{video_id}");
    }
    trimmed.to_ascii_lowercase()
}

pub(super) fn youtube_video_id(url: &str) -> Option<String> {
    let trimmed = url.trim();
    let lowered = trimmed.to_ascii_lowercase();

    if lowered.contains("youtu.be/") {
        let (_, tail) = trimmed.split_once("youtu.be/")?;
        let id = tail
            .split(['?', '&', '#', '/'])
            .next()
            .map(str::trim)
            .filter(|value| !value.is_empty())?;
        return Some(id.to_owned());
    }

    if lowered.contains("youtube.com/watch") || lowered.contains("m.youtube.com/watch") {
        let (_, tail) = trimmed.split_once("v=")?;
        let id = tail
            .split(['&', '#', '?', '/'])
            .next()
            .map(str::trim)
            .filter(|value| !value.is_empty())?;
        return Some(id.to_owned());
    }

    None
}

pub(super) fn should_retry_analyze_with_cookies(error: &str) -> bool {
    let normalized = error.to_ascii_lowercase();
    normalized.contains("sign in to confirm you're not a bot")
        || normalized.contains("sign in to confirm you")
        || normalized.contains("use --cookies-from-browser")
        || normalized.contains("use --cookies for the authentication")
}

pub(super) fn normalize_export_target_path(path: &str, default_extension: Option<&str>) -> String {
    let trimmed = path.trim();
    let mut target = PathBuf::from(trimmed);
    let has_extension = target
        .extension()
        .and_then(|value| value.to_str())
        .is_some_and(|value| !value.trim().is_empty());
    if !has_extension {
        if let Some(extension) = default_extension.filter(|value| !value.trim().is_empty()) {
            target.set_extension(extension);
        }
    }
    target.display().to_string()
}

pub(super) fn normalized_export_extension(value: &str) -> Option<String> {
    let trimmed = value.trim().trim_start_matches('.').to_ascii_lowercase();
    if trimmed.is_empty() {
        None
    } else {
        Some(trimmed)
    }
}

pub(super) fn normal_download_base_name(value: &str) -> String {
    let value = value.trim().trim_start_matches(['.', ' ']);
    if value.is_empty() {
        return String::new();
    }

    let path = Path::new(value);
    let is_output_container = path
        .extension()
        .and_then(|extension| extension.to_str())
        .and_then(DownloadContainerPreference::from_extension)
        .is_some();
    if !is_output_container {
        return value.to_owned();
    }

    path.file_stem()
        .and_then(|stem| stem.to_str())
        .unwrap_or(value)
        .to_owned()
}

pub(super) fn normal_download_default_extension(
    merge_container: Option<&str>,
    is_muxed_video: bool,
    video_ext: &str,
    audio_ext: &str,
) -> String {
    crate::domain::default_download_container_extension(
        merge_container,
        is_muxed_video,
        video_ext,
        audio_ext,
    )
}

pub(super) fn normalized_origin_save_target(
    path: &Path,
    default_extension: &str,
) -> Result<(String, String, String), String> {
    let mut path = path.to_path_buf();
    if path
        .extension()
        .and_then(|value| value.to_str())
        .is_none_or(|value| value.trim().is_empty())
    {
        path.set_extension(default_extension.trim().trim_start_matches('.'));
    }
    let parent = path
        .parent()
        .filter(|value| !value.as_os_str().is_empty())
        .ok_or_else(|| "The selected output file has no parent folder.".to_owned())?;
    let file_name = path
        .file_name()
        .and_then(|value| value.to_str())
        .map(sanitize_file_name_for_windows)
        .filter(|value| !value.trim().is_empty())
        .ok_or_else(|| "The selected output file name is empty.".to_owned())?;
    let extension = Path::new(&file_name)
        .extension()
        .and_then(|value| value.to_str())
        .and_then(normalized_export_extension)
        .ok_or_else(|| "The selected output file has no extension.".to_owned())?;
    let base_name = normal_download_base_name(&file_name);
    if base_name.trim().is_empty() {
        return Err("The selected output file name is empty.".to_owned());
    }

    Ok((parent.display().to_string(), base_name, extension))
}

pub(super) fn validate_export_extension(
    kind: DownloadTargetKind,
    extension: &str,
) -> Result<(), String> {
    let valid = match kind {
        DownloadTargetKind::Video => matches!(extension, "mkv" | "mp4" | "webm" | "mov" | "flv"),
        DownloadTargetKind::Audio => {
            matches!(
                extension,
                "opus" | "aac" | "m4a" | "mp3" | "vorbis" | "alac" | "flac" | "wav"
            )
        }
        DownloadTargetKind::Subtitle => {
            matches!(
                extension,
                "srt"
                    | "vtt"
                    | "ass"
                    | "ssa"
                    | "lrc"
                    | "ttml"
                    | "dfxp"
                    | "srv1"
                    | "srv2"
                    | "srv3"
                    | "json3"
            )
        }
        DownloadTargetKind::Normal => true,
    };
    if valid {
        Ok(())
    } else {
        Err(match kind {
            DownloadTargetKind::Video => "Could not determine the video file extension.".to_owned(),
            DownloadTargetKind::Audio => "Could not determine the audio file extension.".to_owned(),
            DownloadTargetKind::Subtitle => {
                "Could not determine the subtitle file extension.".to_owned()
            }
            DownloadTargetKind::Normal => String::new(),
        })
    }
}

pub(super) fn flat_music_entries_from_url(
    tool_paths: ToolPaths,
    source: &str,
    use_cookies: bool,
    untitled_task: &str,
    imported_template: &str,
) -> Result<Vec<PlaylistEntrySeed>, String> {
    let passive = crate::infrastructure::passive_use_events::UseScope::begin();
    let mut command = tool_paths.prepare_batch_add_command(source, use_cookies)?;
    command
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .stdin(Stdio::null());

    let (mut child, mut use_access) = crate::infrastructure::yt_dlp_use_access::ManagedYtDlpChildUse::spawn_json_lines(&mut command, "yt-dlp music flat import")
        .map_err(|error| format!("Could not start yt-dlp music flat import: {error}"))?;

    let (Some(stdout), Some(mut stderr)) = (child.stdout.take(), child.stderr.take()) else {
        terminate_child_process(&mut child);
        let _ = child.wait();
        return Err("Could not capture yt-dlp music flat output pipes.".to_owned());
    };
    // Drain stderr concurrently: an error-heavy playlist must not fill a pipe
    // while the parent waits on stdout or child exit.
    let stderr_reader = match thread::Builder::new().spawn(move || {
        let mut bytes = Vec::new();
        let complete = stderr.read_to_end(&mut bytes).is_ok();
        (String::from_utf8_lossy(&bytes).into_owned(), complete)
    }) {
        Ok(reader) => reader,
        Err(error) => {
            drop(stdout);
            terminate_child_process(&mut child);
            use_access.finish(child.wait().is_ok());
            return Err(format!("Could not start yt-dlp music flat stderr reader: {error}"));
        }
    };
    let mut reader = BufReader::new(stdout);
    let mut line = String::new();
    let mut seeds = Vec::new();

    loop {
        line.clear();
        let read = match reader.read_line(&mut line) {
            Ok(read) => read,
            Err(error) => {
                terminate_child_process(&mut child);
                drop(reader);
                let exited = child.wait().is_ok();
                let drained = stderr_reader.join().is_ok_and(|(_, complete)| complete);
                use_access.finish(exited && drained);
                return Err(format!("Could not read yt-dlp music flat output: {error}"));
            }
        };
        if read == 0 {
            break;
        }
        let raw = line.trim();
        if raw.is_empty() {
            continue;
        }
        let Ok(entry) = serde_json::from_str::<Value>(raw) else {
            use_access.invalidate_json_observation();
            continue;
        };
        use_access.observe_json(&entry);
        if let Some(mut seed) =
            playlist_entry_seed_from_json(&entry, untitled_task, imported_template)
        {
            if let Some(thumbnail_url) = select_largest_thumbnail_url(&entry) {
                seed.thumbnail_url = thumbnail_url;
                seed.thumbnail_hint = "Thumbnail preview".to_owned();
            }
            seeds.push(seed);
        }
    }

    drop(reader);
    let status = crate::infrastructure::process_guard::wait_tracked_child(&mut child);
    if status.is_err() {
        terminate_child_process(&mut child);
        let _ = child.wait();
    }
    let (stderr_text, stderr_complete) = stderr_reader.join().unwrap_or_default();
    use_access.finish_successful(status.is_ok() && stderr_complete,
        status.as_ref().is_ok_and(|status| status.success()) && !seeds.is_empty());
    let status = status.map_err(|error| format!("Could not wait for yt-dlp music flat import: {error}"))?;
    if !status.success() && seeds.is_empty() {
        let detail = stderr_text.trim();
        return Err(if detail.is_empty() {
            format!(
                "yt-dlp music flat import failed: exit code {:?}",
                status.code()
            )
        } else {
            format!("yt-dlp music flat import failed: {detail}")
        });
    }
    if seeds.is_empty() {
        return Err("yt-dlp did not return any music list entries.".to_owned());
    }
    passive.complete(true);
    Ok(seeds)
}
