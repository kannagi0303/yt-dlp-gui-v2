use crate::app::state::AppState;
use crate::domain::QueueBackend;
pub(super) fn row_count(state: &AppState) -> usize {
    if state
        .queue_items
        .first()
        .is_some_and(|item| {
            !item.needs_analysis_refresh
                && matches!(&item.backend, QueueBackend::GalleryDl(gallery) if gallery.analysis.is_some())
        })
    {
        2
    } else {
        0
    }
}
