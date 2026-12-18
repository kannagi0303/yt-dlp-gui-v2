//! Native Host Gallery process/XMP lifecycle. Download arguments, event parsing
//! and canonical XMP mapping are shared with desktop; browser framing/ZIP is not.

use std::{
    io::{BufRead, BufReader, Read, Write},
    process::Stdio,
    path::{Path, PathBuf},
    sync::{
        atomic::{AtomicBool, Ordering},
        mpsc,
    },
    thread,
};

use crate::{
    infrastructure::gallery_canonical_metadata::map_gallery_artifact_metadata,
    infrastructure::{
        gallery_dl::{
            GALLERY_POST_COMPLETED_MARKER, GalleryDlMetadataEvent, PreparedGalleryDlDownload,
            parse_gallery_dl_download_event,
        },
        gallery_xmp::write_gallery_xmp,
        spawn_tracked_child,
    },
};

enum GalleryProducerEvent {
    Media(GalleryDlMetadataEvent),
    PostCompleted,
}

// Keep framed stdout on its owning thread while the existing producer and
// XMP worker report verified media counts. No estimated percentage.
pub(super) fn stream_gallery_download(
    prepared: PreparedGalleryDlDownload,
    cancelled: &AtomicBool,
    private_root: &Path,
    writer: &mut impl Write,
) -> Result<(Vec<PathBuf>, usize), String> {
    let (tx, rx) = mpsc::channel();
    let trace = crate::infrastructure::operation_diagnostics::current_trace();
    thread::scope(|scope| {
        let worker = scope.spawn(move || {
            let _trace = crate::infrastructure::operation_diagnostics::enter(&trace);
            run_gallery_download(prepared, cancelled, Some(private_root), tx)
        });
        let mut response_error = None;
        for (count, posts, date) in rx {
            if response_error.is_some() || cancelled.load(Ordering::Acquire) { continue; }
            if let Err(error) = super::write_response(&mut *writer, &super::NativeResponse {
                ok: true, message: "gallery-dl media downloaded",
                data: Some(serde_json::json!({"event":"progress", "backend":"g",
                    "galleryMediaCount": count, "galleryPostCount": posts, "galleryDate": date})),
            }) {
                response_error = Some(error);
                cancelled.store(true, Ordering::Release);
                crate::infrastructure::force_cleanup_tracked_processes();
            }
        }
        let result = worker.join().map_err(|_| "Gallery download worker panicked.".to_owned())?;
        if let Some(error) = response_error { return Err(error); }
        result
    })
}

fn run_gallery_download(
    mut prepared: PreparedGalleryDlDownload,
    cancelled: &AtomicBool,
    private_root: Option<&Path>,
    progress: mpsc::Sender<(usize, usize, Option<String>)>,
) -> Result<(Vec<PathBuf>, usize), String> {
    let mut diagnostic = crate::infrastructure::operation_diagnostics::OperationSpan::start(
        "host.gallery.download",
        serde_json::json!({"command": crate::infrastructure::operation_diagnostics::command_context(&prepared.command)}),
    );
    prepared
        .command
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());
    let (mut child, mut tracked) = spawn_tracked_child(&mut prepared.command, "gallery-dl browser post download")
        .map_err(|error| format!("Could not start gallery-dl: {error}"))?;
    // Cover cancellation between the caller's initial check and registration.
    if cancelled.load(Ordering::Acquire) {
        crate::infrastructure::force_cleanup_tracked_processes();
    }
    let stdout = child.stdout.take().expect("piped gallery-dl stdout");
    let mut stderr = child.stderr.take().expect("piped gallery-dl stderr");

    let (status, stdout_result, metadata_result, stderr_result) = thread::scope(|scope| {
        // Keep pipe reads independent of XMP writes without retaining the whole
        // gallery in memory. On errors/cancellation still drain the process pipes.
        let (tx, rx) = mpsc::sync_channel::<GalleryProducerEvent>(16);
        let trace = crate::infrastructure::operation_diagnostics::current_trace();
        let metadata_worker = scope.spawn(move || -> Result<(Vec<PathBuf>, usize), String> {
            let _scope = crate::infrastructure::operation_diagnostics::enter(&trace);
            let mut paths = Vec::new();
            let mut observed = std::collections::HashMap::new();
            let mut first_error = None;
            let mut posts = 0;
            let mut date = None;
            for event in rx {
                if cancelled.load(Ordering::Acquire) {
                    break;
                }
                let mut event = match event {
                    GalleryProducerEvent::Media(event) => event,
                    GalleryProducerEvent::PostCompleted => {
                        posts += 1;
                        let _ = progress.send((paths.len(), posts, date.clone()));
                        continue;
                    }
                };
                if let Some(root) = private_root {
                    match crate::infrastructure::gallery_workspace::verified_gallery_media(root, &event.artifact.path) {
                        Ok(path) => {
                            match crate::infrastructure::gallery_workspace::register_gallery_event_path(&mut observed, &path, &event.artifact.archive_key) {
                                Ok(true) => {},
                                Ok(false) => continue,
                                Err(error) => { if first_error.is_none() { first_error = Some(error); } continue; }
                            }
                            paths.push(path.clone());
                            event.artifact.path = path;
                        }
                        Err(error) => {
                            if first_error.is_none() { first_error = Some(error); }
                            continue;
                        }
                    }
                }
                let fields = map_gallery_artifact_metadata(&event.metadata, &event.artifact.path);
                if let Err(error) =
                    write_gallery_xmp(&event.artifact.path, &event.artifact.archive_key, &fields)
                {
                    // Match desktop: unsupported images are skipped by the writer;
                    // write failures warn without changing download success policy.
                    eprintln!(
                        "[gallery-dl] XMP post-processing warning for {}: {error}",
                        event.artifact.path.display()
                    );
                }
                if let Some(value) = fields.created_at.as_deref() {
                    date = Some(value.chars().take(10).collect::<String>());
                }
                let _ = progress.send((paths.len(), posts, date.clone()));
            }
            first_error.map_or(Ok((paths, posts)), Err)
        });
        let stdout_reader = scope.spawn(move || -> Result<(), String> {
            let mut reader = BufReader::new(stdout);
            let mut raw_line = Vec::new();
            let mut first_error = None;
            loop {
                raw_line.clear();
                if reader
                    .read_until(b'\n', &mut raw_line)
                    .map_err(|error| format!("Could not read gallery-dl output: {error}"))?
                    == 0
                {
                    break;
                }
                let line = String::from_utf8_lossy(&raw_line);
                let event = if line.trim() == GALLERY_POST_COMPLETED_MARKER {
                    Some(Ok(GalleryProducerEvent::PostCompleted))
                } else {
                    parse_gallery_dl_download_event(&line).map(|event| event.map(GalleryProducerEvent::Media))
                };
                match event {
                    Some(Ok(event)) => {
                        if tx.send(event).is_err()
                            && !cancelled.load(Ordering::Acquire)
                            && first_error.is_none()
                        {
                            first_error =
                                Some("gallery-dl XMP worker stopped unexpectedly.".to_owned());
                        }
                    }
                    Some(Err(error)) if first_error.is_none() => first_error = Some(error),
                    _ => {}
                }
            }
            first_error.map_or(Ok(()), Err)
        });
        let stderr_reader = scope.spawn(move || -> Result<String, String> {
            let mut tail = Vec::new();
            let mut buffer = [0_u8; 4096];
            loop {
                let count = stderr
                    .read(&mut buffer)
                    .map_err(|error| format!("Could not read gallery-dl errors: {error}"))?;
                if count == 0 {
                    break;
                }
                tail.extend_from_slice(&buffer[..count]);
                if tail.len() > 16 * 1024 {
                    tail.drain(..tail.len() - 16 * 1024);
                }
            }
            Ok(String::from_utf8_lossy(&tail).trim().to_owned())
        });
        let status = crate::infrastructure::process_guard::wait_tracked_child(&mut child);
        if status.is_err() {
            crate::infrastructure::terminate_process_tree(child.id());
            let _ = child.kill();
            let _ = child.wait();
        }
        (
            status,
            stdout_reader.join(),
            metadata_worker.join(),
            stderr_reader.join(),
        )
    });

    let tree_complete = tracked.finish();
    if cancelled.load(Ordering::Acquire) {
        diagnostic.finish("cancelled", serde_json::json!({}));
        return Ok((Vec::new(), 0));
    }
    if !tree_complete { return Err("Could not confirm gallery-dl download process tree completion".into()); }
    let status = status.map_err(|error| format!("Could not wait for gallery-dl: {error}"))?;
    crate::infrastructure::operation_diagnostics::record(
        "tool.exit",
        serde_json::json!({"exitCode": status.code(), "success": status.success()}),
    );
    let stderr_detail =
        stderr_result.map_err(|_| "gallery-dl error reader stopped unexpectedly.".to_owned())??;
    if !status.success() {
        let detail = if stderr_detail.is_empty() {
            format!("process exited with {status}")
        } else {
            stderr_detail.chars().take(4096).collect()
        };
        diagnostic.finish("failed", serde_json::json!({"exitCode":status.code(),"reason":crate::infrastructure::operation_diagnostics::failure_reason(&detail)}));
        return Err(format!("gallery-dl download failed: {detail}"));
    }
    stdout_result.map_err(|_| "gallery-dl output reader stopped unexpectedly.".to_owned())??;
    let paths = metadata_result.map_err(|_| "gallery-dl XMP worker stopped unexpectedly.".to_owned())??;
    crate::infrastructure::passive_gallery_maintenance::schedule_after_use(Path::new(prepared.command.get_program()));
    diagnostic.finish("success", serde_json::json!({"exitCode": status.code()}));
    Ok(paths)
}
