use super::semantic_ui_metrics;
use crate::app::state::AppState;
use crate::domain::QueueItemId;
use crate::infrastructure::DownloadTargetKind;
pub(super) fn item_row_block_height() -> f32 {
    semantic_ui_metrics::item_card_row_block_height()
}
pub(super) fn item_detail_row_gap() -> f32 {
    semantic_ui_metrics::item_card_detail_row_gap()
}
pub(super) fn open_export_dialog(
    state: &mut AppState,
    item_id: QueueItemId,
    kind: DownloadTargetKind,
) {
    let Some(item_index) = state.queue_items.iter().position(|item| item.id == item_id) else {
        return;
    };
    if !state.item_can_export(item_index, kind) {
        return;
    }

    let mut dialog = rfd::FileDialog::new();
    let preferred_extension = state.item_export_default_extension(item_index, kind);
    if let Some(directory) = state.item_export_initial_directory(item_index) {
        dialog = dialog.set_directory(directory);
    }
    if let Some(file_name) = state.item_export_default_name(item_index, kind) {
        dialog = dialog.set_file_name(&file_name);
    }
    dialog = crate::infrastructure::export_dialog::add_export_filters(
        dialog,
        kind,
        preferred_extension.as_deref(),
    );

    if let Some(path) = dialog.save_file() {
        if let Err(error) = state.start_item_export(item_id, kind, path.display().to_string()) {
            state.set_last_action_message(error);
        }
    }
}
