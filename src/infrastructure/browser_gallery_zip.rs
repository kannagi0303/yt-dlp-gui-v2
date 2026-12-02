//! Native gallery-dl ZIP output. A separate staging directory isolates the
//! post from existing downloads. XMP is embedded before this module packs media.
//! Only the completed ZIP is published to the V2 destination.

use std::{
    fs::{self, File, OpenOptions},
    io::{Read, Write},
    path::{Path, PathBuf},
    sync::atomic::{AtomicBool, Ordering},
    time::{SystemTime, UNIX_EPOCH},
};

use zip::{CompressionMethod, ZipWriter, write::SimpleFileOptions};
use crate::infrastructure::{
    download_workspace::{DownloadWorkspace, DELIVERY_CANCELLED},
    gallery_workspace::gallery_files,
    yaml_store::read_yaml_file,
};

pub(super) struct GalleryZipWorkspace {
    workspace: DownloadWorkspace,
    media: PathBuf,
}

impl GalleryZipWorkspace {
    pub(super) fn new(root: &Path, destination: &Path) -> Result<Self, String> {
        let workspace = DownloadWorkspace::create_gallery_zip(root, destination)?;
        let media = workspace.path().join("gallery");
        fs::create_dir(&media)
            .map_err(|error| format!("Could not create gallery ZIP workspace: {error}"))?;
        Ok(Self { workspace, media })
    }

    pub(super) fn path(&self) -> &Path { &self.media }
}

fn safe_archive_name(title: &str) -> String {
    let name: String = title
        .chars()
        .filter(|c| !c.is_control() && !"\\/:*?\"<>|".contains(*c))
        .take(72)
        .collect();
    let name = name.trim().trim_matches('.');
    if name.is_empty() {
        "gallery".to_owned()
    } else {
        name.to_owned()
    }
}

pub(super) fn pack_gallery_directory(
    staging: &GalleryZipWorkspace,
    reported: &[PathBuf],
    title: &str,
    cancelled: &AtomicBool,
) -> Result<PathBuf, String> {
    // Collect before opening the ZIP; do not accidentally archive the ZIP itself.
    let (files, directories) = gallery_files(staging.path(), cancelled)?;
    if reported.is_empty() || reported.iter().any(|path| files.binary_search(path).is_err()) {
        return Err("Gallery completion events do not match the actual ZIP inventory.".to_owned());
    }
    staging.workspace.record_media_inventory("packing_gallery", reported, &files, None)?;
    let nonce = SystemTime::now().duration_since(UNIX_EPOCH)
        .map_err(|error| format!("Could not generate gallery ZIP name: {error}"))?.as_nanos();
    let archive_name = format!("{}-{nonce}.zip", safe_archive_name(title));
    let temporary_zip = staging.workspace.path().join(&archive_name);
    let output = OpenOptions::new().write(true).create_new(true).open(&temporary_zip)
        .map_err(|error| format!("Could not create gallery ZIP: {error}"))?;
    let mut zip = ZipWriter::new(output);
    let options = SimpleFileOptions::default()
        .compression_method(CompressionMethod::Stored)
        .large_file(true);
    for path in &files {
        if cancelled.load(Ordering::Acquire) {
            return Err(DELIVERY_CANCELLED.to_owned());
        }
        let relative = path
            .strip_prefix(staging.path())
            .map_err(|error| format!("Invalid gallery ZIP entry path: {error}"))?;
        let entry_name = relative.to_string_lossy().replace('\\', "/");
        zip.start_file(entry_name, options)
            .map_err(|error| format!("Could not add entry to gallery ZIP: {error}"))?;
        let mut source = File::open(path)
            .map_err(|error| format!("Could not open gallery ZIP entry: {error}"))?;
        let expected_len = source.metadata().map_err(|e| e.to_string())?.len();
        let mut copied = 0u64;
        // Check cancellation throughout a large individual file, not only
        // between files. On an error retain the workspace and raw media;
        // no partial ZIP is published to the download folder.
        let mut buffer = [0u8; 128 * 1024];
        loop {
            if cancelled.load(Ordering::Acquire) {
                return Err(DELIVERY_CANCELLED.to_owned());
            }
            let count = source
                .read(&mut buffer)
                .map_err(|error| format!("Could not read gallery ZIP entry: {error}"))?;
            if count == 0 {
                break;
            }
            copied += count as u64;
            zip.write_all(&buffer[..count])
                .map_err(|error| format!("Could not write gallery ZIP entry: {error}"))?;
        }
        if copied != expected_len || source.metadata().map_err(|e| e.to_string())?.len() != expected_len {
            return Err(format!("Gallery media changed during ZIP creation: {}", path.display()));
        }
    }
    let output = zip.finish()
        .map_err(|error| format!("Could not finish gallery ZIP: {error}"))?;
    output.sync_all().map_err(|error| format!("Could not sync gallery ZIP: {error}"))?;
    drop(output);
    // Do not publish an archive if the observed media set changed while packing.
    let (current_files, _) = gallery_files(staging.path(), cancelled)?;
    if current_files != files { return Err("Gallery ZIP inventory changed during packing.".to_owned()); }
    staging.workspace.record_media_inventory("packed_gallery", reported, &files, Some(&temporary_zip))?;
    if cancelled.load(Ordering::Acquire) { return Err(DELIVERY_CANCELLED.to_owned()); }
    let sources = [temporary_zip];
    let delivered = staging.workspace.deliver_media_artifacts_keep_both(
        &sources, &sources, false, cancelled,
        |path| path.file_name().map(|name| name.to_os_string()).ok_or("Missing ZIP name.".to_owned()),
    )?;
    // Keep raw downloads until the archive is committed and journaled. If
    // the final snapshot failed, retain them for future recovery. Remove
    // only observed files/dirs, never an unexpected tree recursively.
    let record = staging.workspace.path().join("workspace.yaml");
    let journal = read_yaml_file::<serde_yaml::Value>(&record);
    if journal.as_ref().and_then(|value| value.get("state")).and_then(|value| value.as_str()) == Some("delivered") {
        let cleanup = (|| -> std::io::Result<()> {
            for file in &files { fs::remove_file(file)?; }
            for directory in directories.iter().rev() { fs::remove_dir(directory)?; }
            let mut entries = fs::read_dir(staging.workspace.path())?;
            let only_record = entries.next().is_some_and(|entry| entry.is_ok_and(|entry| entry.path() == record))
                && entries.next().is_none();
            if only_record {
                fs::remove_file(&record)?;
                fs::remove_dir(staging.workspace.path())?;
            }
            Ok(())
        })();
        if let Err(error) = cleanup { eprintln!("[gallery ZIP] Committed; cleanup incomplete: {error}"); }
    }
    Ok(PathBuf::from(delivered))
}
