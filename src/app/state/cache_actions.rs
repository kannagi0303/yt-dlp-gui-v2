use crate::infrastructure::cache_lock::CacheLock;
use super::*;
use crate::infrastructure::runtime_paths::managed_cache_cleanup_root;

impl AppState {
    pub fn set_post_download_conversion_enabled(&mut self, enabled: bool) {
        self.config.post_download_conversion_enabled = enabled;
        let _ = self.config.save();
    }

    pub fn set_enable_builtin_transcode_after_download(&mut self, enabled: bool) {
        self.set_post_download_conversion_enabled(enabled);
    }

    pub fn set_chapter_compatibility_mode(&mut self, enabled: bool) {
        self.tool_paths.chapter_compatibility_mode = enabled;
        self.config.chapter_compatibility_mode = enabled;
        let _ = self.config.save();
    }

    pub fn set_always_show_download_range(&mut self, enabled: bool) {
        self.config.always_show_download_range = enabled;
        let _ = self.config.save();
    }

    pub fn set_quality_preset(&mut self, preset: QualityPreset) {
        self.item_defaults.quality = preset;
        for item in &mut self.queue_items {
            item.selection.quality = preset;
        }
    }

    pub fn cache_location_display(&self) -> String {
        self.app_cache_root_path().display().to_string()
    }

    pub fn refresh_cache_management_summary_if_stale(&mut self) {
        if self
            .music
            .cache_management_summary_refreshed_at
            .is_some_and(|last| last.elapsed() < Duration::from_secs(2))
        {
            return;
        }
        self.refresh_cache_management_summary();
    }

    pub fn refresh_cache_management_summary(&mut self) {
        let root = self.app_cache_root_path();
        self.music.cache_management_summary = calculate_cache_management_summary(&root);
        self.music.cache_management_summary_refreshed_at = Some(Instant::now());
    }

    pub fn cache_management_usage_display(&self) -> String {
        if !self.music.cache_management_summary.available {
            return "Cache usage is unavailable for an unverified cache directory.".to_owned();
        }
        let total = format_byte_size(self.music.cache_management_summary.total_bytes);
        let audio = format_byte_size(self.music.cache_management_summary.music_bytes);
        let expired = format_byte_size(self.music.cache_management_summary.expired_music_bytes);
        let workspace = format_byte_size(self.music.cache_management_summary.workspace_bytes);
        self.ui_i18n_text_with_replacements(
            "options.cache_usage_detail",
            &[
                ("{total}", total.as_str()),
                ("{audio}", audio.as_str()),
                ("{expired}", expired.as_str()),
                ("{workspace}", workspace.as_str()),
            ],
        )
    }

    pub fn clear_expired_music_cache(&mut self) {
        let result = self.manual_cache_root(false).and_then(|root| {
            root.map(|(root, _access, _targets)| remove_expired_music_cache_dirs(&root.join("audio")))
                .transpose().map(|summary| summary.unwrap_or_default())
        });
        match result {
            Ok(summary) => {
                self.refresh_cache_management_summary();
                let count = summary.entries.to_string();
                let size = format_byte_size(summary.bytes);
                self.last_action = i18n::format_fixed_english(
                    "Cleared {count} expired cache entries ({size}).",
                    &[("{count}", count.as_str()), ("{size}", size.as_str())],
                );
            }
            Err(error) => {
                let error = error.to_string();
                self.last_action = i18n::format_fixed_english(
                    "Cache cleanup failed: {error}",
                    &[("{error}", error.as_str())],
                );
            }
        }
    }

    pub fn clear_music_stream_cache(&mut self) {
        let result = self.manual_cache_root(false).and_then(|root| {
            root.map(|(root, _access, _targets)| remove_path_contents_or_dir(&root.join("audio")))
                .transpose().map(|summary| summary.unwrap_or_default())
        });
        match result {
            Ok(summary) => {
                self.refresh_cache_management_summary();
                let count = summary.entries.to_string();
                let size = format_byte_size(summary.bytes);
                self.last_action = i18n::format_fixed_english(
                    "Cleared audio cache: {count} entries ({size}).",
                    &[("{count}", count.as_str()), ("{size}", size.as_str())],
                );
            }
            Err(error) => {
                let error = error.to_string();
                self.last_action = i18n::format_fixed_english(
                    "Cache cleanup failed: {error}",
                    &[("{error}", error.as_str())],
                );
            }
        }
    }

    pub fn clear_app_cache(&mut self) {
        let result = self.manual_cache_root(true).and_then(|root| {
            root.map(|(root, _access, targets)| remove_safe_app_cache_contents(&root, &targets))
                .transpose().map(|summary| summary.unwrap_or_default())
        });
        match result {
            Ok(summary) => {
                self.refresh_cache_management_summary();
                let count = summary.entries.to_string();
                let size = format_byte_size(summary.bytes);
                self.last_action = i18n::format_fixed_english(
                    "Cleared app cache: {count} entries ({size}).",
                    &[("{count}", count.as_str()), ("{size}", size.as_str())],
                );
            }
            Err(error) => {
                let error = error.to_string();
                self.last_action = i18n::format_fixed_english(
                    "Cache cleanup failed: {error}",
                    &[("{error}", error.as_str())],
                );
            }
        }
    }

    /// Do not signal cancellation and immediately delete files: cancellation is
    /// asynchronous. Refuse while known workflows or another registered app run.
    fn manual_cache_root(&self, all: bool) -> std::io::Result<Option<(PathBuf, CacheLock, Vec<PathBuf>)>> {
        use std::io::{Error, ErrorKind};
        if self.has_active_work()
            || self.gallery_route_pending
            || self.audio_url_preflight_pending
            || self.music.music_player_current_item_id.is_some()
            || self.music.music_prefetch_control.is_some()
            || self.music.music_prefetch_pending_item_id.is_some()
            || self.music.music_chorus_handoff_bridge.is_some()
            || self.music.music_playback_ready_handoff.is_some()
            || self.music.music_chorus_preview_job.is_some()
            || self.has_loading_thumbnails()
        {
            return Err(Error::new(ErrorKind::WouldBlock,
                "Stop playback and wait for active work or other v2 instances before clearing cache."));
        }
        let access = crate::infrastructure::app_instance_registry::try_cache_cleanup_access()?;
        let Some(root) = managed_cache_cleanup_root(&self.app_cache_root_path())? else {
            return Ok(None);
        };
        let targets: Vec<PathBuf> = if all {
            let mut paths: Vec<_> = manual_cache_targets(&root).collect();
            paths.extend(crate::infrastructure::download_workspace_recovery::cleanup::disposable_workspaces(&root)?);
            paths
        } else {
            vec![root.join("audio")]
        };
        crate::infrastructure::download_workspace_recovery::verify_replacement_recovery_outside_cleanup(&targets)
            .map_err(|error| Error::new(ErrorKind::InvalidInput, error))?;
        let items = self.queue_items.iter()
            .chain(&self.music.audio_queue_items)
            .chain(&self.music.non_audio_queue_items);
        let output_dirs = std::iter::once(self.config.download_dir.as_str())
            .chain(std::iter::once(self.item_defaults.output_dir.as_str()))
            .chain(items.clone().map(|item| item.selection.output_dir.as_str()));
        let output_dirs = output_dirs.filter(|dir| !dir.trim().is_empty())
            .map(resolve_output_dir).collect::<Result<Vec<_>, _>>()
            .map_err(|error| Error::new(ErrorKind::InvalidInput, error))?;
        let outputs = output_dirs.into_iter()
            .chain(items.filter_map(|item| item.last_output_path.as_deref().map(PathBuf::from)));
        let tool_paths = [
            &self.tool_paths.yt_dlp, &self.tool_paths.gallery_dl, &self.tool_paths.ffmpeg,
            &self.tool_paths.aria2c, &self.tool_paths.deno,
            &self.tool_paths.yt_dlp_config, &self.tool_paths.browser_cookie_file,
        ].into_iter().filter(|path| !path.trim().is_empty()).map(|path| resolve_tool_path(path));
        let configured_output = self.tool_paths.reviewed_config_output_destination()
            .map_err(|error| Error::new(ErrorKind::InvalidInput, error))?;
        for output in outputs.chain(tool_paths).chain(configured_output) {
            let output = match output.canonicalize() {
                Ok(path) => path,
                Err(error) if error.kind() == ErrorKind::NotFound => normalized_path_for_safety(&output),
                Err(error) => return Err(Error::new(error.kind(), format!("Cannot verify protected path {}: {error}", output.display()))),
            };
            if output == root || targets.iter().any(|target| output.starts_with(target)) {
                return Err(Error::new(ErrorKind::InvalidInput,
                    "A configured output, known completed file or tool is inside the cache cleanup area."));
            }
        }
        Ok(Some((root, access, targets)))
    }

    pub(super) fn app_cache_root_path(&self) -> PathBuf {
        self.tool_paths.effective_cache_root()
    }
}
