//! Nested gallery publication, preserving extractor layout and existing media.
use super::*;

// Gallery is a collection of extractor-named files, not a single media stem.
// Keep the relative hierarchy, reuse only byte-identical existing files, and
// never let XMP processing or a collision overwrite a user's existing media.
impl DownloadWorkspace {
    pub(crate) fn deliver_gallery_files(
        &self, root: &Path, reported: &[PathBuf], cancel: &AtomicBool,
        mut committed: impl FnMut(&Path, &Path),
    ) -> Result<String, String> {
        use crate::infrastructure::gallery_workspace::{gallery_files, verified_gallery_media};
        if root != self.path.join("gallery").as_path() { return Err("Invalid gallery delivery root.".to_owned()); }
        let (files, directories) = gallery_files(root, cancel)?;
        if reported.is_empty() || reported.iter().any(|p| files.binary_search(p).is_err()) {
            return Err("Gallery completion events do not match the actual inventory.".to_owned());
        }
        let mut records = Vec::with_capacity(files.len());
        for source in &files {
            let relative = source.strip_prefix(root).map_err(|e| e.to_string())?;
            records.push(ArtifactRecord { source: source.clone(), destination: self.destination.join(relative),
                primary: reported.contains(source), reused_existing: None, state: ArtifactState::Pending, publication: None });
        }
        self.record_artifacts("ready_to_deliver", &records)?;
        let _delivery_lock = lock_media_delivery()?;
        fs::create_dir_all(&self.destination).map_err(|e| e.to_string())?;
        if !plain_cache_directory(&self.destination) { return Err("Unsafe gallery destination directory.".to_owned()); }
        let canonical_destination = fs::canonicalize(&self.destination).map_err(|e| e.to_string())?;
        let canonical_workspace = fs::canonicalize(&self.path).map_err(|e| e.to_string())?;
        if canonical_destination.starts_with(&canonical_workspace) {
            return Err("Gallery destination is inside its workspace.".to_owned());
        }
        // Reserve every native name before allocating alternatives, so a.jpg
        // cannot steal the actual a (2).jpg produced by the same extractor.
        let reserved: HashSet<_> = records.iter().map(|r| r.destination.to_string_lossy().to_lowercase()).collect();
        let mut chosen = HashSet::new();
        for record in &mut records {
            let relative = record.source.strip_prefix(root).map_err(|e| e.to_string())?;
            let parent = relative.parent().ok_or("Missing gallery relative parent.")?;
            let directory = ensure_gallery_destination_parent(&self.destination, parent)?;
            let name = relative.file_name().and_then(|s| s.to_str()).ok_or("Invalid gallery output name.")?;
            let (target, identical) = choose_gallery_file_target(&record.source, &directory, name, &reserved, &chosen, cancel)?;
            chosen.insert(target.to_string_lossy().to_lowercase());
            record.destination = target;
            record.reused_existing = Some(identical);
        }
        self.record_artifacts("ready_to_deliver", &records)?;
        let total = records.len();
        for index in 0..total {
            if cancel.load(Ordering::Acquire) { return Err(partial_error(DELIVERY_CANCELLED, index, total)); }
            records[index].state = ArtifactState::Publishing;
            self.record_artifacts("delivering", &records).map_err(|e| partial_error(&e, index, total))?;
            let source = records[index].source.clone();
            let target = records[index].destination.clone();
            verified_gallery_media(root, &source).map_err(|e| partial_error(&e, index, total))?;
            let relative_parent = target.parent().and_then(|p| p.strip_prefix(&self.destination).ok())
                .ok_or("Invalid gallery destination parent.")?;
            ensure_gallery_destination_parent(&self.destination, relative_parent).map_err(|e| partial_error(&e, index, total))?;
            if records[index].reused_existing == Some(true) {
                if !gallery_files_equal(&source, &target, cancel).map_err(|e| partial_error(&e, index, total))? {
                    return Err(partial_error("Existing gallery file changed before delivery.", index, total));
                }
                // A reused target was not published by this task. Do not
                // manufacture rename evidence for a content comparison.
            } else {
                publish_without_overwrite_observed(&source, &target, true, cancel, |candidate| {
                    records[index].publication = PublicationEvidence::capture(candidate);
                    self.record_artifacts("delivering", &records)
                }).map_err(|e| partial_error(&e, index, total))?;
            }
            committed(&source, &target);
            records[index].state = ArtifactState::Committed;
            if let Err(e) = self.record_artifacts(if index + 1 == total { "delivered" } else { "delivering" }, &records) {
                if index + 1 == total {
                    eprintln!("[gallery] All outputs committed, final journal failed: {e}");
                    return Ok(self.destination.display().to_string());
                }
                return Err(partial_error(&e, index + 1, total));
            }
        }
        let cleanup = (|| -> std::io::Result<()> {
            for record in &records {
                match fs::remove_file(&record.source) {
                    Ok(()) => {}, Err(e) if e.kind() == ErrorKind::NotFound => {}, Err(e) => return Err(e),
                }
            }
            for directory in directories.iter().rev() { fs::remove_dir(directory)?; }
            let mut entries = fs::read_dir(&self.path)?;
            let only_record = entries.next().is_some_and(|e| e.is_ok_and(|e| e.file_name() == RECORD_NAME)) && entries.next().is_none();
            if only_record { fs::remove_file(self.path.join(RECORD_NAME))?; fs::remove_dir(&self.path)?; }
            Ok(())
        })();
        if let Err(e) = cleanup { eprintln!("[gallery] Committed; cleanup incomplete: {e}"); }
        Ok(self.destination.display().to_string())
    }
}

fn ensure_gallery_destination_parent(root: &Path, relative: &Path) -> Result<PathBuf, String> {
    if !plain_cache_directory(root) { return Err("Unsafe gallery destination root.".to_owned()); }
    let mut current = root.to_path_buf();
    for component in relative.components() {
        let std::path::Component::Normal(name) = component else { return Err("Invalid gallery destination component.".to_owned()); };
        current.push(name);
        match fs::create_dir(&current) {
            Ok(()) => {}, Err(e) if e.kind() == ErrorKind::AlreadyExists => {}, Err(e) => return Err(e.to_string()),
        }
        if !plain_cache_directory(&current) { return Err(format!("Unsafe gallery destination parent: {}", current.display())); }
    }
    Ok(current)
}

fn choose_gallery_file_target(source: &Path, directory: &Path, name: &str,
    reserved: &HashSet<String>, chosen: &HashSet<String>, cancel: &AtomicBool) -> Result<(PathBuf, bool), String> {
    validate_destination_name(name)?;
    let original = Path::new(name);
    let stem = original.file_stem().and_then(|s| s.to_str()).ok_or("Invalid gallery filename.")?;
    let suffix = &name[stem.len()..];
    for ordinal in 1..=10_000 {
        if cancel.load(Ordering::Acquire) { return Err(DELIVERY_CANCELLED.to_owned()); }
        let candidate = if ordinal == 1 { name.to_owned() } else { format!("{stem} ({ordinal}){suffix}") };
        validate_destination_name(&candidate)?;
        let path = directory.join(candidate);
        let key = path.to_string_lossy().to_lowercase();
        if chosen.contains(&key) || (ordinal != 1 && reserved.contains(&key)) { continue; }
        match fs::symlink_metadata(&path) {
            Ok(m) if m.is_file() && !cache_metadata_is_link(&m) => {
                if gallery_files_equal(source, &path, cancel)? { return Ok((path, true)); }
            }
            Ok(_) => {},
            Err(e) if e.kind() == ErrorKind::NotFound => return Ok((path, false)),
            Err(e) => return Err(e.to_string()),
        }
    }
    Err("Could not find a free gallery filename.".to_owned())
}

fn gallery_files_equal(source: &Path, target: &Path, cancel: &AtomicBool) -> Result<bool, String> {
    use std::io::Read;
    let a = fs::symlink_metadata(source).map_err(|e| e.to_string())?;
    let b = fs::symlink_metadata(target).map_err(|e| e.to_string())?;
    if !a.is_file() || !b.is_file() || cache_metadata_is_link(&a) || cache_metadata_is_link(&b) || a.len() != b.len() { return Ok(false); }
    let mut left = fs::File::open(source).map_err(|e| e.to_string())?;
    let mut right = fs::File::open(target).map_err(|e| e.to_string())?;
    let mut remaining = a.len();
    let mut l = vec![0u8; 128 * 1024];
    let mut r = vec![0u8; 128 * 1024];
    while remaining > 0 {
        if cancel.load(Ordering::Acquire) { return Err(DELIVERY_CANCELLED.to_owned()); }
        let count = remaining.min(l.len() as u64) as usize;
        left.read_exact(&mut l[..count]).map_err(|e| e.to_string())?;
        right.read_exact(&mut r[..count]).map_err(|e| e.to_string())?;
        if l[..count] != r[..count] { return Ok(false); }
        remaining -= count as u64;
    }
    Ok(left.metadata().map_err(|e| e.to_string())?.len() == a.len() && right.metadata().map_err(|e| e.to_string())?.len() == b.len())
}
