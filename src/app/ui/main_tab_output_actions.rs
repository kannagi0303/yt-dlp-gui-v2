use super::{common::UiText, semantic_ui_metrics};
use crate::app::{
    state::{AppMode, AppState},
    widgets::icon::AppIcon,
};
use crate::domain::{DownloadContainerPreference, QueueBackend, QueueItemId};
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum TargetSelectMode {
    Folder,
    OriginSaveAs,
}
#[derive(Debug, Clone)]
pub(super) struct DownloadContainerPicker {
    item_id: QueueItemId,
    preference: DownloadContainerPreference,
    resolved_extension: Option<String>,
    enabled: bool,
    supports_mp4: bool,
    supports_webm: bool,
}
impl DownloadContainerPicker {
    pub(super) fn resolve(state: &AppState) -> Option<Self> {
        if state.app_mode() != AppMode::Origin
            || state.queue_items.is_empty()
            || matches!(&state.queue_items[0].backend, QueueBackend::GalleryDl(_))
        {
            return None;
        }
        Some(Self {
            item_id: state.queue_items[0].id,
            preference: state.queue_items[0].selection.container_preference,
            resolved_extension: state.resolved_item_download_container_extension(0),
            enabled: state.item_download_container_is_selectable(0),
            supports_mp4: state.item_supports_mp4_download_container(0),
            supports_webm: state.item_supports_webm_download_container(0),
        })
    }
}
fn target_select_mode(
    app_mode: AppMode,
    item_metadata_loaded: bool,
    item_busy: bool,
) -> TargetSelectMode {
    if app_mode == AppMode::Origin && item_metadata_loaded && !item_busy {
        TargetSelectMode::OriginSaveAs
    } else {
        TargetSelectMode::Folder
    }
}
fn target_select_enabled(app_mode: AppMode, item_busy: bool, output_locked: bool) -> bool {
    !output_locked && !(app_mode == AppMode::Origin && item_busy)
}
fn output_dialog_with_initial_directory(state: &AppState) -> rfd::FileDialog {
    let mut dialog = rfd::FileDialog::new();
    if let Ok(current_dir) =
        crate::infrastructure::resolve_output_dir(&state.item_defaults.output_dir)
    {
        dialog = dialog.set_directory(current_dir);
    }
    dialog
}
fn select_output_folder(state: &mut AppState) {
    if let Some(folder) = output_dialog_with_initial_directory(state).pick_folder() {
        if let Err(error) = state.set_output_dir(folder.display().to_string()) {
            state.last_action = format!("Could not save download folder: {error}");
        }
    }
}
fn select_origin_output_file(state: &mut AppState) {
    let Some(default_extension) = state.item_main_download_default_extension(0) else {
        return;
    };
    let mut dialog = output_dialog_with_initial_directory(state);
    if let Some(default_name) =
        state.item_export_default_name(0, crate::infrastructure::DownloadTargetKind::Normal)
    {
        dialog = dialog.set_file_name(default_name);
    }
    for extension in origin_save_extensions(&default_extension) {
        dialog = dialog.add_filter(format!(".{extension}"), &[extension]);
    }
    if let Some(path) = dialog.save_file() {
        if let Err(error) = state.set_origin_save_as_target(path, &default_extension) {
            state.set_last_action_message(error);
        }
    }
}
fn origin_save_extensions(default_extension: &str) -> Vec<&str> {
    let mut extensions = vec![default_extension];
    for extension in ["mkv", "mp4", "webm", "mov", "flv"] {
        if !extensions
            .iter()
            .any(|existing| existing.eq_ignore_ascii_case(extension))
        {
            extensions.push(extension);
        }
    }
    extensions
}
fn main_download_label_key(state: &AppState) -> &'static str {
    if state.app_mode() == AppMode::Origin && state.origin_download_cancellable() {
        if state.origin_download_stopping() {
            "action.stopping"
        } else {
            "action.stop"
        }
    } else {
        UiText::DOWNLOAD
    }
}
fn target_selection(state: &AppState) -> (TargetSelectMode, bool) {
    let item_metadata_loaded = state
        .queue_items
        .first()
        .is_some_and(|item| item.metadata_loaded());
    let item_busy = state
        .queue_items
        .first()
        .is_some_and(|_| state.item_is_busy(0));
    let is_gallery = state
        .queue_items
        .first()
        .is_some_and(|item| matches!(&item.backend, QueueBackend::GalleryDl(_)));
    let mode = target_select_mode(
        state.app_mode(),
        item_metadata_loaded && !is_gallery,
        item_busy,
    );
    (
        mode,
        target_select_enabled(
            state.app_mode(),
            item_busy,
            state.output_dir_locked_by_config(),
        ),
    )
}
fn origin_download_state(state: &AppState) -> (bool, bool, bool) {
    let stop = state.origin_download_cancellable();
    let enabled = if stop {
        !state.origin_download_stopping()
    } else {
        state.origin_download_can_start()
    };
    let missing_yt_dlp = !stop
        && state.queue_items.first().is_some_and(|item| {
            matches!(&item.backend, QueueBackend::YtDlp) && item.pending_delivery.is_none()
        })
        && state.required_dependency_notice().is_some();
    (stop, enabled, missing_yt_dlp)
}
fn batch_download_state(state: &AppState) -> (bool, bool) {
    let has_pending_downloads = state.has_pending_download_items();
    // A retained media candidate must be allowed to reach replay
    // admission even without an installed extractor. The worker still
    // validates the journal and does not bypass fresh-download preflight.
    let has_retained_candidate = !state.queue_mode_downloads_as_audio()
        && state.queue_items.iter().any(|item| {
            matches!(&item.backend, QueueBackend::YtDlp)
                && item.pending_delivery.is_some()
                && crate::app::queue_status::item_can_enter_download_queue(item)
        });
    let missing_yt_dlp = has_pending_downloads
        && !has_retained_candidate
        && state.queue_items.iter().any(|item| {
            matches!(&item.backend, crate::domain::QueueBackend::YtDlp)
                && crate::app::queue_status::item_can_enter_download_queue(item)
        })
        && state.required_dependency_notice().is_some();
    (has_pending_downloads, missing_yt_dlp)
}
#[path = "gpui_main_output.rs"]
pub(super) mod gpui_output;
