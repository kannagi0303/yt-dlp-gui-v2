//! Codeberg release identification and single-file gallery-dl publication.
use super::*;
use crate::infrastructure::{ToolPaths, config::{AppConfig, runtime_config_file_path, update_cache}};

const REPOSITORY: &str = "https://codeberg.org/mikf/gallery-dl";
const LATEST: &str = "https://codeberg.org/api/v1/repos/mikf/gallery-dl/releases/latest";

fn asset_url(tag: &str, asset: &str) -> String {
    format!("{REPOSITORY}/releases/download/{tag}/{asset}")
}

pub(in crate::infrastructure) struct CheckedGalleryRelease {
    old_tag: String,
    remote: RemoteRelease,
}

pub(in crate::infrastructure) fn check_gallery_release(tools: &ToolPaths)
    -> Result<(ComponentUpdateEntry, Option<CheckedGalleryRelease>), PassiveReleaseFailure>
{
    let id = ManagedComponentId::GalleryDl;
    let local = local_component_version(id, &tools.effective_cache_root()).ok_or_else(PassiveReleaseFailure::invalid)?;
    let (major, minor, patch) = gallery_stable_version(&local).ok_or_else(PassiveReleaseFailure::invalid)?;
    let bytes = passive_response_bytes(LATEST, tools.effective_proxy_url(), 1024 * 1024)?;
    let release: GithubRelease = serde_json::from_slice(&bytes).map_err(|_| PassiveReleaseFailure::invalid())?;
    let remote_number = gallery_stable_version(&release.tag_name).ok_or_else(PassiveReleaseFailure::invalid)?;
    let mut binaries = release.assets.iter().filter(|asset| asset.name == GALLERY_DL_ASSET_NAME);
    let binary = binaries.next().ok_or_else(PassiveReleaseFailure::invalid)?;
    if release.draft != Some(false) || release.prerelease != Some(false) || binaries.next().is_some()
        || binary.browser_download_url != asset_url(&release.tag_name, GALLERY_DL_ASSET_NAME)
        || binary.size.unwrap_or(0) == 0 {
        return Err(PassiveReleaseFailure::invalid());
    }
    let mut entry = ComponentUpdateEntry::new(id);
    entry.ownership = ComponentOwnership::ManagedPortable;
    entry.local_version = Some(local);
    entry.latest_version = Some(release.tag_name.clone());
    entry.remote_metadata_known = true;
    entry.gallery_passively_checked = true;
    if remote_number <= (major, minor, patch) {
        entry.status = ComponentUpdateStatus::UpToDate;
        entry.message = "up to date".to_owned();
        return Ok((entry, None));
    }

    entry.status = ComponentUpdateStatus::UpdateAvailable;
    entry.message = "update available".to_owned();
    let asset = ReleaseAsset {
        id: binary.id, name: binary.name.clone(), url: binary.browser_download_url.clone(), size: binary.size,
        updated_at: binary.updated_at.clone(), checksum_sha256: None,
    };
    let remote = RemoteRelease {
        tag: release.tag_name, unversioned_fallback: false, name: release.name, url: release.html_url,
        notes_markdown: release.body, asset: Some(asset),
    };
    Ok((entry, Some(CheckedGalleryRelease { old_tag: format!("v{major}.{minor}.{patch}"), remote })))
}

fn official_executable_hash(tag: &str, proxy: Option<&str>) -> Result<String, String> {
    let manifest = passive_response_bytes(&asset_url(tag, "SHA256SUMS"), proxy, 64 * 1024)
        .map_err(|_| "Official gallery-dl checksum manifest unavailable".to_owned())?;
    let text = std::str::from_utf8(&manifest).map_err(|e| e.to_string())?;
    let mut hashes = text.lines().filter_map(|line| {
        let (hash, name) = line.split_once(' ')?;
        (name.trim_start().trim_start_matches('*') == GALLERY_DL_ASSET_NAME).then_some(hash)
    });
    let hash = hashes.next().filter(|hash| is_sha256_hex(hash)).ok_or("Missing gallery-dl checksum")?;
    if hashes.next().is_some() { return Err("Ambiguous gallery-dl checksum".into()); }
    Ok(hash.to_ascii_lowercase())
}

fn enabled_for_gallery(config: &AppConfig) -> bool {
    let path = config.selected_dependency_path(DependencyTool::GalleryDl);
    config.auto_update_dependencies && (path.trim().is_empty()
        || tool_install::dependency_tool_path_is_managed(DependencyTool::GalleryDl, path))
}

pub(in crate::infrastructure) fn install_gallery_release(
    checked: CheckedGalleryRelease, tools: &ToolPaths, still_allowed: impl Fn() -> bool,
) -> Result<String, String> {
    let id = ManagedComponentId::GalleryDl;
    let tool = DependencyTool::GalleryDl;
    let target = tool_path(tool);
    let proxy = tools.effective_proxy_url();
    let cache_root = tools.effective_cache_root();
    let previous = official_executable_hash(&checked.old_tag, proxy)?;
    if component_ownership(id) != ComponentOwnership::ManagedPortable || sha256_hex_file(&target)? != previous {
        return Err("Installed gallery-dl does not match the official release checksum".into());
    }
    let digest = official_executable_hash(&checked.remote.tag, proxy)?;
    let mut asset = checked.remote.asset.clone().ok_or("Missing gallery-dl release asset")?;
    asset.checksum_sha256 = Some(digest.clone());
    crate::infrastructure::runtime_paths::prepare_effective_cache_root(&cache_root).map_err(|e| e.to_string())?;
    let _cache = crate::infrastructure::app_instance_registry::lock_background_cache_access().map_err(|e| e.to_string())?;
    if !still_allowed() { return Err("Gallery-dl update cancelled".into()); }
    let workspace = ComponentUpdateWorkspace::open(&cache_root, id.dir_name())?;
    let download = download_asset_resumable_with_admission(&workspace.path, &asset, proxy, |_| {}, &still_allowed)?;
    let stage = workspace.new_stage()?;
    let staged = stage.join(GALLERY_DL_ASSET_NAME);
    let published = (|| -> Result<String, String> {
        copy_verified(&download.path, &staged, &digest)?;
        let version = command_first_line(staged.clone(), &["--config-ignore", "--version"], &cache_root)
            .ok_or("Could not verify staged gallery-dl version")?;
        if gallery_stable_version(&version) != gallery_stable_version(&checked.remote.tag) {
            return Err("Downloaded gallery-dl executable reports a different version".into());
        }
        {
            let _writer = crate::infrastructure::tool_use_access::try_publication(tool)?;
            let guard = update_cache::try_lock_config_file(&runtime_config_file_path()).ok_or("Gallery-dl preferences busy")?;
            let config = update_cache::read_config_locked(&guard)?.unwrap_or_default();
            if !enabled_for_gallery(&config) || component_ownership(id) != ComponentOwnership::ManagedPortable
                || sha256_hex_file(&target)? != previous {
                return Err("Gallery-dl selection or installed executable changed".into());
            }
            copy_verified(&staged, &target, &digest)?;
        }
        Ok(version)
    })();
    let _ = fs::remove_file(&staged);
    let _ = fs::remove_dir(&stage);
    let version = published?;
    if write_installed_component_record(id, &checked.remote, &asset, &cache_root, Some(&version)).is_err() {
        crate::infrastructure::operation_diagnostics::record("dependency.gallery.passive_install", serde_json::json!({"status": "record_failed"}));
    }
    let _ = fs::remove_file(&download.path);
    Ok(version)
}
