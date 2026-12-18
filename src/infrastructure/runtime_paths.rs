use std::fs;
use std::io::{Error, ErrorKind, Write};
use std::path::{Path, PathBuf};

/// Stable application root for bundled tools, configuration, caches and updates.
pub(crate) fn application_root() -> PathBuf {
    #[cfg(debug_assertions)]
    {
        return PathBuf::from(env!("YT_DLP_GUI_WORKSPACE_ROOT"));
    }

    #[cfg(not(debug_assertions))]
    std::env::current_exe()
        .ok()
        .and_then(|path| path.parent().map(ToOwned::to_owned))
        .or_else(|| std::env::current_dir().ok())
        .unwrap_or_else(|| PathBuf::from("."))
}

/// Resolve the stored cache directory without depending on its existence or
/// the process working directory. Keep this independent of the active mode so
/// saving Windows/Default mode does not discard the user's configured path.
pub(crate) fn configured_cache_root(configured: &str) -> PathBuf {
    let configured = configured.trim();
    if configured.is_empty() {
        return application_root().join("cache");
    }
    let path = PathBuf::from(configured);
    // Keep invalid syntax intact so initialization rejects it rather than
    // silently attaching a drive or switching to the default cache.
    resolve_application_path(&path)
        .map(|resolved| resolved.components().collect())
        .unwrap_or(path)
}

pub(crate) fn is_application_cache_root(path: &Path) -> bool {
    let default = application_root().join("cache");
    #[cfg(windows)]
    { path.as_os_str().eq_ignore_ascii_case(default.as_os_str()) }
    #[cfg(not(windows))]
    { path == default }
}

/// Ordinary relative paths are installation-relative. A Windows drive-relative
/// or root-relative path is ambiguous and must never be completed using cwd.
pub(crate) fn resolve_application_path(path: &Path) -> Result<PathBuf, String> {
    if path.is_absolute() { return Ok(path.to_path_buf()); }
    if path.has_root() || matches!(path.components().next(), Some(std::path::Component::Prefix(_))) {
        return Err(format!("Path must be absolute or application-relative: {}", path.display()));
    }
    let resolved = application_root().join(path);
    if !resolved.is_absolute() {
        return Err(format!("Application path cannot be anchored: {}", path.display()));
    }
    Ok(resolved)
}

/// The effective temporary root shared by GUI consumers and yt-dlp.
/// Windows and non-default custom modes need a private namespace: cache consumers use fixed
/// names (audio, state, yt-dlp, etc.) that cannot be claimed in shared TEMP.
pub(crate) fn effective_cache_root(
    mode: super::tools::CacheLocationMode,
    configured: &str,
) -> PathBuf {
    use super::tools::CacheLocationMode;
    match mode {
        CacheLocationMode::YtDlpDefault => application_root().join("cache"),
        CacheLocationMode::V2Cache => {
            let base = configured_cache_root(configured);
            if is_application_cache_root(&base) {
                base
            } else {
                base.join(private_cache_name())
            }
        },
        CacheLocationMode::WindowsTemp => windows_cache_root(),
    }
}

fn windows_cache_root() -> PathBuf {
    // The instance registry currently coordinates processes by application
    // root, not system-wide. Do not share fixed cache names across installations.
    static ROOT: std::sync::OnceLock<PathBuf> = std::sync::OnceLock::new();
    ROOT.get_or_init(|| {
        std::env::temp_dir().join(private_cache_name())
    }).clone()
}

fn private_cache_name() -> String {
    let key = application_storage_identity();
    format!("yt-dlp-gui-v2-{}", &key[..24])
}

const CACHE_OWNER_FILE: &str = "cache.owner";

fn cache_owner_contents(key: &str) -> String {
    format!("yt-dlp-gui-v2 cache\n{key}\n")
}

fn verify_custom_cache_owner(root: &Path) -> std::io::Result<()> {
    verify_cache_owner(root, application_storage_identity().as_str())
}

pub(super) fn verify_cache_owner(root: &Path, key: &str) -> std::io::Result<()> {
    let expected = cache_owner_contents(key);
    verify_owner_marker(root, CACHE_OWNER_FILE, ".v2-cache-owner", &expected)
}

/// An existing owner claim can be verified without rewriting the directory.
/// Fresh claims always use the current name. Fall back only if it is absent.
pub(super) fn verify_owner_marker(
    directory: &Path, name: &str, previous_name: &str, expected: &str,
) -> std::io::Result<()> {
    let mut marker = directory.join(name);
    if fs::symlink_metadata(&marker).is_err_and(|error| error.kind() == ErrorKind::NotFound) {
        marker = directory.join(previous_name);
    }
    let metadata = fs::symlink_metadata(&marker)?;
    if !metadata.is_file() || cache_metadata_is_link(&metadata)
        || metadata.len() != expected.len() as u64
        || fs::read(&marker)?.as_slice() != expected.as_bytes()
    {
        return Err(unowned_cache_root());
    }
    Ok(())
}

/// Only custom roots need an explicit claim: never adopt a pre-existing
/// directory merely because its name matches our generated namespace.
/// Called before GUI or Native Host workers use the selected cache root.
pub(super) fn prepare_effective_cache_root(root: &Path) -> std::io::Result<()> {
    // A Windows drive-relative path (for example D:cache) is not anchored
    // by Path::join; its destination depends on the drive's current directory.
    // Reject it before creating or claiming any directory.
    if !root.is_absolute() {
        return Err(Error::new(ErrorKind::InvalidInput,
            "Cache root must resolve to an absolute path."));
    }
    if root == application_root().join("cache") || root == windows_cache_root() {
        // Existing built-in roots must be plain directories too. Missing
        // built-in roots remain lazily created by the first consumer.
        managed_cache_cleanup_root(root)?;
        return Ok(());
    }
    if root.file_name() != Some(std::ffi::OsStr::new(&private_cache_name())) {
        return Err(unowned_cache_root());
    }
    {
        // A completed claim is immutable during normal use. The shared gate
        // prevents cleanup/app replacement and cannot overlap the exclusive
        // first claim. Do not queue behind unrelated active cache readers.
        let _read_gate = super::app_instance_registry::lock_background_cache_access()?;
        match fs::symlink_metadata(root) {
            Ok(metadata) => {
                if !metadata.is_dir() || cache_metadata_is_link(&metadata) {
                    return Err(unowned_cache_root());
                }
                return verify_custom_cache_owner(root);
            }
            Err(error) if error.kind() == ErrorKind::NotFound => {},
            Err(error) => return Err(error),
        }
    }
    // Only the absent-root path needs exclusive initialization. Never
    // upgrade a held reader; recheck via create_dir/owner verification below.
    let _gate = match super::app_instance_registry::lock_cache_initialization() {
        Ok(gate) => gate,
        Err(error) if error.kind() == ErrorKind::WouldBlock => {
            let _read_gate = super::app_instance_registry::try_child_cache_access()?;
            // Another instance may already have finished the same claim.
            // Missing/unsafe roots still return busy; never create a second root.
            if plain_cache_directory(root) && verify_custom_cache_owner(root).is_ok() { return Ok(()); }
            return Err(error);
        }
        Err(error) => return Err(error),
    };
    let parent = root.parent().ok_or_else(unowned_cache_root)?;
    fs::create_dir_all(parent)?;
    match fs::create_dir(root) {
        Ok(()) => {
            let marker = root.join(CACHE_OWNER_FILE);
            let mut file = match fs::OpenOptions::new().write(true).create_new(true).open(&marker) {
                Ok(file) => file,
                Err(error) => {
                    let _ = fs::remove_dir(root);
                    return Err(error);
                }
            };
            if let Err(error) = file.write_all(cache_owner_contents(&application_storage_identity()).as_bytes()).and_then(|()| file.sync_all()) {
                drop(file);
                let _ = fs::remove_file(&marker);
                let _ = fs::remove_dir(root);
                return Err(error);
            }
        }
        Err(error) if error.kind() == ErrorKind::AlreadyExists => {},
        Err(error) => return Err(error),
    }
    if !plain_cache_directory(root) {
        return Err(unowned_cache_root());
    }
    verify_custom_cache_owner(root)
}

/// Stable installation namespace for shared temporary storage. Keep the
/// existing Windows cache directory identity unchanged.
pub(super) fn application_storage_identity() -> String {
    // All callers use the same installation identity throughout this process.
    // Avoid filesystem canonicalization and hashing on every cache lookup.
    static IDENTITY: std::sync::OnceLock<String> = std::sync::OnceLock::new();
    IDENTITY.get_or_init(|| application_storage_identity_at(&application_root())).clone()
}

/// The detached updater is executed from cache, not the installed EXE's directory.
pub(super) fn application_storage_identity_at(app: &Path) -> String {
    let identity = app.canonicalize().unwrap_or_else(|_| app.to_path_buf());
    #[cfg(windows)]
    let identity_bytes: Vec<u8> = {
        use std::os::windows::ffi::OsStrExt;
        identity.as_os_str().encode_wide().flat_map(u16::to_le_bytes).collect()
    };
    #[cfg(not(windows))]
    let identity_bytes = identity.as_os_str().as_encoded_bytes().to_vec();
    super::sha256::sha256_hex_bytes(&identity_bytes)
}

/// Validate the selected cache root before handing it to a consumer. The
/// built-in roots may be created on first use; a custom root must have been
/// claimed by runtime initialization. Do not acquire the initialization
/// gate here: callers may already hold shared cache access. Preserve the
/// caller's spelling of the path rather than passing a canonicalized path
/// (e.g. Windows extended-length syntax) to external tools.
pub(crate) fn ensure_owned_cache_root(root: &Path) -> Result<(), String> {
    if !root.is_absolute() {
        return Err(format!("Cache root must resolve to an absolute path: {}", root.display()));
    }
    let verify = || managed_cache_cleanup_root(root)
        .map_err(|e| format!("Unsafe cache root {}: {e}", root.display()));
    let existing = verify()?.is_some();
    if !existing {
        let portable = application_root().join("cache");
        let windows = windows_cache_root();
        if root != portable.as_path() && root != windows.as_path() {
            return Err(format!("Cache root has not been initialized: {}", root.display()));
        }
        // These two built-in roots may legitimately be absent on first use.
        fs::create_dir_all(root).map_err(|e| format!("Could not create {}: {e}", root.display()))?;
    }
    if !plain_cache_directory(root) || (!existing && verify()?.is_none()) {
        return Err(format!("Unsafe cache root: {}", root.display()));
    }
    if !existing {
        if let Err(e) = super::download_workspace_recovery::locations::remember_root(root) { eprintln!("[cache] Could not remember created root: {e}"); }
    }
    Ok(())
}

/// Diagnostics are disposable, not a second portable data store. Do not
/// fall back to system TEMP or the working directory on failure.
pub(super) fn diagnostic_cache_directory() -> Result<PathBuf, String> {
    static ROOT: std::sync::OnceLock<Option<PathBuf>> = std::sync::OnceLock::new();
    let root = ROOT.get_or_init(super::config::read_runtime_cache_root).as_ref().ok_or("Cache settings unavailable")?;
    ensure_owned_cache_root(root)?;
    let directory = root.join("logs");
    verify_cache_directory_entry(&directory)?;
    match fs::create_dir(&directory) {
        Ok(()) => { let _ = super::download_workspace_recovery::locations::remember_root(root); },
        Err(e) if e.kind() == ErrorKind::AlreadyExists => {},
        Err(e) => return Err(e.to_string()),
    }
    if !plain_cache_directory(&directory) { return Err("Unsafe diagnostic directory".into()); }
    Ok(directory)
}

/// Apply only to the launched tool and its children, not the GUI process.
/// Ensure the directory exists before a standalone tool (or its bootloader)
/// attempts to use TEMP/TMP. Deno's own recursive clean requires isolation.
pub(crate) fn configure_external_tool_temp(
    command: &mut std::process::Command,
    root: &Path,
) -> Result<(), String> {
    ensure_owned_cache_root(root)?;
    command.env("TEMP", root).env("TMP", root)
        .env("DENO_DIR", root.join("deno"));
    Ok(())
}

/// Create only a known installation data subdirectory, rejecting linked
/// data or child directories before any file write. The application root
/// itself retains the existing portable-installation path contract.
pub(super) fn ensure_installation_data_subdirectory(name: &str) -> Result<PathBuf, String> {
    let component = Path::new(name);
    if component.file_name().and_then(|n| n.to_str()) != Some(name) {
        return Err("Invalid installation data directory name.".into());
    }
    let data = application_root().join("data");
    let directory = data.join(name);
    for path in [&data, &directory] {
        match fs::create_dir(path) {
            Ok(()) => {},
            Err(e) if e.kind() == ErrorKind::AlreadyExists => {},
            Err(e) => return Err(format!("Could not create {}: {e}", path.display())),
        }
        if !plain_cache_directory(path) { return Err(format!("Unsafe installation data directory: {}", path.display())); }
    }
    Ok(directory)
}

/// Tool-specific child paths may be absent, but never hand a linked or
/// wrong-type entry to a tool which may create, truncate or recursively clean it.
pub(super) fn verify_cache_directory_entry(path: &Path) -> Result<(), String> {
    verify_cache_entry(path, true)
}

pub(super) fn verify_cache_file_entry(path: &Path) -> Result<(), String> {
    verify_cache_entry(path, false)
}

fn verify_cache_entry(path: &Path, directory: bool) -> Result<(), String> {
    match fs::symlink_metadata(path) {
        Ok(meta) if !cache_metadata_is_link(&meta)
            && (if directory { meta.is_dir() } else { meta.is_file() }) => Ok(()),
        Err(error) if error.kind() == ErrorKind::NotFound => Ok(()),
        Err(error) => Err(format!("Could not inspect cache entry {}: {error}", path.display())),
        _ => Err(format!("Unsafe cache entry: {}", path.display())),
    }
}

/// gallery-dl manages a SQLite database, not a recursively cleared directory.
pub(crate) const GALLERY_CACHE_FILE: &str = "gallery-dl-cache.sqlite3";

pub(crate) fn set_application_current_dir() -> Result<(), String> {
    let root = application_root();
    std::env::set_current_dir(&root)
        .map_err(|error| format!("Could not use application root {}: {error}", root.display()))
}

/// Temporary cleanup guard for the existing private portable cache. Shared
/// and custom roots need explicit ownership before any recursive deletion.
pub(crate) fn legacy_cache_cleanup_root(configured: &Path) -> std::io::Result<Option<PathBuf>> {
    let app_root = application_root().canonicalize()?;
    let expected = app_root.join("cache");
    let metadata = match fs::symlink_metadata(&expected) {
        Ok(metadata) => metadata,
        Err(error) if error.kind() == ErrorKind::NotFound => {
            // A missing default root contains nothing to clean. This helper
            // is only for the historical portable root, not custom roots.
            if configured == application_root().join("cache")
                || (configured.file_name() == expected.file_name()
                    && configured.parent().and_then(|path| path.canonicalize().ok()).as_ref() == Some(&app_root))
            {
                return Ok(None);
            }
            return Err(unowned_cache_root());
        }
        Err(error) => return Err(error),
    };
    if !metadata.is_dir() || cache_metadata_is_link(&metadata) {
        return Err(unowned_cache_root());
    }
    let expected = expected.canonicalize()?;
    if configured.canonicalize().ok().as_ref() != Some(&expected) {
        return Err(unowned_cache_root());
    }
    Ok(Some(expected))
}

/// Recognize private per-installation roots, never the configured parent or
/// the system TEMP directory. Custom roots additionally require our marker.
pub(crate) fn managed_cache_cleanup_root(configured: &Path) -> std::io::Result<Option<PathBuf>> {
    if !configured.is_absolute() { return Err(unowned_cache_root()); }
    let windows = windows_cache_root();
    let is_windows = configured == windows.as_path() || (plain_cache_directory(configured) && plain_cache_directory(&windows)
        && configured.canonicalize().ok().zip(windows.canonicalize().ok()).is_some_and(|(a,b)| a == b));
    let is_custom = configured.file_name() == Some(std::ffi::OsStr::new(&private_cache_name()));
    if !is_windows && !is_custom {
        return legacy_cache_cleanup_root(configured);
    }
    let metadata = match fs::symlink_metadata(configured) {
        Ok(metadata) => metadata,
        Err(error) if error.kind() == ErrorKind::NotFound => return Ok(None),
        Err(error) => return Err(error),
    };
    if !metadata.is_dir() || cache_metadata_is_link(&metadata) {
        return Err(unowned_cache_root());
    }
    if !is_windows {
        verify_custom_cache_owner(configured)?;
    }
    configured.canonicalize().map(Some)
}

fn unowned_cache_root() -> Error {
    Error::new(ErrorKind::InvalidInput,
        "Cache directory is not a verified v2-owned location.")
}

pub(crate) fn cache_metadata_is_link(metadata: &fs::Metadata) -> bool {
    #[cfg(windows)]
    {
        use std::os::windows::fs::MetadataExt;
        // FILE_ATTRIBUTE_REPARSE_POINT, including directory junctions.
        if metadata.file_attributes() & 0x400 != 0 {
            return true;
        }
    }
    metadata.file_type().is_symlink()
}

pub(crate) fn plain_cache_directory(path: &Path) -> bool {
    fs::symlink_metadata(path)
        .is_ok_and(|metadata| metadata.is_dir() && !cache_metadata_is_link(&metadata))
}

/// Reclaim an already authenticated, inactive private workspace as one unit.
/// Never follow or remove an unknown reparse point inside it. Preflight the
/// whole tree before deleting, so discovery of a linked child is not partial cleanup.
pub(crate) fn reclaim_owned_tree(root: &Path) -> std::io::Result<u64> {
    let bytes = inspect_owned_tree(root)?;
    fs::remove_dir_all(root)?;
    Ok(bytes)
}

pub(super) fn reclaim_journaled_tree(root: &Path, journal: &str) -> std::io::Result<u64> {
    let bytes = inspect_owned_tree(root)?;
    let record = root.join(journal);
    if !fs::symlink_metadata(&record).is_ok_and(|m| m.is_file() && !cache_metadata_is_link(&m)) {
        return Err(Error::new(ErrorKind::InvalidInput, "Missing private workspace journal"));
    }
    for entry in fs::read_dir(root)? {
        let path = entry?.path();
        if path == record { continue; }
        let metadata = fs::symlink_metadata(&path)?;
        if cache_metadata_is_link(&metadata) { return Err(Error::new(ErrorKind::InvalidInput, "Linked workspace entry")); }
        if metadata.is_dir() { fs::remove_dir_all(&path)?; }
        else if metadata.is_file() { fs::remove_file(&path)?; }
        else { return Err(Error::new(ErrorKind::InvalidInput, "Unexpected workspace entry")); }
    }
    fs::remove_file(record)?;
    fs::remove_dir(root)?;
    Ok(bytes)
}

fn inspect_owned_tree(root: &Path) -> std::io::Result<u64> {
    if !plain_cache_directory(root) { return Err(Error::new(ErrorKind::InvalidInput, "Unsafe private workspace")); }
    let mut pending = vec![root.to_path_buf()];
    let mut bytes = 0u64;
    while let Some(dir) = pending.pop() {
        for entry in fs::read_dir(dir)? {
            let path = entry?.path();
            let metadata = fs::symlink_metadata(&path)?;
            if cache_metadata_is_link(&metadata) { return Err(Error::new(ErrorKind::InvalidInput, "Linked workspace entry")); }
            if metadata.is_dir() { pending.push(path); }
            else if metadata.is_file() { bytes = bytes.saturating_add(metadata.len()); }
            else { return Err(Error::new(ErrorKind::InvalidInput, "Unexpected workspace entry")); }
        }
    }
    Ok(bytes)
}

/// A final download is not cache data. Keep the configured destination intact,
/// but do not admit a task that would put its finished output under a root the
/// user is expected to be able to delete in Explorer.
pub(super) fn verify_output_outside_cache(destination: &Path, root: &Path) -> Result<(), String> {
    let cache = managed_cache_cleanup_root(root).map_err(|e| e.to_string())?
        .ok_or("Download cache root is missing")?;
    for path in destination.ancestors() {
        match path.canonicalize() {
            Ok(path) if path.starts_with(&cache) => return Err("Download destination is inside the disposable cache. Select a different download folder.".into()),
            Ok(_) => return Ok(()),
            Err(e) if e.kind() == ErrorKind::NotFound => {},
            Err(e) => return Err(format!("Could not verify download destination {}: {e}", path.display())),
        }
    }
    Err("Could not verify download destination".into())
}
