use super::*;
use crate::infrastructure::async_http::{self, ClientOptions};
use crate::infrastructure::download_workspace::{DownloadWorkspace, workspace_metadata_name};
use crate::app::download_worker::{reap_failed_download_child, wait_download_child};

pub(super) fn run_music_download_worker(
    mut tool_paths: ToolPaths,
    mut job: MusicDownloadJob,
    tx: Sender<MusicDownloadEvent>,
    child_handle: Arc<Mutex<Option<Child>>>,
    cancel_requested: Arc<AtomicBool>,
) {
    let passive = crate::infrastructure::passive_use_events::UseScope::begin();
    if !job.choice.save_mode.splits_chapters()
        && job.choice.embed_cover
        && !job.cover_path.as_ref().is_some_and(|path| path.is_file())
    {
        job.cover_path = ensure_music_download_cover_path(&job, &tool_paths);
    }
    let has_cover =
        job.choice.embed_cover && job.cover_path.as_ref().is_some_and(|path| path.is_file());
    let config_admission = tool_paths.snapshot_managed_download_config();
    let online_target_available = config_admission.is_ok() && job.choice.target_format().is_some_and(|format| {
        job.cache_media_path.as_ref().is_some_and(|path| {
            !music_cache_source_matches_target(format, path, &job.source_acodec)
        }) && online_music_target_source_available(&tool_paths, &job, format)
    });
    let source_kind = if music_download_requires_online_download(job.choice) {
        MusicDownloadSourceKind::YtDlpDownload
    } else {
        match job.cache_media_path.as_ref() {
            Some(path) if music_cache_can_be_copied_for_choice(job.choice, path, has_cover) => {
                MusicDownloadSourceKind::CacheCopy
            }
            Some(_) if online_target_available => MusicDownloadSourceKind::YtDlpOnlineTarget,
            Some(_) => MusicDownloadSourceKind::CacheConvert,
            None => MusicDownloadSourceKind::YtDlpDownload,
        }
    };

    let result = (|| -> Result<(String, bool), String> {
        if cancel_requested.load(Ordering::Relaxed) {
            return Err(DOWNLOAD_CANCELLED_MESSAGE.to_owned());
        }
        // The UI lookup is not a lease. Revalidate only when using local
        // audio, and keep its generation stable through the export.
        let _cache_read = if matches!(source_kind, MusicDownloadSourceKind::CacheCopy | MusicDownloadSourceKind::CacheConvert) {
            let media = job.cache_media_path.as_ref().ok_or("Missing Music cache source.")?;
            let (guard, manifest) = crate::app::music_cache_io::lock_completed_music_cache(media)?;
            if !manifest.matches_stream(&job.source_url, &job.source_ext, &job.source_format_id, &job.source_acodec) {
                return Err("Music cache source changed before export.".to_owned());
            }
            Some(guard)
        } else { None };
        // Cached sources are owned by the playback cache, not the export.
        // A private export attempt may read them but must never move them.
        if matches!(source_kind, MusicDownloadSourceKind::YtDlpOnlineTarget | MusicDownloadSourceKind::YtDlpDownload) {
            config_admission?;
        } else if let Err(reason) = &config_admission {
            eprintln!("[music-download] Using local cache without online format probe: {reason}");
        }
        let workspace = Some(DownloadWorkspace::create_media(&tool_paths.effective_cache_root(), &job.output_dir)?);
        if let Some(workspace) = workspace.as_ref() {
            job.output_dir = workspace.path().to_path_buf();
        }
        let work = (|| -> Result<(String, bool), String> {
            let (path_text, chapters_split) = match source_kind {
                MusicDownloadSourceKind::CacheCopy => copy_music_cache_output(&job, tx.clone(), &cancel_requested, workspace.as_ref()).map(|path| (path, false)),
                MusicDownloadSourceKind::CacheConvert => convert_music_cache_output(
                    &tool_paths, &job, tx.clone(), &child_handle, &cancel_requested, workspace.as_ref()).map(|path| (path, false)),
                MusicDownloadSourceKind::YtDlpOnlineTarget | MusicDownloadSourceKind::YtDlpDownload =>
                    download_music_output_with_yt_dlp(&tool_paths, &job, source_kind, tx.clone(), &child_handle, &cancel_requested, workspace.as_ref()),
            }?;
            // The managed split path has already delivered both the chapter
            // folder and full-track artifacts before returning a directory.
            if job.choice.save_mode.splits_chapters() && chapters_split {
                return Ok((path_text, chapters_split));
            }
            if cancel_requested.load(Ordering::Relaxed) {
                return Err(DOWNLOAD_CANCELLED_MESSAGE.to_owned());
            }
            let output = PathBuf::from(&path_text);
            if let Some(workspace) = workspace.as_ref() {
                record_music_private_output(workspace, &output, "post_processing")?;
            }
            // Preserve the old no-chapter fallback (yt-dlp's tags/cover,
            // without the separate full-track album metadata pass).
            let output = if job.choice.save_mode.splits_chapters() {
                output
            } else {
                match ensure_music_download_album_metadata_written(
                    &tool_paths, &job, output.clone(), source_kind, &tx, &child_handle, &cancel_requested, workspace.as_ref(),
                ) {
                    Ok(path) => path,
                    Err(error) => return Err(error),
                }
            };
            if let Some(workspace) = workspace.as_ref() {
                let primary = workspace.verified_media_source(&output)?;
                let primaries = vec![primary];
                let actual = workspace.discover_media_artifacts(&primaries, false)?;
                return workspace.deliver_media_artifacts_keep_both(&primaries, &actual, false, &cancel_requested, |source| {
                    Ok(workspace_metadata_name(source, workspace.id())?.into())
                }).map(|path| (path, false));
            }
            Ok((output.display().to_string(), false))
        })();
        work.map_err(|error| {
            if let Some(workspace) = workspace.as_ref() {
                eprintln!("[music-download] Workspace retained at {}: {error}", workspace.path().display());
                if error != DOWNLOAD_CANCELLED_MESSAGE {
                    return format!("{error} Workspace retained at {}", workspace.path().display());
                }
            }
            error
        })
    })();

    let chapters_split = result
        .as_ref()
        .is_ok_and(|(_, split)| *split);
    let success = result.is_ok();
    let delivered = tx.send(MusicDownloadEvent::Finished {
        item_id: job.item_id,
        workflow_id: job.workflow_id,
        source_kind,
        split_chapters_requested: job.choice.save_mode.splits_chapters(),
        chapters_split,
        result: result.map(|(path, _)| path),
    }).is_ok();
    passive.complete(success && delivered && !cancel_requested.load(Ordering::Acquire));
}

pub(super) fn ensure_music_download_cover_path(job: &MusicDownloadJob, tools: &ToolPaths) -> Option<PathBuf> {
    if let Some(path) = job.cover_path.as_ref().filter(|path| path.is_file()) {
        return Some(path.clone());
    }
    let dir = job.cover_cache_dir.as_ref()?;
    let url = job.thumbnail_url.trim();
    let cached = first_music_cover_file_in_dir(dir);
    if url.is_empty() {
        return cached;
    }
    if cached.is_some() && cached_music_cover_source_matches(dir, url) {
        return cached;
    }
    // The detached flat-cover caller already holds this gate; export takes
    // it only for the actual cover-cache operation (no nested tool probes).
    let Ok(_cache_access) = crate::infrastructure::app_instance_registry::try_child_cache_access() else {
        return cached;
    };
    download_music_cover_to_dir(url, dir, &tools.proxy_url, tools.no_check_certificates).ok().or(cached)
}

fn existing_music_cover_directory(dir: &Path) -> bool {
    let Some(parent) = dir.parent() else { return false; };
    let audio_root = if parent.file_name() == Some(std::ffi::OsStr::new("covers")) {
        let Some(root) = parent.parent() else { return false; }; root
    } else { parent };
    crate::app::music_cache_io::existing_music_cache_directory(audio_root, dir)
}

pub(super) fn first_music_cover_file_in_dir(dir: &Path) -> Option<PathBuf> {
    if !existing_music_cover_directory(dir) { return None; }
    [
        "cover.jpg",
        "cover.jpeg",
        "cover.png",
        "cover.webp",
        "cover.img",
    ]
    .into_iter()
    .map(|name| dir.join(name))
    .find(|path| fs::symlink_metadata(path).is_ok_and(|meta| meta.is_file() && meta.len() > 0
        && !crate::infrastructure::runtime_paths::cache_metadata_is_link(&meta)))
}

pub(super) fn music_cover_source_url_path(dir: &Path) -> PathBuf {
    dir.join("source_url.txt")
}

pub(super) fn cached_music_cover_source_matches(dir: &Path, url: &str) -> bool {
    if !existing_music_cover_directory(dir) { return false; }
    let path = music_cover_source_url_path(dir);
    if crate::app::music_cache_io::regular_music_cache_length(&path).is_none() { return false; }
    fs::read_to_string(path)
        .map(|value| value.trim() == url.trim())
        .unwrap_or(false)
}

pub(super) fn download_music_cover_to_dir(url: &str, dir: &Path, proxy_url: &str, no_check_certificates: bool) -> Result<PathBuf, String> {
    use crate::app::music_cache_io::{prepare_music_cache_directory, lock_music_cache_writer, verify_music_cache_file};
    use crate::infrastructure::yaml_store::write_bytes_atomically;
    let audio_root = dir.parent().and_then(Path::parent).ok_or("Missing flat cover cache root.")?;
    prepare_music_cache_directory(audio_root, dir)?;
    let _writer = lock_music_cache_writer(dir, "cover")?;
    let names = ["cover.jpg", "cover.jpeg", "cover.png", "cover.webp", "cover.img"];
    let marker = music_cover_source_url_path(dir);
    verify_music_cache_file(&marker)?;
    for name in names {
        verify_music_cache_file(&dir.join(name))?;
    }
    // Recheck under the key lock; another worker may have finished while we waited.
    if cached_music_cover_source_matches(dir, url) {
        if let Some(path) = first_music_cover_file_in_dir(dir).filter(|path| fs::metadata(path).is_ok_and(|meta| meta.len() > 0)) {
            return Ok(path);
        }
    }
    let mut options = ClientOptions::new("yt-dlp-gui-v2 music cover");
    options.proxy_url = Some(proxy_url);
    options.danger_accept_invalid_certs = no_check_certificates;
    let client = async_http::build_client(options)?;
    let data = async_http::block_on(async_http::get_bytes(&client, url, [], Some(12 * 1024 * 1024)))
        .map_err(|error| format!("Could not download music cover cache: {error}"))?;
    if data.is_empty() {
        return Err("Downloaded music cover cache is empty.".to_owned());
    }
    let extension = music_cover_extension_from_bytes(&data);
    let path = dir.join(format!("cover.{extension}"));
    // Invalidate the URL marker first. If a later write fails, never claim
    // that the old URL still identifies the new image. Keep the old image
    // until the replacement is completely written and published.
    match fs::remove_file(&marker) {
        Ok(()) => {},
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => {},
        Err(e) => return Err(format!("Could not invalidate cover source marker: {e}")),
    }
    write_bytes_atomically(&path, &data)?;
    for name in names {
        let old = dir.join(name);
        if old == path { continue; }
        match fs::remove_file(&old) {
            Ok(()) => {},
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => {},
            Err(e) => return Err(format!("Could not retire previous cover {}: {e}", old.display())),
        }
    }
    write_bytes_atomically(&marker, url.as_bytes())?;
    Ok(path)
}

pub(super) fn music_cover_extension_from_bytes(data: &[u8]) -> &'static str {
    if data.starts_with(&[0xFF, 0xD8, 0xFF]) {
        "jpg"
    } else if data.starts_with(b"\x89PNG\r\n\x1A\n") {
        "png"
    } else if data.len() >= 12 && &data[0..4] == b"RIFF" && &data[8..12] == b"WEBP" {
        "webp"
    } else {
        "img"
    }
}

pub(super) fn send_music_tool_command_finished(
    tx: &Sender<MusicDownloadEvent>,
    job: &MusicDownloadJob,
    source_kind: MusicDownloadSourceKind,
    tool: &str,
    action: &str,
    command_line: String,
    success: bool,
) {
    let _ = tx.send(MusicDownloadEvent::ToolCommandFinished {
        item_id: job.item_id,
        workflow_id: job.workflow_id,
        source_kind,
        tool: tool.to_owned(),
        action: action.to_owned(),
        command_line,
        success,
    });
}

pub(super) fn ensure_music_download_requested_extension(
    tool_paths: &ToolPaths,
    job: &MusicDownloadJob,
    output_path: PathBuf,
    source_kind: MusicDownloadSourceKind,
    tx: &Sender<MusicDownloadEvent>,
    child_handle: &Arc<Mutex<Option<Child>>>,
    cancel_requested: &Arc<AtomicBool>,
    workspace: Option<&DownloadWorkspace>,
) -> Result<PathBuf, String> {
    let Some(target_format) = job.choice.target_format() else {
        return Ok(output_path);
    };
    let current_ext = output_path
        .extension()
        .and_then(|value| value.to_str())
        .unwrap_or_default();
    if current_ext.eq_ignore_ascii_case(target_format.extension()) {
        return Ok(output_path);
    }
    // yt-dlp should normally return the requested extension, but some extract-audio
    // paths can leave a nearby container behind. Keep this pass generic so cached
    // and direct music downloads still honor the user-facing format choice.
    let ffmpeg = resolve_tool_path(&tool_paths.ffmpeg);
    if !ffmpeg.is_file() || !output_path.is_file() {
        if workspace.is_some() {
            return Err("Requested music format needs FFmpeg and a valid source file.".to_owned());
        }
        return Ok(output_path);
    }
    let target_path = if workspace.is_some() {
        output_path.with_extension(target_format.extension())
    } else { unique_music_output_path(&job.output_dir, &job.title, target_format.extension()) };
    let converted_path = if workspace.is_some() {
        output_path.with_extension(format!("extension-pass.{}", target_format.extension()))
    } else { target_path.clone() };
    if let Some(workspace) = workspace {
        workspace.begin_post_process(&output_path)?;
        ensure_music_private_target_absent(&converted_path)?;
        ensure_music_private_target_absent(&target_path)?;
    }
    let mut command = Command::new(&ffmpeg);
    crate::infrastructure::runtime_paths::configure_external_tool_temp(
        &mut command,
        &tool_paths.effective_cache_root(),
    )?;
    configure_background_command(&mut command);
    command.arg("-y").arg("-i").arg(&output_path).args(
        resolve_music_audio_export_plan(
            target_format,
            &probe_music_audio_source_profile(tool_paths, &output_path, &job.source_acodec, workspace),
        )
        .ffmpeg_args,
    );
    if job.choice.write_tags {
        append_music_metadata_args(&mut command, job);
    }
    command.arg(&converted_path);
    let command_line = format_process_command_line(&command);
    command
        .stdout(Stdio::null())
        .stderr(Stdio::piped())
        .stdin(Stdio::null());
    let output = match run_music_post_pass(&mut command, child_handle, cancel_requested, workspace) {
        Ok(output) => output,
        Err(error) => {
            send_music_tool_command_finished(
                tx,
                job,
                source_kind,
                "ffmpeg",
                "extension pass",
                command_line,
                false,
            );
            return Err(error);
        }
    };
    if cancel_requested.load(Ordering::Relaxed) {
        send_music_tool_command_finished(tx, job, source_kind, "ffmpeg", "post process", command_line, false);
        return Err(DOWNLOAD_CANCELLED_MESSAGE.to_owned());
    }
    if !output.status.success() {
        send_music_tool_command_finished(
            tx,
            job,
            source_kind,
            "ffmpeg",
            "extension pass",
            command_line.clone(),
            false,
        );
        let _ = fs::remove_file(&converted_path);
        let detail = String::from_utf8_lossy(&output.stderr)
            .lines()
            .rev()
            .find(|line| !line.trim().is_empty())
            .unwrap_or("unknown FFmpeg error")
            .to_owned();
        return Err(format!("FFmpeg music output pass failed: {detail}"));
    }
    if let Some(workspace) = workspace {
        workspace.finish_post_process(&output_path, &converted_path, &target_path, cancel_requested)?;
        record_music_private_output(workspace, &target_path, "post_processed")?;
    } else {
        let _ = fs::remove_file(&output_path);
    }
    send_music_tool_command_finished(tx, job, source_kind, "ffmpeg", "extension pass", command_line, true);
    Ok(target_path)
}

pub(super) fn ensure_music_download_cover_embedded(
    tool_paths: &ToolPaths,
    job: &MusicDownloadJob,
    output_path: PathBuf,
    source_kind: MusicDownloadSourceKind,
    tx: &Sender<MusicDownloadEvent>,
    child_handle: &Arc<Mutex<Option<Child>>>,
    cancel_requested: &Arc<AtomicBool>,
    workspace: Option<&DownloadWorkspace>,
) -> Result<PathBuf, String> {
    if !job.choice.embed_cover || !music_output_path_supports_embedded_cover(&output_path) {
        return Ok(output_path);
    }
    let Some(cover_path) = job.cover_path.as_ref().filter(|path| path.is_file()) else {
        return Ok(output_path);
    };
    let ffmpeg = resolve_tool_path(&tool_paths.ffmpeg);
    if !ffmpeg.is_file() || !output_path.is_file() {
        return Ok(output_path);
    }
    let extension = output_path
        .extension()
        .and_then(|value| value.to_str())
        .unwrap_or("m4a");
    let temp_path = output_path.with_extension(format!("cover-pass.{extension}"));
    if let Some(workspace) = workspace {
        workspace.begin_post_process(&output_path)?;
        ensure_music_private_target_absent(&temp_path)?;
    }
    let mut command = Command::new(&ffmpeg);
    crate::infrastructure::runtime_paths::configure_external_tool_temp(
        &mut command,
        &tool_paths.effective_cache_root(),
    )?;
    configure_background_command(&mut command);
    command
        .arg("-y")
        .arg("-i")
        .arg(&output_path)
        .arg("-i")
        .arg(cover_path)
        .args(["-map", "0:a:0", "-map", "1:v:0", "-c:a", "copy"])
        .args([
            "-c:v",
            "mjpeg",
            "-disposition:v:0",
            "attached_pic",
            "-metadata:s:v",
            "title=Album cover",
            "-metadata:s:v",
            "comment=Cover (front)",
        ]);
    if job.choice.write_tags {
        append_music_metadata_args(&mut command, job);
    }
    command.arg(&temp_path);
    let command_line = format_process_command_line(&command);
    command
        .stdout(Stdio::null())
        .stderr(Stdio::piped())
        .stdin(Stdio::null());
    let output = match run_music_post_pass(&mut command, child_handle, cancel_requested, workspace) {
        Ok(output) => output,
        Err(error) => {
            send_music_tool_command_finished(
                tx,
                job,
                source_kind,
                "ffmpeg",
                "embed cover",
                command_line,
                false,
            );
            return Err(error);
        }
    };
    if cancel_requested.load(Ordering::Relaxed) {
        send_music_tool_command_finished(tx, job, source_kind, "ffmpeg", "post process", command_line, false);
        return Err(DOWNLOAD_CANCELLED_MESSAGE.to_owned());
    }
    if !output.status.success() {
        send_music_tool_command_finished(
            tx,
            job,
            source_kind,
            "ffmpeg",
            "embed cover",
            command_line.clone(),
            false,
        );
        let _ = fs::remove_file(&temp_path);
        let detail = String::from_utf8_lossy(&output.stderr)
            .lines()
            .rev()
            .find(|line| !line.trim().is_empty())
            .unwrap_or("unknown FFmpeg error")
            .to_owned();
        return Err(format!("FFmpeg cover embed pass failed: {detail}"));
    }
    if let Some(workspace) = workspace {
        workspace.finish_post_process(&output_path, &temp_path, &output_path, cancel_requested)?;
        record_music_private_output(workspace, &output_path, "post_processed")?;
    } else {
        fs::remove_file(&output_path).map_err(|error| {
            format!("Could not replace music output after cover embed pass: {error}")
        })?;
        fs::rename(&temp_path, &output_path)
            .map_err(|error| format!("Could not move music output after cover embed pass: {error}"))?;
    }
    send_music_tool_command_finished(
        tx,
        job,
        source_kind,
        "ffmpeg",
        "embed cover",
        command_line,
        true,
    );
    Ok(output_path)
}

pub(super) fn ensure_music_download_album_metadata_written(
    tool_paths: &ToolPaths,
    job: &MusicDownloadJob,
    output_path: PathBuf,
    source_kind: MusicDownloadSourceKind,
    tx: &Sender<MusicDownloadEvent>,
    child_handle: &Arc<Mutex<Option<Child>>>,
    cancel_requested: &Arc<AtomicBool>,
    workspace: Option<&DownloadWorkspace>,
) -> Result<PathBuf, String> {
    if !job.choice.write_tags {
        return Ok(output_path);
    }
    if matches!(
        source_kind,
        MusicDownloadSourceKind::YtDlpDownload | MusicDownloadSourceKind::YtDlpOnlineTarget
    ) && job.album_title.trim().is_empty()
    {
        return Ok(output_path);
    }
    let ffmpeg = resolve_tool_path(&tool_paths.ffmpeg);
    if !ffmpeg.is_file() || !output_path.is_file() {
        return Ok(output_path);
    }
    let extension = output_path
        .extension()
        .and_then(|value| value.to_str())
        .unwrap_or("m4a");
    let temp_path = output_path.with_extension(format!("metadata-pass.{extension}"));
    if let Some(workspace) = workspace {
        workspace.begin_post_process(&output_path)?;
        ensure_music_private_target_absent(&temp_path)?;
    }
    let mut command = Command::new(&ffmpeg);
    crate::infrastructure::runtime_paths::configure_external_tool_temp(
        &mut command,
        &tool_paths.effective_cache_root(),
    )?;
    configure_background_command(&mut command);
    command
        .arg("-y")
        .arg("-i")
        .arg(&output_path)
        .args(["-map", "0", "-c", "copy"]);
    append_music_metadata_args(&mut command, job);
    command.arg(&temp_path);
    let command_line = format_process_command_line(&command);
    command
        .stdout(Stdio::null())
        .stderr(Stdio::piped())
        .stdin(Stdio::null());
    let output = match run_music_post_pass(&mut command, child_handle, cancel_requested, workspace) {
        Ok(output) => output,
        Err(error) => {
            send_music_tool_command_finished(
                tx,
                job,
                source_kind,
                "ffmpeg",
                "write metadata",
                command_line,
                false,
            );
            return Err(error);
        }
    };
    if cancel_requested.load(Ordering::Relaxed) {
        send_music_tool_command_finished(tx, job, source_kind, "ffmpeg", "post process", command_line, false);
        return Err(DOWNLOAD_CANCELLED_MESSAGE.to_owned());
    }
    if !output.status.success() {
        send_music_tool_command_finished(
            tx,
            job,
            source_kind,
            "ffmpeg",
            "write metadata",
            command_line.clone(),
            false,
        );
        let _ = fs::remove_file(&temp_path);
        let detail = String::from_utf8_lossy(&output.stderr)
            .lines()
            .rev()
            .find(|line| !line.trim().is_empty())
            .unwrap_or("unknown FFmpeg error")
            .to_owned();
        return Err(format!("FFmpeg album metadata pass failed: {detail}"));
    }
    if let Some(workspace) = workspace {
        workspace.finish_post_process(&output_path, &temp_path, &output_path, cancel_requested)?;
        record_music_private_output(workspace, &output_path, "post_processed")?;
    } else {
        fs::remove_file(&output_path)
            .map_err(|error| format!("Could not replace music output after metadata pass: {error}"))?;
        fs::rename(&temp_path, &output_path)
            .map_err(|error| format!("Could not move music output after metadata pass: {error}"))?;
    }
    send_music_tool_command_finished(
        tx,
        job,
        source_kind,
        "ffmpeg",
        "write metadata",
        command_line,
        true,
    );
    Ok(output_path)
}

pub(super) fn copy_music_cache_output(
    job: &MusicDownloadJob,
    tx: Sender<MusicDownloadEvent>,
    cancel_requested: &Arc<AtomicBool>,
    workspace: Option<&DownloadWorkspace>,
) -> Result<String, String> {
    let Some(source) = job.cache_media_path.as_ref() else {
        return Err("Music cache file is missing.".to_owned());
    };
    fs::create_dir_all(&job.output_dir)
        .map_err(|error| format!("Could not create music download folder: {error}"))?;
    let output_extension = music_output_extension_for_choice(job.choice, source);
    let workspace = workspace.ok_or("Music export requires a private workspace.")?;
    let output_path = music_workspace_output_path(workspace, &job.title, &output_extension)?;
    let _ = tx.send(MusicDownloadEvent::Progress {
        item_id: job.item_id,
        workflow_id: job.workflow_id,
        percent: 5.0,
    });
    if cancel_requested.load(Ordering::Relaxed) {
        return Err(DOWNLOAD_CANCELLED_MESSAGE.to_owned());
    }
    workspace.stage_existing_media(source, &output_path, cancel_requested)?;
    let _ = tx.send(MusicDownloadEvent::Progress {
        item_id: job.item_id,
        workflow_id: job.workflow_id,
        percent: 100.0,
    });
    Ok(output_path.display().to_string())
}

pub(super) fn convert_music_cache_output(
    tool_paths: &ToolPaths,
    job: &MusicDownloadJob,
    tx: Sender<MusicDownloadEvent>,
    child_handle: &Arc<Mutex<Option<Child>>>,
    cancel_requested: &Arc<AtomicBool>,
    workspace: Option<&DownloadWorkspace>,
) -> Result<String, String> {
    let Some(source) = job.cache_media_path.as_ref() else {
        return Err("Music cache file is missing.".to_owned());
    };
    fs::create_dir_all(&job.output_dir)
        .map_err(|error| format!("Could not create music download folder: {error}"))?;
    let output_extension = music_output_extension_for_choice(job.choice, source);
    let workspace = workspace.ok_or("Music export requires a private workspace.")?;
    let output_path = music_workspace_output_path(workspace, &job.title, &output_extension)?;
    ensure_music_private_target_absent(&output_path)?;
    let ffmpeg = resolve_tool_path(&tool_paths.ffmpeg);
    if !ffmpeg.is_file() {
        return Err(format!(
            "ffmpeg.exe was not found: {}. Install FFmpeg from Options first.",
            ffmpeg.display()
        ));
    }

    let mut command = Command::new(&ffmpeg);
    crate::infrastructure::runtime_paths::configure_external_tool_temp(
        &mut command,
        &tool_paths.effective_cache_root(),
    )?;
    configure_background_command(&mut command);
    command.arg("-y").arg("-i").arg(source);
    let has_cover = job.choice.embed_cover
        && job.cover_path.as_ref().is_some_and(|path| path.is_file())
        && music_extension_supports_embedded_cover(
            output_path
                .extension()
                .and_then(|value| value.to_str())
                .unwrap_or_default(),
        );
    if has_cover {
        if let Some(cover) = job.cover_path.as_ref() {
            command.arg("-i").arg(cover);
        }
    }
    command.args(["-map", "0:a:0"]);
    if has_cover {
        command.args(["-map", "1:v:0"]);
    }
    let source_profile = probe_music_audio_source_profile(tool_paths, source, &job.source_acodec, Some(workspace));
    let audio_args = if let Some(target_format) = job.choice.target_format() {
        resolve_music_audio_export_plan(target_format, &source_profile).ffmpeg_args
    } else {
        vec!["-c:a".to_owned(), "copy".to_owned()]
    };
    command.args(audio_args);
    if has_cover {
        command.args([
            "-c:v",
            "mjpeg",
            "-disposition:v:0",
            "attached_pic",
            "-metadata:s:v",
            "title=Album cover",
            "-metadata:s:v",
            "comment=Cover (front)",
        ]);
    }
    if job.choice.write_tags {
        append_music_metadata_args(&mut command, job);
    }
    command.arg(&output_path);
    let command_line = format_process_command_line(&command);
    command
        .stdout(Stdio::null())
        .stderr(Stdio::piped())
        .stdin(Stdio::null());

    let _ = tx.send(MusicDownloadEvent::Progress {
        item_id: job.item_id,
        workflow_id: job.workflow_id,
        percent: 10.0,
    });
    let result = run_music_post_pass(&mut command, child_handle, cancel_requested, Some(workspace)).and_then(|output| {
        if !output.status.success() {
            let detail = String::from_utf8_lossy(&output.stderr).lines().rev()
                .find(|line| !line.trim().is_empty()).map(ToOwned::to_owned)
                .unwrap_or_else(|| format!("exit code {:?}", output.status.code()));
            return Err(format!("FFmpeg music conversion failed: {detail}"));
        }
        if !fs::metadata(&output_path).is_ok_and(|m| m.is_file() && m.len() > 0) {
            return Err("FFmpeg did not produce a nonempty music output.".to_owned());
        }
        Ok(output_path.display().to_string())
    });
    send_music_tool_command_finished(&tx, job, MusicDownloadSourceKind::CacheConvert,
        "ffmpeg", "convert", command_line, result.is_ok());
    if result.as_ref().is_err_and(|error| error == DOWNLOAD_CANCELLED_MESSAGE) {
        // This is an exclusively owned export path, not the playback cache.
        let _ = fs::remove_file(&output_path);
    }
    result
}

pub(super) fn download_music_output_with_yt_dlp(
    tool_paths: &ToolPaths,
    job: &MusicDownloadJob,
    source_kind: MusicDownloadSourceKind,
    tx: Sender<MusicDownloadEvent>,
    child_handle: &Arc<Mutex<Option<Child>>>,
    cancel_requested: &Arc<AtomicBool>,
    workspace: Option<&DownloadWorkspace>,
) -> Result<(String, bool), String> {
    let prepared = tool_paths.prepare_music_audio_download_command(
        &job.source_url,
        &job.output_dir,
        job.choice
            .target_format()
            .map(MusicDownloadFormat::yt_dlp_audio_format),
        job.choice.format_selector(),
        job.choice.embed_cover,
        job.choice.write_tags,
        job.choice.save_mode.splits_chapters(),
        job.use_cookies,
        workspace,
    )?;
    println!(
        "[music-download] output: {}",
        prepared.output_path.display()
    );
    println!("[music-download] command: {}", prepared.command_line);
    let PreparedDownload {
        mut command,
        output_path,
        command_line,
    } = prepared;

    let (mut child, use_access) = crate::infrastructure::yt_dlp_use_access::ManagedYtDlpChildUse::spawn_for_task(&mut command, "yt-dlp music cache/download", workspace)
        .map_err(|error| format!("Could not start yt-dlp music download: {error}"))?;


    let stdout = child.stdout.take();
    let stderr = child.stderr.take();
    *child_handle.lock().unwrap_or_else(|error| error.into_inner()) = Some(child);

    let item_id = job.item_id;
    let workflow_id = job.workflow_id;
    let stdout_handle = match stdout.map(|stdout| {
        let tx = tx.clone();
        thread::Builder::new().spawn(move || read_music_yt_dlp_stream(stdout, item_id, workflow_id, tx))
    }).transpose() {
        Ok(handle) => handle,
        Err(error) => {
            drop(stderr);
            use_access.finish(reap_failed_download_child(child_handle));
            let _ = tx.send(MusicDownloadEvent::ToolCommandFinished {
                item_id, workflow_id, source_kind, tool: "yt-dlp".to_owned(),
                action: "download".to_owned(), command_line, success: false,
            });
            return Err(format!("Could not start yt-dlp music stdout reader: {error}"));
        }
    };
    let stderr_handle = match stderr.map(|stderr| {
        let tx = tx.clone();
        thread::Builder::new().spawn(move || read_music_yt_dlp_stream(stderr, item_id, workflow_id, tx))
    }).transpose() {
        Ok(handle) => handle,
        Err(error) => {
            let exited = reap_failed_download_child(child_handle);
            let _ = join_music_reader(stdout_handle, "yt-dlp stdout");
            use_access.finish(exited);
            let _ = tx.send(MusicDownloadEvent::ToolCommandFinished {
                item_id, workflow_id, source_kind, tool: "yt-dlp".to_owned(),
                action: "download".to_owned(), command_line, success: false,
            });
            return Err(format!("Could not start yt-dlp music stderr reader: {error}"));
        }
    };

    let status = wait_download_child(child_handle, cancel_requested);
    let exit_confirmed = matches!(&status, Some(Ok(_)))
        || (matches!(&status, Some(Err(_))) && reap_failed_download_child(child_handle));
    let stdout_lines = join_music_reader(stdout_handle, "yt-dlp stdout");
    let stderr_lines = join_music_reader(stderr_handle, "yt-dlp stderr");
    let tree_complete = use_access.finish_successful(
        exit_confirmed,
        stdout_lines.is_ok() && stderr_lines.is_ok()
            && matches!(&status, Some(Ok(status)) if status.success()) && !cancel_requested.load(Ordering::Acquire),
    );

    if cancel_requested.load(Ordering::Relaxed) {
        let _ = tx.send(MusicDownloadEvent::ToolCommandFinished {
            item_id: job.item_id,
            workflow_id: job.workflow_id,
            source_kind,
            tool: "yt-dlp".to_owned(),
            action: "download".to_owned(),
            command_line: command_line.clone(),
            success: false,
        });
        return Err(DOWNLOAD_CANCELLED_MESSAGE.to_owned());
    }

    if !tree_complete { return Err("Could not confirm yt-dlp music producer tree completion".into()); }
    let stdout_lines = stdout_lines?;
    let stderr_lines = stderr_lines?;
    let lines: Vec<String> = stdout_lines.iter().chain(&stderr_lines).cloned().collect();
    match status {
        Some(Ok(status)) if status.success() => {
            // Tool exit and pipe completion are distinct from delivery.
            let _ = tx.send(MusicDownloadEvent::ToolCommandFinished {
                item_id: job.item_id,
                workflow_id: job.workflow_id,
                source_kind,
                tool: "yt-dlp".to_owned(),
                action: "download".to_owned(),
                command_line: command_line.clone(),
                success: true,
            });
            let mut confirmed_primaries = None;
            if let Some(workspace) = workspace.filter(|_| job.choice.save_mode.splits_chapters()) {
                let primaries = workspace.confirm_yt_dlp_media_outputs(&stdout_lines, &stderr_lines)?;
                if primaries.len() != 1 {
                    return Err("Expected one full music primary for chapter export; workspace retained.".to_owned());
                }
                let stem = sanitize_file_name_for_windows(&music_output_stem_for_title(&job.title));
                let folder_name = if stem.trim().is_empty() { "chapters" } else { stem.trim() };
                if let Some(delivered) = workspace.deliver_music_chapters(
                    &primaries, folder_name, cancel_requested,
                )? {
                    return Ok((delivered, true));
                }
                // An empty private chapter directory was removed. Continue
                // through the existing full-track fallback and publication.
                confirmed_primaries = Some(primaries);
            }
            let output_path = if let Some(workspace) = workspace {
                let paths = match confirmed_primaries {
                    Some(paths) => paths,
                    None => workspace.confirm_yt_dlp_media_outputs(&stdout_lines, &stderr_lines)?,
                };
                if paths.len() != 1 {
                    return Err("Expected one full music primary; workspace retained.".to_owned());
                }
                let actual = workspace.discover_media_artifacts(&paths, false)?;
                workspace.record_media_inventory("post_processing", &paths, &actual, paths.first().map(PathBuf::as_path))?;
                paths.into_iter().next().ok_or("Missing music output.")?
            } else {
                reported_music_final_output_path(&lines)
                    .or_else(|| find_latest_music_download_output_for_choice(&job.output_dir, job.choice))
                    .unwrap_or(output_path)
            };

            let output_path = match ensure_music_download_requested_extension(
                &tool_paths,
                job,
                output_path.clone(),
                source_kind,
                &tx,
                child_handle,
                cancel_requested,
                workspace,
            ) {
                Ok(path) => path,
                Err(error) if workspace.is_some() || cancel_requested.load(Ordering::Relaxed) => return Err(error),
                Err(error) => {
                    eprintln!("[music-download] requested extension pass skipped: {error}");
                    output_path
                }
            };
            let output_path = match ensure_music_download_cover_embedded(
                &tool_paths,
                job,
                output_path.clone(),
                source_kind,
                &tx,
                child_handle,
                cancel_requested,
                workspace,
            ) {
                Ok(path) => path,
                Err(error) if workspace.is_some() || cancel_requested.load(Ordering::Relaxed) => return Err(error),
                Err(error) => {
                    eprintln!("[music-download] cover embed pass skipped: {error}");
                    output_path
                }
            };
            let _ = tx.send(MusicDownloadEvent::Progress {
                item_id: job.item_id,
                workflow_id: job.workflow_id,
                percent: 100.0,
            });
            Ok((output_path.display().to_string(), false))
        }
        Some(Ok(status)) => {
            let _ = tx.send(MusicDownloadEvent::ToolCommandFinished {
                item_id: job.item_id,
                workflow_id: job.workflow_id,
                source_kind,
                tool: "yt-dlp".to_owned(),
                action: "download".to_owned(),
                command_line: command_line.clone(),
                success: false,
            });
            let detail = lines
                .iter()
                .rev()
                .find(|line| !line.trim().is_empty())
                .cloned()
                .unwrap_or_else(|| format!("exit code {:?}", status.code()));
            Err(format!("yt-dlp music download failed: {detail}"))
        }
        Some(Err(error)) => {
            let _ = tx.send(MusicDownloadEvent::ToolCommandFinished {
                item_id: job.item_id,
                workflow_id: job.workflow_id,
                source_kind,
                tool: "yt-dlp".to_owned(),
                action: "download".to_owned(),
                command_line: command_line.clone(),
                success: false,
            });
            Err(format!("Could not wait for yt-dlp music download: {error}"))
        }
        None => {
            let _ = tx.send(MusicDownloadEvent::ToolCommandFinished {
                item_id: job.item_id,
                workflow_id: job.workflow_id,
                source_kind,
                tool: "yt-dlp".to_owned(),
                action: "download".to_owned(),
                command_line,
                success: false,
            });
            Err("Could not wait for yt-dlp music download: child process missing".to_owned())
        }
    }
}

pub(super) fn read_music_yt_dlp_stream<R: Read>(
    reader: R,
    item_id: QueueItemId,
    workflow_id: WorkflowRunId,
    tx: Sender<MusicDownloadEvent>,
) -> std::io::Result<Vec<String>> {
    let mut reader = BufReader::new(reader);
    let mut lines = Vec::new();
    let mut pending = Vec::new();
    let mut chunk = [0_u8; 4096];

    loop {
        let bytes_read = match std::io::Read::read(&mut reader, &mut chunk) {
            Ok(size) => size,
            Err(error) if error.kind() == std::io::ErrorKind::Interrupted => continue,
            Err(error) => return Err(error),
        };
        if bytes_read == 0 {
            break;
        }

        for &byte in &chunk[..bytes_read] {
            if matches!(byte, b'\n' | b'\r') {
                process_music_yt_dlp_line(&pending, item_id, workflow_id, &tx, &mut lines);
                pending.clear();
            } else {
                pending.push(byte);
            }
        }
    }

    if !pending.is_empty() {
        process_music_yt_dlp_line(&pending, item_id, workflow_id, &tx, &mut lines);
    }

    Ok(lines)
}

pub(super) fn process_music_yt_dlp_line(
    bytes: &[u8],
    item_id: QueueItemId,
    workflow_id: WorkflowRunId,
    tx: &Sender<MusicDownloadEvent>,
    lines: &mut Vec<String>,
) {
    let line = String::from_utf8_lossy(bytes).trim().to_owned();
    if line.is_empty() {
        return;
    }

    if let Some(percent) = parse_music_yt_dlp_progress_percent(&line) {
        let _ = tx.send(MusicDownloadEvent::Progress {
            item_id,
            workflow_id,
            percent,
        });
    }
    lines.push(line);
}

pub(super) fn parse_music_yt_dlp_progress_percent(line: &str) -> Option<f32> {
    parse_music_progress_template_percent(line).or_else(|| parse_default_download_percent(line))
}

pub(super) fn parse_music_progress_template_percent(line: &str) -> Option<f32> {
    let value = line
        .trim()
        .strip_prefix("[yt-dlp],")?
        .split(',')
        .next()?
        .trim();
    parse_percent_text(value)
}

pub(super) fn parse_default_download_percent(line: &str) -> Option<f32> {
    let body = line.trim().strip_prefix("[download]")?.trim_start();
    if body.starts_with("Destination:") {
        return None;
    }

    body.split_whitespace()
        .find_map(|part| parse_percent_text(part.trim()))
}

pub(super) fn parse_percent_text(value: &str) -> Option<f32> {
    value
        .trim_end_matches('%')
        .trim()
        .parse::<f32>()
        .ok()
        .map(|value| value.clamp(0.0, 100.0))
}

pub(super) fn reported_music_final_output_path(lines: &[String]) -> Option<PathBuf> {
    lines.iter().rev().find_map(|line| {
        let payload = line.trim().strip_prefix(FINAL_OUTPUT_PATH_PREFIX)?.trim();
        let parsed = serde_json::from_str::<String>(payload)
            .unwrap_or_else(|_| payload.trim_matches('"').to_owned());
        let trimmed = parsed.trim();
        (!trimmed.is_empty()).then(|| PathBuf::from(trimmed))
    })
}

fn join_music_reader<T>(handle: Option<thread::JoinHandle<std::io::Result<T>>>, label: &str) -> Result<T, String> {
    handle.ok_or_else(|| format!("Missing {label} pipe."))?
        .join().map_err(|_| format!("{label} reader panicked."))?
        .map_err(|error| format!("Could not read {label} to EOF: {error}"))
}

fn record_music_private_output(workspace: &DownloadWorkspace, output: &Path, state: &'static str) -> Result<(), String> {
    let primary = workspace.verified_media_source(output)?;
    let primaries = vec![primary];
    let actual = workspace.discover_media_artifacts(&primaries, false)?;
    workspace.record_media_inventory(state, &primaries, &actual, Some(output))
}

fn ensure_music_private_target_absent(path: &Path) -> Result<(), String> {
    match fs::symlink_metadata(path) {
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(()),
        Ok(_) => Err(format!("Private post-process target already exists: {}", path.display())),
        Err(error) => Err(format!("Could not inspect post-process target: {error}")),
    }
}

// The same active child slot as download/convert lets the UI stop any
// FFmpeg post-pass. Both pipes must finish and the actual process must exit.
fn run_music_post_pass(
    command: &mut Command,
    child_handle: &Arc<Mutex<Option<Child>>>,
    cancel_requested: &Arc<AtomicBool>,
    workspace: Option<&DownloadWorkspace>,
) -> Result<std::process::Output, String> {
    if cancel_requested.load(Ordering::Relaxed) { return Err(DOWNLOAD_CANCELLED_MESSAGE.to_owned()); }
    command.stdout(Stdio::piped()).stderr(Stdio::piped()).stdin(Stdio::null());
    let (mut child, mut process_guard) = crate::infrastructure::process_guard::spawn_tracked_child_for_task(command, "ffmpeg music post pass", workspace).map_err(|e| e.to_string())?;
    let stdout = child.stdout.take().map(|mut pipe| thread::spawn(move || -> std::io::Result<Vec<u8>> {
        let mut bytes = Vec::new(); pipe.read_to_end(&mut bytes)?; Ok(bytes)
    }));
    let stderr = child.stderr.take().map(|mut pipe| thread::spawn(move || -> std::io::Result<Vec<u8>> {
        let mut bytes = Vec::new(); pipe.read_to_end(&mut bytes)?; Ok(bytes)
    }));
    *child_handle.lock().unwrap_or_else(|error| error.into_inner()) = Some(child);
    let status = wait_download_child(child_handle, cancel_requested);
    let stdout = join_music_reader(stdout, "FFmpeg stdout");
    let stderr = join_music_reader(stderr, "FFmpeg stderr");
    let tree_complete = process_guard.finish();
    if cancel_requested.load(Ordering::Relaxed) { return Err(DOWNLOAD_CANCELLED_MESSAGE.to_owned()); }
    if !tree_complete { return Err("Could not confirm FFmpeg music process tree completion".into()); }
    Ok(std::process::Output {
        status: status.ok_or("Missing FFmpeg child.")?.map_err(|e| e.to_string())?,
        stdout: stdout?, stderr: stderr?,
    })
}

fn music_workspace_output_path(workspace: &DownloadWorkspace, title: &str, extension: &str) -> Result<PathBuf, String> {
    let stem = sanitize_file_name_for_windows(&music_output_stem_for_title(title));
    let stem = if stem.trim().is_empty() { "music" } else { stem.trim() };
    let id = workspace.id();
    Ok(workspace.path().join(format!("{id}__{stem}.{}", extension.trim().trim_start_matches('.'))))
}

pub(super) fn unique_music_output_path(output_dir: &Path, title: &str, extension: &str) -> PathBuf {
    let stem = sanitize_file_name_for_windows(&music_output_stem_for_title(title));
    let base = if stem.trim().is_empty() {
        "music"
    } else {
        stem.trim()
    };
    let extension = extension.trim().trim_start_matches('.');
    let mut path = output_dir.join(format!("{base}.{extension}"));
    if !path.exists() {
        return path;
    }
    for index in 2..10_000 {
        path = output_dir.join(format!("{base} ({index}).{extension}"));
        if !path.exists() {
            return path;
        }
    }
    output_dir.join(format!(
        "{base}.{}.{}",
        unique_timestamp_suffix(),
        extension
    ))
}

pub(super) fn unique_music_chapter_output_dir(output_dir: &Path, title: &str) -> PathBuf {
    let stem = sanitize_file_name_for_windows(&music_output_stem_for_title(title));
    let base = if stem.trim().is_empty() {
        "chapters"
    } else {
        stem.trim()
    };
    let mut path = output_dir.join(base);
    if !path.exists() {
        return path;
    }
    for index in 2..10_000 {
        path = output_dir.join(format!("{base} ({index})"));
        if !path.exists() {
            return path;
        }
    }
    output_dir.join(format!("{base}.{}", unique_timestamp_suffix()))
}

pub(super) fn find_latest_music_download_output_for_choice(
    dir: &Path,
    choice: MusicDownloadChoice,
) -> Option<PathBuf> {
    if let Some(format) = choice.target_format() {
        return find_latest_file_in_dir(dir, format.extension());
    }
    find_latest_music_original_output(dir)
}

pub(super) fn find_latest_music_original_output(dir: &Path) -> Option<PathBuf> {
    const AUDIO_EXTENSIONS: [&str; 10] = [
        "m4a", "webm", "opus", "mp3", "aac", "flac", "wav", "ogg", "oga", "mka",
    ];
    AUDIO_EXTENSIONS
        .into_iter()
        .filter_map(|extension| find_latest_file_in_dir(dir, extension))
        .max_by_key(|path| {
            path.metadata()
                .and_then(|metadata| metadata.modified())
                .ok()
        })
}

pub(super) fn find_latest_file_in_dir(dir: &Path, extension: &str) -> Option<PathBuf> {
    let extension = extension.trim().trim_start_matches('.');
    fs::read_dir(dir)
        .ok()?
        .filter_map(Result::ok)
        .map(|entry| entry.path())
        .filter(|path| path.is_file())
        .filter(|path| {
            path.extension()
                .and_then(|value| value.to_str())
                .is_some_and(|value| value.eq_ignore_ascii_case(extension))
        })
        .max_by_key(|path| fs::metadata(path).and_then(|meta| meta.modified()).ok())
}

pub(super) fn music_output_stem_template_for_title(title: &str) -> String {
    let (artist, title) = split_artist_title(title);
    match artist {
        Some(artist) if !artist.trim().is_empty() => format!("{artist} - {title}"),
        _ => title.to_owned(),
    }
}

pub(super) fn music_output_stem_for_title(title: &str) -> String {
    music_output_stem_template_for_title(title)
}

pub(super) fn split_artist_title(title: &str) -> (Option<String>, String) {
    let trimmed = title.trim();
    if let Some((artist, title)) = trimmed.split_once(" - ") {
        let artist = artist.trim();
        let title = title.trim();
        if !artist.is_empty() && !title.is_empty() {
            return (Some(artist.to_owned()), title.to_owned());
        }
    }
    (None, trimmed.to_owned())
}

pub(super) fn append_music_metadata_args(command: &mut Command, job: &MusicDownloadJob) {
    let (artist, title) = split_artist_title(&job.title);
    if let Some(artist) = artist
        .as_deref()
        .map(str::trim)
        .filter(|value| !value.is_empty())
    {
        command.arg("-metadata").arg(format!("artist={artist}"));
    }
    let title = title.trim();
    if !title.is_empty() {
        command.arg("-metadata").arg(format!("title={title}"));
    }
    let album = job.album_title.trim();
    if !album.is_empty() {
        command.arg("-metadata").arg(format!("album={album}"));
    }
}

pub(super) fn music_download_tool_kind(source_kind: MusicDownloadSourceKind) -> ToolKind {
    match source_kind {
        MusicDownloadSourceKind::CacheCopy => ToolKind::Other("cache".to_owned()),
        MusicDownloadSourceKind::CacheConvert => ToolKind::Ffmpeg,
        MusicDownloadSourceKind::YtDlpOnlineTarget | MusicDownloadSourceKind::YtDlpDownload => {
            ToolKind::YtDlp
        }
    }
}

pub(super) fn music_download_requires_online_download(choice: MusicDownloadChoice) -> bool {
    choice.save_mode.splits_chapters()
}

pub(super) fn music_cache_can_be_copied_for_choice(
    choice: MusicDownloadChoice,
    path: &Path,
    has_cover: bool,
) -> bool {
    if has_cover && music_output_path_supports_embedded_cover(path) {
        return false;
    }
    match choice.target_format() {
        Some(format) => music_download_format_matches_cache(format, path),
        None => true,
    }
}

pub(super) fn music_download_format_matches_cache(
    format: MusicDownloadFormat,
    path: &Path,
) -> bool {
    let Some(ext) = path.extension().and_then(|value| value.to_str()) else {
        return false;
    };
    let ext = ext.trim().trim_start_matches('.');
    ext.eq_ignore_ascii_case(format.extension())
}

pub(super) fn music_output_extension_for_choice(
    choice: MusicDownloadChoice,
    source_path: &Path,
) -> String {
    choice
        .target_format()
        .map(MusicDownloadFormat::extension)
        .or_else(|| {
            source_path
                .extension()
                .and_then(|value| value.to_str())
                .map(|value| value.trim().trim_start_matches('.'))
                .filter(|value| !value.is_empty())
        })
        .unwrap_or("audio")
        .to_owned()
}

pub(super) fn music_output_path_supports_embedded_cover(path: &Path) -> bool {
    path.extension()
        .and_then(|value| value.to_str())
        .is_some_and(music_extension_supports_embedded_cover)
}

pub(super) fn music_extension_supports_embedded_cover(extension: &str) -> bool {
    matches!(
        extension
            .trim()
            .trim_start_matches('.')
            .to_ascii_lowercase()
            .as_str(),
        "mp3" | "m4a" | "flac"
    )
}

pub(super) fn resolve_music_audio_export_plan(
    format: MusicDownloadFormat,
    source: &MusicAudioSourceProfile,
) -> MusicAudioExportPlan {
    // Audio export follows a conservative source-aware model:
    // 1. never re-encode when the source codec already matches the target,
    // 2. prefer the online source selected by yt-dlp when it already exists,
    // 3. only then encode with a preserve-perceived-quality heuristic.
    //
    // The heuristic intentionally avoids exposing bitrate/sample-rate knobs in the UI.
    // It is based on public codec recommendations and listening-test consensus, not on
    // a promise of mathematically lossless output for lossy transcodes.
    if music_source_codec_matches_target_format(format, &source.acodec) {
        return MusicAudioExportPlan {
            ffmpeg_args: vec!["-c:a".to_owned(), "copy".to_owned()],
        };
    }

    MusicAudioExportPlan {
        ffmpeg_args: encode_music_audio_args_for_intent(
            format,
            MusicAudioQualityIntent::PreservePerceivedQuality,
            source,
        ),
    }
}

pub(super) fn encode_music_audio_args_for_intent(
    format: MusicDownloadFormat,
    intent: MusicAudioQualityIntent,
    source: &MusicAudioSourceProfile,
) -> Vec<String> {
    match intent {
        MusicAudioQualityIntent::PreservePerceivedQuality => match format {
            MusicDownloadFormat::Mp3 => vec![
                "-c:a".to_owned(),
                "libmp3lame".to_owned(),
                "-q:a".to_owned(),
                mp3_quality_for_source(source).to_string(),
            ],
            MusicDownloadFormat::M4aAac => vec![
                "-c:a".to_owned(),
                "aac".to_owned(),
                "-b:a".to_owned(),
                format!("{}k", lossy_bitrate_for_source(source, 160, 192, 256, 320)),
            ],
            MusicDownloadFormat::Opus => vec![
                "-c:a".to_owned(),
                "libopus".to_owned(),
                "-b:a".to_owned(),
                format!("{}k", lossy_bitrate_for_source(source, 96, 128, 160, 192)),
            ],
            MusicDownloadFormat::Flac => vec![
                "-c:a".to_owned(),
                "flac".to_owned(),
                "-compression_level".to_owned(),
                "8".to_owned(),
            ],
            MusicDownloadFormat::Wav => {
                vec!["-c:a".to_owned(), "pcm_s16le".to_owned(), "-vn".to_owned()]
            }
        },
    }
}

pub(super) fn mp3_quality_for_source(source: &MusicAudioSourceProfile) -> u8 {
    match source.bitrate_kbps {
        Some(value) if value <= 96 => 5,
        Some(value) if value <= 160 => 3,
        Some(value) if value <= 224 => 2,
        _ => 0,
    }
}

pub(super) fn lossy_bitrate_for_source(
    source: &MusicAudioSourceProfile,
    low: u32,
    mid: u32,
    high: u32,
    max: u32,
) -> u32 {
    let Some(source_bitrate) = source.bitrate_kbps else {
        return high;
    };
    let mono_or_narrowband = source.channels == Some(1)
        || source
            .sample_rate
            .is_some_and(|sample_rate| sample_rate <= 24_000);
    let selected = if source_bitrate <= 96 {
        low
    } else if source_bitrate <= 160 {
        mid
    } else if source_bitrate <= 256 {
        high
    } else {
        max
    };
    if mono_or_narrowband {
        (selected / 2).max(64)
    } else {
        selected
    }
}

pub(super) fn probe_music_audio_source_profile(
    tool_paths: &ToolPaths,
    input_path: &Path,
    fallback_acodec: &str,
    workspace: Option<&DownloadWorkspace>,
) -> MusicAudioSourceProfile {
    let ffmpeg = resolve_tool_path(&tool_paths.ffmpeg);
    let ffprobe = ffprobe_companion_path_for_ffmpeg(&ffmpeg);
    let mut profile = MusicAudioSourceProfile::from_codec(fallback_acodec);
    let Ok(info) =
        probe_media_with_ffprobe(&ffprobe, input_path, &tool_paths.effective_cache_root(), workspace)
    else {
        return profile;
    };
    let Some(audio) = info.audio else {
        return profile;
    };
    if let Some(codec) = audio.codec.filter(|value| !value.trim().is_empty()) {
        profile.acodec = codec;
    }
    profile.bitrate_kbps = audio
        .bitrate_bps
        .map(|value| ((value as f64) / 1000.0).round().max(1.0) as u32);
    profile.sample_rate = audio.sample_rate;
    profile.channels = audio.channels;
    profile
}

pub(super) fn music_cache_source_matches_target(
    format: MusicDownloadFormat,
    path: &Path,
    source_acodec: &str,
) -> bool {
    music_download_format_matches_cache(format, path)
        || music_source_codec_matches_target_format(format, source_acodec)
}

pub(super) fn online_music_target_source_available(
    tool_paths: &ToolPaths,
    job: &MusicDownloadJob,
    format: MusicDownloadFormat,
) -> bool {
    let selector = music_online_target_format_selector(format);
    let Ok(output) = tool_paths.analyze_music_stream_url_with_selector(
        &job.source_url,
        job.use_cookies,
        selector,
    ) else {
        return false;
    };
    let Ok(seed) = music_stream_seed_from_json(&output.json, &job.source_url) else {
        return false;
    };
    music_source_codec_matches_target_format(format, &seed.acodec)
}

pub(super) fn music_source_codec_matches_target_format(
    format: MusicDownloadFormat,
    source_acodec: &str,
) -> bool {
    let normalized = normalize_music_source_codec(source_acodec);
    if normalized.is_empty() || normalized == "none" {
        return false;
    }
    match format {
        MusicDownloadFormat::Mp3 => normalized == "mp3",
        MusicDownloadFormat::M4aAac => normalized == "aac",
        MusicDownloadFormat::Opus => normalized == "opus",
        MusicDownloadFormat::Flac => normalized == "flac",
        MusicDownloadFormat::Wav => normalized.starts_with("pcm_"),
    }
}

pub(super) fn normalize_music_source_codec(source_acodec: &str) -> String {
    let codec = source_acodec.trim().to_ascii_lowercase();
    if codec.starts_with("mp4a") || codec == "aac_latm" {
        "aac".to_owned()
    } else if codec.starts_with("opus") {
        "opus".to_owned()
    } else if codec.starts_with("mp3") || codec == "libmp3lame" {
        "mp3".to_owned()
    } else if codec.starts_with("flac") {
        "flac".to_owned()
    } else {
        codec
    }
}

pub(super) fn unique_timestamp_suffix() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|duration| duration.as_secs())
        .unwrap_or(0)
}

pub(super) fn music_cache_updated_is_fresh(updated_unix_seconds: u64) -> bool {
    crate::infrastructure::audio_cache_policy::audio_cache_timestamp_is_fresh(updated_unix_seconds)
}

pub(super) fn audio_cache_manifest_is_fresh(manifest: &AudioCacheManifestSnapshot) -> bool {
    music_cache_updated_is_fresh(manifest.updated_unix_seconds)
}

pub(super) fn sanitize_music_cache_key(value: &str) -> String {
    let trimmed = value.trim();
    if trimmed.is_empty() {
        return "unknown".to_owned();
    }
    trimmed
        .chars()
        .map(|ch| {
            if ch.is_ascii_alphanumeric() || ch == '-' || ch == '_' {
                ch
            } else {
                '_'
            }
        })
        .collect()
}

pub(super) fn sanitize_music_cache_ext(value: &str) -> String {
    let cleaned = value.trim().trim_start_matches('.');
    if cleaned.is_empty() {
        "bin".to_owned()
    } else {
        cleaned
            .chars()
            .filter(|ch| ch.is_ascii_alphanumeric())
            .collect::<String>()
            .to_ascii_lowercase()
    }
}

pub(super) fn app_portable_root_path() -> PathBuf {
    crate::infrastructure::runtime_paths::application_root()
}

pub(super) fn normalized_path_for_safety(path: &Path) -> PathBuf {
    let absolute = if path.is_absolute() {
        path.to_path_buf()
    } else {
        std::env::current_dir()
            .unwrap_or_else(|_| PathBuf::from("."))
            .join(path)
    };
    absolute.canonicalize().unwrap_or(absolute)
}

pub(super) fn format_byte_size(bytes: u64) -> String {
    const UNITS: [&str; 5] = ["B", "KB", "MB", "GB", "TB"];
    let mut value = bytes as f64;
    let mut unit = 0_usize;
    while value >= 1024.0 && unit + 1 < UNITS.len() {
        value /= 1024.0;
        unit += 1;
    }
    if unit == 0 {
        format!("{} {}", bytes, UNITS[unit])
    } else if value >= 100.0 {
        format!("{value:.0} {}", UNITS[unit])
    } else {
        format!("{value:.1} {}", UNITS[unit])
    }
}
