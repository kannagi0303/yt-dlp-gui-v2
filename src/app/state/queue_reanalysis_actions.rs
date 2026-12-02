//! On-demand analysis for compact restored queues; no startup network or duplicate insertion.
use super::*;
use crate::infrastructure::passive_use_events::{CompletedUse, UseScope, schedule_accepted_use};
use crate::domain::queue_reanalysis::{select_reanalyzed_video, validate_saved_selection};
use crate::infrastructure::gallery_dl::GalleryDlBackend;

#[derive(Clone, Copy)]
pub(super) enum QueueRefreshAction {
    Download,
    Picker(FormatPickerKind),
}
pub(super) struct QueueRefreshResult {
    item_id: QueueItemId,
    workflow_id: WorkflowRunId,
    action: QueueRefreshAction,
    result: Result<QueueRefreshOutput, String>,
    command_line: Option<String>,
    passive_use: Option<CompletedUse>,
}
enum QueueRefreshOutput {
    Video(Value),
    Gallery(crate::domain::GalleryAnalysis),
}

impl AppState {
    pub(super) fn saved_download_refresh_already_analyzing(&self, item_id: QueueItemId) -> bool {
        self.queue_item_by_id(item_id).is_some_and(|item| item.needs_analysis_refresh
            && item.workflows.iter().any(|run| run.kind == WorkflowKind::AnalyzeMetadata
                && matches!(run.state, WorkflowState::Queued | WorkflowState::Running)))
    }

    pub(super) fn refresh_restored_queue_item(
        &mut self,
        item_id: QueueItemId,
        action: QueueRefreshAction,
    ) -> bool {
        let Some(item) = self.queue_item_by_id(item_id) else {
            return false;
        };
        if !item.needs_analysis_refresh {
            return false;
        }
        if item.workflows.iter().any(|run| {
            run.kind == WorkflowKind::AnalyzeMetadata
                && matches!(run.state, WorkflowState::Queued | WorkflowState::Running)
        }) {
            return true;
        }
        let source = item.source_url.clone();
        let use_cookies = item.selection.use_cookies;
        let index = item.playlist_index;
        let media_id = item.source_media_id.clone();
        let gallery = matches!(item.backend, QueueBackend::GalleryDl(_));
        let tool = if gallery {
            ToolKind::Other("gallery-dl".into())
        } else {
            ToolKind::YtDlp
        };
        let workflow_id = self.alloc_workflow_run_id();
        self.register_active_workflow(
            item_id,
            workflow_id,
            WorkflowKind::AnalyzeMetadata,
            tool.clone(),
        );
        if let Some(item) = self.queue_item_mut_by_id(item_id) {
            item.last_error = None;
            item.workflows.push(WorkflowRun::new(
                workflow_id,
                WorkflowKind::AnalyzeMetadata,
                tool,
                WorkflowState::Running,
            ));
        }
        if matches!(action, QueueRefreshAction::Download) {
            self.download_refresh_workflow = Some(workflow_id);
        }
        let paths = self.tool_paths.clone();
        let tx = self.queue_refresh_tx.clone();
        self.last_action = format!("Refreshing saved item: {source}");
        thread::spawn(move || {
            let passive = UseScope::begin_analysis();
            let mut command_line = None;
            let result = if gallery {
                GalleryDlBackend::from_tool_paths(&paths)
                    .analyze_url(&source, &paths, use_cookies)
                    .and_then(|output| {
                        command_line = Some(output.command_line);
                        if output.analysis.media.is_empty() {
                            Err("gallery-dl found no media for the saved source.".into())
                        } else {
                            Ok(QueueRefreshOutput::Gallery(output.analysis))
                        }
                    })
            } else {
                match paths.analyze_queue_item_detailed(&source, use_cookies, index) {
                    Ok(output) => {
                        command_line = Some(output.command_line);
                        select_reanalyzed_video(output.json, index, media_id.as_deref())
                            .map(QueueRefreshOutput::Video)
                    }
                    Err(error) => {
                        command_line = error.command_line;
                        Err(error.message)
                    }
                }
            };
            let succeeded = result.is_ok();
            let failed_analysis = !gallery && result.as_ref().err().is_some_and(|error| !should_retry_analyze_with_cookies(error));
            let passive_use = passive.complete_native(succeeded, failed_analysis);
            let _ = tx.send(QueueRefreshResult {
                passive_use,
                item_id,
                workflow_id,
                action,
                result,
                command_line,
            });
        });
        true
    }

    pub(super) fn poll_queue_reanalysis(&mut self) {
        while let Ok(message) = self.queue_refresh_rx.try_recv() {
            let owns_download_slot = self.download_refresh_workflow == Some(message.workflow_id);
            if !self
                .active_workflows
                .get(&message.workflow_id)
                .is_some_and(|run| run.item_id == message.item_id)
            {
                continue;
            }
            // Resume only a queued standard download, not a format-picker or direct export.
            let resume_batch = owns_download_slot && matches!(message.action, QueueRefreshAction::Download)
                && self.app_mode == AppMode::Standard && !self.queue_mode_downloads_as_audio()
                && self.queue_item_by_id(message.item_id).is_some_and(|item| {
                    item_latest_download_state(item) == Some(WorkflowState::Queued)
                });
            let passive_use = message.passive_use;
            let action_id =
                self.push_tool_log_action(self.app_mode.config_value(), "refresh saved item");
            if let Some(command) = message.command_line {
                let tool = self
                    .active_workflows
                    .get(&message.workflow_id)
                    .map(|run| workflow_tool_label(&run.tool))
                    .unwrap_or_default();
                self.push_tool_log_step_internal(
                    action_id,
                    if message.result.is_ok() {
                        ToolLogStatus::Success
                    } else {
                        ToolLogStatus::Failed
                    },
                    &tool,
                    "analyze",
                    command,
                    message.result.as_ref().err().cloned(),
                    true,
                );
            }
            match message.result {
                Err(error) => {
                    self.finish_queue_refresh_error(message.item_id, message.workflow_id, owns_download_slot, error);
                    schedule_accepted_use(passive_use);
                    if resume_batch { self.dispatch_standard_queued_downloads(Some(message.item_id)); }
                    continue;
                }
                Ok(QueueRefreshOutput::Video(json)) => {
                    let source = self
                        .queue_item_by_id(message.item_id)
                        .map(|item| item.source_url.clone());
                    self.apply_analysis_json(
                        json,
                        source,
                        Some(message.item_id),
                        Some(message.workflow_id),
                    );
                }
                Ok(QueueRefreshOutput::Gallery(mut analysis)) => {
                    let roots: Vec<_> = analysis
                        .posts
                        .first()
                        .map(|p| &p.source_metadata)
                        .into_iter()
                        .chain(analysis.media.first().map(|m| &m.source_metadata))
                        .collect();
                    analysis.persisted_metadata = Some(crate::infrastructure::gallery_canonical_metadata::map_gallery_canonical_metadata_from_roots(&roots));
                    let preview =
                        crate::app::gallery_metadata_mapping::map_gallery_ui_metadata(&analysis);
                    if let Some(item) = self.queue_item_mut_by_id(message.item_id) {
                        item.title = preview.title;
                        item.thumbnail_url = preview.thumbnail;
                        item.needs_analysis_refresh = false;
                        item.metadata_state = MetadataState::Idle;
                        if let QueueBackend::GalleryDl(gallery) = &mut item.backend {
                            gallery.analysis = Some(analysis);
                        }
                        if let Some(run) = item
                            .workflows
                            .iter_mut()
                            .find(|run| run.id == message.workflow_id)
                        {
                            run.state = WorkflowState::Finished;
                        }
                    }
                    self.unregister_active_workflow(message.workflow_id);
                    self.mark_font_content_changed();
                }
            }
            schedule_accepted_use(passive_use);
            // A successful refresh must have been consumed by its install path.
            // Do not leave a serial download slot occupied if metadata was rejected.
            if self.active_workflows.contains_key(&message.workflow_id) {
                self.finish_queue_refresh_error(message.item_id, message.workflow_id, owns_download_slot,
                    "Saved item analysis could not be installed.".to_owned());
                if resume_batch { self.dispatch_standard_queued_downloads(Some(message.item_id)); }
                continue;
            }
            let validation = self.validate_queue_item_saved_selection(message.item_id);
            match message.action {
                QueueRefreshAction::Picker(kind) => {
                    if let Err(error) = validation {
                        self.last_action = error.clone();
                        if let Some(item) = self.queue_item_mut_by_id(message.item_id) {
                            item.last_error = Some(error);
                        }
                    }
                    if let Some(index) = self.queue_item_index_by_id(message.item_id) {
                        self.open_format_picker(index, kind);
                    }
                }
                QueueRefreshAction::Download => {
                    if !owns_download_slot { continue; }
                    let result = validation.and_then(|()| self.start_download_task_at(message.item_id, false));
                    if let Err(error) = result {
                        self.mark_download_preflight_failed(message.item_id, &error);
                        self.last_action = error;
                        if resume_batch { self.dispatch_standard_queued_downloads(Some(message.item_id)); }
                    }
                }
            }
        }
    }

    fn finish_queue_refresh_error(
        &mut self,
        item_id: QueueItemId,
        workflow_id: WorkflowRunId,
        owns_download_slot: bool,
        error: String,
    ) {
        if let Some(item) = self.queue_item_mut_by_id(item_id) {
            // Keep the original offline preview and saved selectors on failure.
            item.last_error = Some(error.clone());
            if let Some(run) = item.workflows.iter_mut().find(|run| run.id == workflow_id) {
                run.state = WorkflowState::Failed;
                run.error = Some(error.clone());
            }
        }
        self.unregister_active_workflow(workflow_id);
        // Picker refresh is not the owner of a queued download. Its failure
        // must not consume another operation's queued run.
        if owns_download_slot { self.mark_download_preflight_failed(item_id, &error); }
        self.last_action = error;
    }

    pub(super) fn validate_queue_item_saved_selection(
        &self,
        item_id: QueueItemId,
    ) -> Result<(), String> {
        let item = self
            .queue_item_by_id(item_id)
            .ok_or("Saved item no longer exists.")?;
        if matches!(item.backend, QueueBackend::GalleryDl(_)) {
            return Ok(());
        }
        if item.restored_chapters_unresolved {
            return Err(
                "Saved chapter boundaries could not be resolved. Select the download range again."
                    .into(),
            );
        }
        let metadata = item.metadata().ok_or("Wait for item analysis to finish.")?;
        validate_saved_selection(&item.selection, metadata)?;
        let index = self
            .queue_item_index_by_id(item_id)
            .ok_or("Saved item no longer exists.")?;
        let compatible = match item.selection.container_preference {
            DownloadContainerPreference::Mp4 => self.item_supports_mp4_download_container(index),
            DownloadContainerPreference::Webm => self.item_supports_webm_download_container(index),
            DownloadContainerPreference::Mkv => true,
            _ => true,
        };
        if !compatible {
            return Err("The saved output container is incompatible with the current formats. Select a container again.".into());
        }
        Ok(())
    }
}
