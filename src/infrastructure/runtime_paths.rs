use std::fs;
use std::io::{Error, ErrorKind, Write};
use std::path::{Path, PathBuf};

/// Stable application root for bundled tools, configuration, caches and updates.
pub(crate) fn application_root() -> PathBuf {
    #[cfg(debug_assertions)]
    {
        return PathBuf::from(env!("CARGO_MANIFEST_DIR"));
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
    if path.is_absolute() {
        path
    } else {
        application_root().join(path)
    }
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
            if base == application_root().join("cache") {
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

const CACHE_OWNER_FILE: &str = ".v2-cache-owner";

fn cache_owner_contents() -> String {
    format!("yt-dlp-gui-v2 cache\n{}\n", application_storage_identity())
}

fn verify_custom_cache_owner(root: &Path) -> std::io::Result<()> {
    let marker = root.join(CACHE_OWNER_FILE);
    let expected = cache_owner_contents();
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
    if root == application_root().join("cache") || root == windows_cache_root() {
        return Ok(());
    }
    if root.file_name() != Some(std::ffi::OsStr::new(&private_cache_name())) {
        return Err(unowned_cache_root());
    }
    let _gate = super::app_instance_registry::lock_cache_initialization()?;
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
            if let Err(error) = file.write_all(cache_owner_contents().as_bytes()).and_then(|()| file.sync_all()) {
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
    IDENTITY.get_or_init(|| {
        let app = application_root();
        let identity = app.canonicalize().unwrap_or(app);
        #[cfg(windows)]
        let identity_bytes: Vec<u8> = {
            use std::os::windows::ffi::OsStrExt;
            identity.as_os_str().encode_wide().flat_map(u16::to_le_bytes).collect()
        };
        #[cfg(not(windows))]
        let identity_bytes = identity.as_os_str().as_encoded_bytes().to_vec();
        super::sha256::sha256_hex_bytes(&identity_bytes)
    }).clone()
}

/// Apply only to the launched tool and its children, not the GUI process.
/// Ensure the directory exists before a standalone tool (or its bootloader)
/// attempts to use TEMP/TMP. Deno's own recursive clean requires isolation.
pub(crate) fn configure_external_tool_temp(
    command: &mut std::process::Command,
    root: &Path,
) -> Result<(), String> {
    fs::create_dir_all(root)
        .map_err(|error| format!("Could not create tool temporary directory {}: {error}", root.display()))?;
    command.env("TEMP", root).env("TMP", root)
        .env("DENO_DIR", root.join("deno"));
    Ok(())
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
    let windows = windows_cache_root();
    let is_windows = configured == windows.as_path();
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

