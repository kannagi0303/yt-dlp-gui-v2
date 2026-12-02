//! One data/queue.yaml owner for downloads and audio, including parked mode queues.
use super::*;
use crate::domain::queue_snapshot::QueueSnapshot;
use crate::infrastructure::queue_store::{
    queue_snapshot_path, read_queue_snapshot, write_queue_snapshot,
};

#[derive(Default)]
pub(super) struct QueuePersistenceState {
    last_saved: Option<QueueSnapshot>,
    last_error: Option<String>,
    retry_after: Option<Instant>,
}

impl AppState {
    pub(super) fn restore_saved_queues(&mut self) {
        let path = queue_snapshot_path();
        let snapshot = match read_queue_snapshot::<QueueSnapshot>(&path) {
            Ok(None) => return,
            Ok(Some(snapshot)) => snapshot,
            Err(error) => {
                // Queue state is replaceable: a bad document must not disable future saves.
                eprintln!("[queue] {error}");
                self.last_action = error;
                return;
            }
        };
        self.queue_thumbnail_saved_owners = snapshot.thumbnail_ids().map(str::to_owned).collect();
        let mut items = Vec::with_capacity(snapshot.downloads.len());
        for entry in snapshot.downloads {
            let id = self.alloc_queue_item_id();
            let workflow_id = self.alloc_workflow_run_id();
            if let Some(item) = entry.restore(id, workflow_id) {
                items.push(item);
            }
        }
        self.recover_unlinked_pending_deliveries(&mut items);
        let audio = snapshot
            .audio
            .into_iter()
            .filter_map(|entry| self.queue_item_from_audio_playlist_snapshot(entry))
            .collect();
        if self.queue_display_mode == QueueDisplayMode::Audio {
            self.music.non_audio_queue_items = items;
            self.queue_items = audio;
        } else {
            self.queue_items = items;
            self.music.audio_queue_items = audio;
        }
        self.rebuild_batch_input_from_queue();
        self.mark_font_content_changed();
        self.sync_queue_thumbnail_cache();
        // Restored pending work is idle. No worker is registered or started here.
    }

    /// Reattach a journal committed before the queue snapshot. No files are
    /// deleted or delivered during restoration. Reopening later still checks
    /// the exact owner, inventory, file identities and task lease.
    fn recover_unlinked_pending_deliveries(&self, items: &mut [QueueItem]) {
        use crate::infrastructure::download_workspace::pending_record_is_current;
        // A previously saved pointer can be obsolete after an interrupted
        // retirement/publication. Keep unknown or invalid pointers visible;
        // they must fail closed on reopen rather than be silently replaced.
        for item in items.iter_mut() {
            if !matches!(&item.backend, QueueBackend::YtDlp) { continue; }
            let Some(record) = item.pending_delivery.as_ref() else { continue; };
            match pending_record_is_current(record, &item.persistent_id) {
                Ok(false) => {
                    item.pending_delivery = None;
                    item.progress.video = 0.0;
                    item.progress.audio = 0.0;
                }
                Ok(true) => {}
                Err(error) => eprintln!("[delivery] Retained pointer not verified: {error}"),
            }
        }
        let owners = items.iter().filter(|item| matches!(&item.backend, QueueBackend::YtDlp)
            && item.pending_delivery.is_none()).map(|item| item.persistent_id.clone()).collect();
        let mut found = match crate::infrastructure::download_workspace::find_pending_for_owners(
            &self.tool_paths.effective_cache_root(), &owners) {
            Ok(found) => found,
            Err(error) => { eprintln!("[delivery] Pending discovery deferred: {error}"); return; }
        };
        for item in items {
            if item.pending_delivery.is_some() { continue; }
            let Some(mut paths) = found.remove(&item.persistent_id) else { continue; };
            if paths.len() != 1 {
                eprintln!("[delivery] Ambiguous retained attempts for queue owner {}", item.persistent_id.as_str());
                continue;
            }
            item.pending_delivery = paths.pop();
            item.progress.video = 100.0;
            item.progress.audio = 100.0;
        }
    }

    pub fn save_queue_if_changed(&mut self) {
        self.sync_queue_thumbnail_cache();
        if self
            .queue_persistence
            .retry_after
            .is_some_and(|deadline| Instant::now() < deadline)
        {
            return;
        }
        let snapshot = QueueSnapshot::capture(
            self.queue_display_mode == QueueDisplayMode::Audio,
            &self.queue_items,
            &self.music.non_audio_queue_items,
            &self.music.audio_queue_items,
            &self.pending_queue_removals,
            super::download_container_actions::download_queue_display,
        );
        // Progress-only redraws compare the safe projection without YAML encoding or I/O.
        if self.queue_persistence.last_saved.as_ref() == Some(&snapshot) {
            return;
        }
        match write_queue_snapshot(&queue_snapshot_path(), &snapshot) {
            Ok(()) => {
                self.queue_thumbnail_saved_owners =
                    snapshot.thumbnail_ids().map(str::to_owned).collect();
                self.sync_queue_thumbnail_cache();
                self.queue_persistence.last_saved = Some(snapshot);
                self.queue_persistence.last_error = None;
                self.queue_persistence.retry_after = None;
            }
            Err(error) => {
                self.queue_persistence.retry_after = Some(Instant::now() + Duration::from_secs(5));
                if self.queue_persistence.last_error.as_ref() != Some(&error) {
                    self.last_action = error.clone();
                    eprintln!("[queue] {error}");
                    self.queue_persistence.last_error = Some(error);
                }
            }
        }
    }

    pub(super) fn flush_queue_persistence_before_exit(&mut self) {
        self.queue_persistence.retry_after = None;
        self.save_queue_if_changed();
        if self.queue_persistence.retry_after.is_none() {
            self.finish_queue_thumbnail_cleanup();
        }
    }
}
