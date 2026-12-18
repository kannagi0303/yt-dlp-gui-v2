use super::*;
use super::workflow_runtime::{AnalysisLifetime, DirectAnalysisOwner, PendingAnalysisRecovery};

impl AppState {
    pub(super) fn enqueue_item_analysis(&mut self, item_id: QueueItemId, source: String) {
        self.direct_analysis_owner = None;
        let workflow_id = self.alloc_workflow_run_id();
        self.register_active_workflow(
            item_id,
            workflow_id,
            WorkflowKind::AnalyzeMetadata,
            ToolKind::YtDlp,
        );
        if let Some(item) = self.queue_item_mut_by_id(item_id) {
            item.metadata_state = MetadataState::Queued;
            item.last_error = None;
            let mut run = WorkflowRun::new(
                workflow_id,
                WorkflowKind::AnalyzeMetadata,
                ToolKind::YtDlp,
                WorkflowState::Queued,
            );
            run.detail = source.clone();
            item.workflows.push(run);
            item.metadata_state = MetadataState::Running;
            if let Some(run) = item
                .workflows
                .iter_mut()
                .rev()
                .find(|run| run.kind == WorkflowKind::AnalyzeMetadata)
            {
                run.state = WorkflowState::Running;
                run.detail = source.clone();
            }
        }

        self.last_action =
            i18n::format_fixed_english("Analyzing: {source}", &[("{source}", source.as_str())]);
        self.spawn_analyze_worker(
            source,
            Some(item_id),
            Some(workflow_id),
            self.should_use_cookies_for_item(item_id),
        );
    }

    pub(super) fn spawn_analyze_worker(
        &mut self,
        source: String,
        target_item_id: Option<QueueItemId>,
        workflow_id: Option<WorkflowRunId>,
        use_cookies: bool,
    ) {
        // Assign ownership before setup: even a synchronous validation error
        // must not overwrite a later admitted direct request.
        let token = if target_item_id.is_none() && workflow_id.is_none() {
            let owner = DirectAnalysisOwner {
                lifetime: AnalysisLifetime::new(), source: source.clone(), mode: self.app_mode,
                queue_sources: self.queue_items.iter().map(|item| (item.id, item.source_url.clone())).collect(),
            };
            let token = owner.lifetime.token();
            self.direct_analysis_owner = Some(owner);
            token
        } else {
            let Some(workflow) = workflow_id.and_then(|id| self.active_workflows.get_mut(&id))
                .filter(|workflow| Some(workflow.item_id) == target_item_id
                    && workflow.kind == WorkflowKind::AnalyzeMetadata) else { return; };
            let token = Arc::new(AtomicBool::new(false));
            if let Some(old) = workflow.cancel_requested.replace(token.clone()) {
                crate::infrastructure::passive_use_events::revoke_analysis_owner(&old);
            }
            token
        };
        if let Err(error) = self.ensure_yt_dlp_ready() {
            let _ = self.analyze_result_tx.send(AnalyzeResult {
                source,
                target_item_id,
                workflow_id,
                used_cookies: use_cookies,
                tool_log_action_id: None,
                command_line: None,
                result: Err(error),
                passive_failure: None,
                analysis_token: token,
                is_recovery: false,
                completed_use: None,
            });
            return;
        }

        if let Err(error) = self.tool_paths.validate_cookie_setup(use_cookies) {
            let _ = self.analyze_result_tx.send(AnalyzeResult {
                source,
                target_item_id,
                workflow_id,
                used_cookies: use_cookies,
                tool_log_action_id: None,
                command_line: None,
                result: Err(error),
                passive_failure: None,
                analysis_token: token,
                is_recovery: false,
                completed_use: None,
            });
            return;
        }

        let tool_log_action_id =
            Some(self.push_tool_log_action(self.app_mode.config_value(), "analyze"));

        let tool_paths = self.tool_paths.clone();
        let tx = self.analyze_result_tx.clone();
        let source_for_worker = source.clone();
        thread::spawn(move || {
            if token.load(Ordering::Acquire) {
                let _ = tx.send(AnalyzeResult {
                    source: source_for_worker, target_item_id, workflow_id, used_cookies: use_cookies,
                    tool_log_action_id, command_line: None, result: Err("Analysis cancelled".into()),
                    passive_failure: None, analysis_token: token, is_recovery: false, completed_use: None,
                });
                return;
            }
            let mut passive = crate::infrastructure::passive_use_events::UseScope::begin_analysis();
            let output = crate::infrastructure::yt_dlp_source_analysis::analyze_desktop_source(&tool_paths, &source_for_worker, use_cookies)
                .and_then(|output| match output {
                    crate::infrastructure::yt_dlp_source_analysis::DesktopSourceAnalysis::Single(output)
                        if !output.json.get("entries").is_some_and(Value::is_array) => Ok(output),
                    crate::infrastructure::yt_dlp_source_analysis::DesktopSourceAnalysis::Single(_)
                    | crate::infrastructure::yt_dlp_source_analysis::DesktopSourceAnalysis::Playlist => Err(AnalyzeError {message: "This URL is a playlist. Use Standard Mode Batch import instead of single-video analysis.".into(), command_line: None}),
                });
            let (result, command_line) = analyze_output_parts(output);
            let success = result.is_ok();
            let passive_failure = if !success {
                passive.take_failed_analysis().map(|event| PendingAnalysisRecovery {
                    event, tools: tool_paths, cancelled: Some(token.clone()),
                })
            } else { None };
            let completed_use = passive.complete_native(success && !token.load(Ordering::Acquire), false);
            let _ = tx.send(AnalyzeResult {
                source: source_for_worker,
                target_item_id,
                workflow_id,
                used_cookies: use_cookies,
                tool_log_action_id,
                command_line,
                result,
                passive_failure,
                analysis_token: token,
                is_recovery: false,
                completed_use,
            });
        });
    }

    /// Existing GUI result polling owns direct-input cancellation. No new
    /// timer/worker: changing source or mode invalidates the exact owner.
    pub(super) fn refresh_direct_analysis_owner(&mut self) {
        if self.direct_analysis_owner.as_ref().is_some_and(|owner| {
            !owner.matches_input(self.primary_candidate_url().as_deref(), self.app_mode)
                || !owner.matches_queue(&self.queue_items)
                || self.gallery_route_pending || self.is_adding_batch || self.audio_url_preflight_pending
                || self.gallery_route_prompt.is_some() || self.gallery_downloader_choice_prompt.is_some()
                || self.youtube_playlist_prompt.is_some() || !self.active_workflows.is_empty()
        }) { self.direct_analysis_owner = None; }
    }

    pub(super) fn is_current_direct_analysis(&self, source: &str, token: &Arc<AtomicBool>) -> bool {
        self.direct_analysis_owner.as_ref().is_some_and(|owner| {
            owner.lifetime.owns(token) && owner.source == source
                && owner.matches_input(self.primary_candidate_url().as_deref(), self.app_mode)
        })
    }

    pub(super) fn is_current_analysis_recovery(
        &self, item_id: Option<QueueItemId>, workflow_id: Option<WorkflowRunId>,
        source: &str, token: &Arc<AtomicBool>,
    ) -> bool {
        if item_id.is_none() && workflow_id.is_none() {
            return self.is_current_direct_analysis(source, token);
        }
        let (Some(item_id), Some(workflow_id)) = (item_id, workflow_id) else { return false; };
        let Some(owner) = self.active_workflows.get(&workflow_id) else { return false; };
        !token.load(Ordering::Acquire)
            && owner.item_id == item_id && owner.kind == WorkflowKind::AnalyzeMetadata
            && owner.cancel_requested.as_ref().is_some_and(|current| Arc::ptr_eq(current, token))
            && self.queue_item_by_id(item_id).is_some_and(|item| {
                // Preserve canonical deduplication (the original item URL may
                // differ from the requested URL). Reject a retargeted item.
                owner.analysis_item_source.as_deref() == Some(item.source_url.as_str())
                    && matches!(item.metadata_state, MetadataState::Queued | MetadataState::Running)
                    && item.workflows.iter().any(|run| run.id == workflow_id
                        && run.kind == WorkflowKind::AnalyzeMetadata && run.state == WorkflowState::Running
                        && run.detail == source)
            })
            && !self.active_workflows.values().any(|workflow| {
                workflow.item_id == item_id && workflow.workflow_id != workflow_id
                    && workflow.kind == WorkflowKind::AnalyzeMetadata
                    && !workflow.cancel_requested.as_ref().is_some_and(|other| other.load(Ordering::Acquire))
            })
    }

    /// Called by the UI only after its existing Cookie fallback decision and
    /// current-owner checks. Hold the original error until the operation ends.
    /// A replay result cannot itself contain a new failure recovery request.
    pub(super) fn spawn_passive_analysis_recovery(
        &mut self, pending: PendingAnalysisRecovery, source: String,
        item_id: Option<QueueItemId>, workflow_id: Option<WorkflowRunId>,
        use_cookies: bool, original_error: String,
    ) -> Result<(), String> {
        use crate::infrastructure::passive_use_events::{AnalysisRecoveryResult, recover_failed_analysis};
        let PendingAnalysisRecovery { event, tools, cancelled } = pending;
        let Some(token) = cancelled else { return Err(original_error); };
        if !self.is_current_analysis_recovery(item_id, workflow_id, &source, &token) {
            return Err(original_error);
        }
        let tx = self.analyze_result_tx.clone();
        let log_id = Some(self.push_tool_log_action(self.app_mode.config_value(), "analyze recovery"));
        let error_on_spawn = original_error.clone();
        let result = thread::Builder::new().name("yt-dlp-analysis-recovery".into()).spawn(move || {
            let (result, command_line) = match recover_failed_analysis(event, &tools, &source, use_cookies, token.clone()) {
                AnalysisRecoveryResult::NotRetried => (Err(original_error), None),
                AnalysisRecoveryResult::Retried(output) => {
                    let (result, command_line) = analyze_output_parts(output);
                    let result = result.map_err(|retry_error| format!("{original_error}\nAfter updating yt-dlp, analysis retry failed: {retry_error}"));
                    (result, command_line)
                }
            };
            let _ = tx.send(AnalyzeResult {
                source, target_item_id: item_id, workflow_id, used_cookies: use_cookies,
                tool_log_action_id: log_id, command_line, result, passive_failure: None,
                analysis_token: token,
                is_recovery: true,
                completed_use: None,
            });
        });
        if result.is_err() { return Err(error_on_spawn); }
        self.last_action = "Checking yt-dlp after analysis failure...".to_owned();
        Ok(())
    }

    pub(super) fn disable_missing_aria2_for_request(&self, request: &mut DownloadRequest) -> bool {
        if !request.use_aria2 || request.target_kind == DownloadTargetKind::Subtitle {
            return false;
        }

        if dependency_tool_exists(&self.tool_paths.aria2c) {
            return false;
        }

        request.use_aria2 = false;
        true
    }

    pub(super) fn start_download_task_at(
        &mut self,
        item_id: QueueItemId,
        emit_json: bool,
    ) -> Result<(), String> {
        if self.has_running_download_workflow() {
            let error = "A download is already running. Please wait for it to finish.".to_owned();
            self.last_action = error.clone();
            return Err(error);
        }
        // A pending pointer is only a candidate, not authority. Compare the
        // durable launch choices before asking for extractor metadata or tools.
        let managed_post_process_settings = (self.config.post_download_conversion_enabled
            && resolve_transcode_plan(&self.config.transcode_intent).is_executable())
            .then(|| self.config.transcode_intent.clone());
        let replay_only = self.queue_item_by_id(item_id).is_some_and(|item| {
            Self::item_can_own_pending_delivery(item)
                && !item.workflows.iter().any(|run| run.kind == WorkflowKind::AnalyzeMetadata
                    && matches!(run.state, WorkflowState::Queued | WorkflowState::Running))
                && item.pending_delivery.as_ref().is_some_and(|record| {
                    crate::infrastructure::download_workspace::pending_queue_selection(item)
                        .is_some_and(|selection| crate::infrastructure::download_workspace::can_replay_pending(
                            record, item, &self.tool_paths, managed_post_process_settings.as_ref(), &selection))
                })
        });
        if !replay_only && self.saved_download_refresh_already_analyzing(item_id) {
            let error = "Wait for current analysis to finish before downloading this item.".to_owned();
            self.last_action = error.clone();
            return Err(error);
        }
        if !replay_only && self.refresh_restored_queue_item(
            item_id,
            super::queue_reanalysis_actions::QueueRefreshAction::Download,
        ) {
            return Ok(());
        }
        if self
            .queue_item_by_id(item_id)
            .is_some_and(|item| matches!(&item.backend, QueueBackend::GalleryDl(_)))
        {
            return self.start_gallery_download(item_id);
        }
        let Some(task_index) = self.queue_item_index_by_id(item_id) else {
            let error = "Target download item was not found.".to_owned();
            self.last_action = error.clone();
            return Err(error);
        };

        if !replay_only {
            if let Err(error) = self.ensure_yt_dlp_ready() {
                self.mark_download_preflight_failed(item_id, &error);
                self.last_action = error.clone();
                return Err(error);
            }
        }

        let Some(item) = self.queue_items.get(task_index) else {
            let error = "Analyze the video before starting download.".to_owned();
            self.last_action = error.clone();
            return Err(error);
        };

        if !replay_only && item.metadata_loaded() {
            if let Err(error) = self.validate_queue_item_saved_selection(item_id) {
                self.mark_download_preflight_failed(item_id, &error);
                self.last_action = error.clone();
                return Err(error);
            }
        }
        let item = &self.queue_items[task_index];

        let queue_owner = crate::app::download_worker::QueueDeliveryOwner {
            owner: item.persistent_id.clone(), record: item.pending_delivery.clone(),
            selection: crate::infrastructure::download_workspace::pending_queue_selection(item),
            replay_only,
        };
        let title = item.title.clone();
        let source_url = item.source_url.clone();
        let (
            resolved_audio_selector,
            format_selector,
            resolved_audio_ext,
            subtitle_lang,
            subtitle_ext,
            subtitle_source_ext,
            subtitle_url,
            write_auto_subs,
            subtitle_is_auto_translated,
        ) = if item.metadata_loaded() {
            let (resolved_audio_selector, format_selector) = self
                .resolve_download_format_selection(
                    &item.selection.video_selector,
                    &item.selection.audio_selector,
                    item.metadata(),
                );
            let resolved_audio_ext =
                self.format_extension_by_id(&resolved_audio_selector, item.metadata());
            let subtitle_track = self
                .subtitle_track_by_id(&item.selection.subtitle_selector, item.metadata())
                .cloned();
            let subtitle_lang = subtitle_track
                .as_ref()
                .map(|track| track.download_language_code.clone());
            let subtitle_ext = subtitle_track
                .as_ref()
                .map(|track| track.ext.clone())
                .unwrap_or_default();
            let subtitle_source_ext = subtitle_ext.clone();
            let subtitle_url = subtitle_track.as_ref().map(|track| track.url.clone());
            let write_auto_subs = subtitle_track
                .as_ref()
                .is_some_and(|track| track.source == SubtitleSource::Automatic);
            let subtitle_is_auto_translated = subtitle_track.as_ref().is_some_and(|track| {
                track.source == SubtitleSource::Automatic && track.target_language_code.is_some()
            });
            (
                resolved_audio_selector,
                format_selector,
                resolved_audio_ext,
                subtitle_lang,
                subtitle_ext,
                subtitle_source_ext,
                subtitle_url,
                write_auto_subs,
                subtitle_is_auto_translated,
            )
        } else {
            (
                String::new(),
                String::new(),
                String::new(),
                None,
                String::new(),
                String::new(),
                None,
                false,
                false,
            )
        };

        let mut request = DownloadRequest {
            target_kind: DownloadTargetKind::Normal,
            url: source_url.clone(),
            playlist_index: item.playlist_index,
            format_selector,
            video_selector: item.selection.video_selector.clone(),
            audio_selector: resolved_audio_selector,
            is_muxed_video: item.metadata_loaded() && self.item_uses_muxed_video(task_index),
            video_ext: if item.metadata_loaded() {
                self.format_extension_by_id(&item.selection.video_selector, item.metadata())
            } else {
                String::new()
            },
            audio_ext: resolved_audio_ext,
            merge_output_container: self
                .item_download_container_override(task_index)
                .map(str::to_owned),
            output_extension_override: self
                .item_download_output_extension_override(task_index)
                .map(str::to_owned),
            upload_date: item
                .metadata()
                .map(|metadata| metadata.upload_date_text.clone())
                .unwrap_or_default(),
            subtitle_lang,
            subtitle_ext,
            subtitle_source_ext,
            subtitle_url,
            write_auto_subs,
            subtitle_is_auto_translated,
            write_subtitles: item.selection.write_subtitles,
            embed_subtitles: item.selection.embed_subtitles,
            write_chapters: item.selection.write_chapters,
            embed_chapters: item.selection.embed_chapters,
            write_thumbnail: item.selection.write_thumbnail,
            embed_thumbnail: item.selection.embed_thumbnail,
            use_cookies: self.should_use_cookies_for_item(item_id),
            use_aria2: item.selection.use_aria2,
            emit_json,
            output_path: None,
            output_dir: item.selection.output_dir.clone(),
            file_name: if item.metadata_loaded() {
                normal_download_base_name(&item.selection.file_name)
            } else {
                String::new()
            },
            download_section_args: self.item_download_section_arguments(task_index),
        };

        let aria2_fallback = !replay_only && self.disable_missing_aria2_for_request(&mut request);

        if !replay_only {
            if let Err(error) = self.tool_paths.validate_cookie_setup(request.use_cookies) {
                self.mark_download_preflight_failed(item_id, &error);
                self.last_action = error.clone();
                return Err(error);
            }
        }

        let queued_run = self.queue_items[task_index].workflows.iter().rev()
            .find(|run| run.kind == WorkflowKind::DownloadMedia)
            .filter(|run| run.state == WorkflowState::Queued)
            .map(|run| run.id);
        let workflow_id = self.alloc_workflow_run_id();
        let delivery_batch = self.bind_delivery_batch(queued_run, workflow_id);
        self.register_active_workflow(
            item_id,
            workflow_id,
            WorkflowKind::DownloadMedia,
            ToolKind::YtDlp,
        );
        if let Some(item) = self.queue_items.get_mut(task_index) {
            reset_item_for_new_work(item, DownloadTargetKind::Normal);
            if replay_only {
                item.progress.video = 100.0;
                item.progress.audio = 100.0;
            }
            item.completed_selection = None;
            if let Some(run) = item.workflows.iter_mut().rev().find(|run| {
                run.kind == WorkflowKind::DownloadMedia
                    && matches!(run.state, WorkflowState::Queued | WorkflowState::Failed)
            }) {
                run.id = workflow_id;
                run.state = WorkflowState::Running;
                run.progress = 0.0;
                run.detail = source_url.clone();
                run.output_path = None;
                run.error = None;
            } else {
                let mut run = WorkflowRun::new(
                    workflow_id,
                    WorkflowKind::DownloadMedia,
                    ToolKind::YtDlp,
                    WorkflowState::Running,
                );
                run.detail = source_url.clone();
                item.workflows.push(run);
            }
        }
        self.last_action = if replay_only {
            "Delivering retained download...".to_owned()
        } else if aria2_fallback {
            i18n::format_fixed_english(
                "Downloading: {title} (Aria2 not found; using yt-dlp native download)",
                &[("{title}", title.as_str())],
            )
        } else {
            i18n::format_fixed_english("Downloading: {title}", &[("{title}", title.as_str())])
        };

        let tool_paths = self.tool_paths.clone();
        let tx = self.download_result_tx.clone();
        let child_handle = Arc::new(Mutex::new(None));
        let cancel_requested = Arc::new(AtomicBool::new(false));
        self.attach_active_download_process(
            workflow_id,
            child_handle.clone(),
            cancel_requested.clone(),
        );

        // The conversion and queue choices were frozen above, before admission.
        thread::spawn(move || {
            let _ = run_download_worker(
                tool_paths,
                request,
                item_id,
                workflow_id,
                WorkflowKind::DownloadMedia,
                managed_post_process_settings,
                delivery_batch,
                Some(queue_owner),
                tx,
                child_handle,
                cancel_requested,
                false,
            );
        });

        Ok(())
    }

    pub fn item_export_initial_directory(&self, item_index: usize) -> Option<PathBuf> {
        let item = self.queue_items.get(item_index)?;
        resolve_output_dir(&item.selection.output_dir).ok()
    }

    pub fn item_export_default_name(
        &self,
        item_index: usize,
        kind: DownloadTargetKind,
    ) -> Option<String> {
        let item = self.queue_items.get(item_index)?;
        let base_name = if item.selection.file_name.trim().is_empty() {
            sanitize_file_name_for_windows(item.title.trim())
        } else {
            sanitize_file_name_for_windows(item.selection.file_name.trim())
        };
        let default_ext = self.item_export_default_extension(item_index, kind)?;
        Some(format!("{base_name}.{default_ext}"))
    }

    pub fn item_export_default_extension(
        &self,
        item_index: usize,
        kind: DownloadTargetKind,
    ) -> Option<String> {
        let item = self.queue_items.get(item_index)?;
        let metadata = item.metadata()?;
        match kind {
            DownloadTargetKind::Video => {
                let ext =
                    self.format_extension_by_id(&item.selection.video_selector, Some(metadata));
                normalized_export_extension(&ext).or_else(|| Some("mkv".to_owned()))
            }
            DownloadTargetKind::Audio => {
                let resolved_audio_selector = self
                    .resolve_download_format_selection(
                        &item.selection.video_selector,
                        &item.selection.audio_selector,
                        Some(metadata),
                    )
                    .0;
                let codec = self.format_codec_by_id(&resolved_audio_selector, Some(metadata));
                normalized_export_extension(&codec)
                    .or_else(|| {
                        let ext =
                            self.format_extension_by_id(&resolved_audio_selector, Some(metadata));
                        normalized_export_extension(&ext)
                    })
                    .or_else(|| Some("m4a".to_owned()))
            }
            DownloadTargetKind::Subtitle => {
                let track = self.subtitle_track_by_id(&item.selection.subtitle_selector, Some(metadata))?;
                let ext = crate::infrastructure::export_dialog::subtitle_default_extension(
                    &track.download_language_code,
                );
                Some(ext.to_owned())
            }
            DownloadTargetKind::Normal => self.item_main_download_default_extension(item_index),
        }
    }

    pub fn item_main_download_default_extension(&self, item_index: usize) -> Option<String> {
        let item = self.queue_items.get(item_index)?;
        let metadata = item.metadata()?;
        let (resolved_audio_selector, _) = self.resolve_download_format_selection(
            &item.selection.video_selector,
            &item.selection.audio_selector,
            Some(metadata),
        );
        let video_ext = self.format_extension_by_id(&item.selection.video_selector, Some(metadata));
        let audio_ext = self.format_extension_by_id(&resolved_audio_selector, Some(metadata));
        Some(normal_download_default_extension(
            self.item_download_container_override(item_index),
            self.item_uses_muxed_video(item_index),
            &video_ext,
            &audio_ext,
        ))
    }

    pub fn start_item_export(
        &mut self,
        item_id: QueueItemId,
        kind: DownloadTargetKind,
        output_path: String,
    ) -> Result<(), String> {
        let Some(item_index) = self.queue_item_index_by_id(item_id) else {
            return Err("Target export item was not found.".to_owned());
        };
        if !self.item_can_export(item_index, kind) {
            return Err("This item cannot be exported right now.".to_owned());
        }

        if let Err(error) = self.ensure_yt_dlp_ready() {
            if let Some(item) = self.queue_items.get_mut(item_index) {
                item.last_error = Some(error.clone());
            }
            self.last_action = error.clone();
            return Err(error);
        }
        if self.has_running_download_workflow() {
            let error =
                "A download or export is already running. Please wait for it to finish.".to_owned();
            self.last_action = error.clone();
            return Err(error);
        }

        let Some(item) = self.queue_items.get(item_index) else {
            return Err("Target export item was not found.".to_owned());
        };
        let Some(metadata) = item.metadata() else {
            return Err("Analyze the video before exporting.".to_owned());
        };
        let item_title = item.title.clone();
        let source_url = item.source_url.clone();
        let selected_video = item.selection.video_selector.clone();
        let selected_audio = item.selection.audio_selector.clone();
        let selected_subtitle_track = self
            .subtitle_track_by_id(&item.selection.subtitle_selector, Some(metadata))
            .cloned();
        let item_use_aria2 = item.selection.use_aria2;
        let item_write_thumbnail = item.selection.write_thumbnail;
        let item_embed_thumbnail = item.selection.embed_thumbnail;

        let (
            subtitle_lang,
            subtitle_ext,
            subtitle_source_ext,
            subtitle_url,
            write_auto_subs,
            subtitle_is_auto_translated,
        ) = if kind == DownloadTargetKind::Subtitle {
            let Some(track) = selected_subtitle_track.as_ref() else {
                return Err("Choose subtitles before exporting.".to_owned());
            };
            (
                Some(track.download_language_code.clone()),
                track.ext.clone(),
                track.ext.clone(),
                Some(track.url.clone()),
                track.source == SubtitleSource::Automatic,
                track.source == SubtitleSource::Automatic && track.target_language_code.is_some(),
            )
        } else {
            (None, String::new(), String::new(), None, false, false)
        };

        let target_path = normalize_export_target_path(
            &output_path,
            self.item_export_default_extension(item_index, kind)
                .as_deref(),
        );
        let export_ext = Path::new(&target_path)
            .extension()
            .and_then(|value| value.to_str())
            .and_then(normalized_export_extension)
            .ok_or_else(|| "Specify a file extension.".to_owned())?;
        if kind == DownloadTargetKind::Subtitle {
            crate::infrastructure::export_dialog::validate_subtitle_extension(subtitle_lang.as_deref(), &export_ext)?;
        } else {
            validate_export_extension(kind, &export_ext)?;
        }

        let (audio_selector, _) = self.resolve_download_format_selection(
            &selected_video,
            &selected_audio,
            Some(metadata),
        );
        let resolved_audio_ext = self.format_extension_by_id(&audio_selector, Some(metadata));
        let mut request = DownloadRequest {
            target_kind: kind,
            url: source_url.clone(),
            playlist_index: item.playlist_index,
            format_selector: match kind {
                DownloadTargetKind::Video => selected_video.clone(),
                DownloadTargetKind::Audio => audio_selector.clone(),
                DownloadTargetKind::Normal | DownloadTargetKind::Subtitle => String::new(),
            },
            video_selector: if kind == DownloadTargetKind::Subtitle {
                String::new()
            } else {
                selected_video.clone()
            },
            audio_selector: if kind == DownloadTargetKind::Subtitle {
                String::new()
            } else {
                audio_selector
            },
            is_muxed_video: false,
            video_ext: if kind == DownloadTargetKind::Subtitle {
                String::new()
            } else {
                self.format_extension_by_id(&selected_video, Some(metadata))
            },
            audio_ext: if kind == DownloadTargetKind::Subtitle {
                String::new()
            } else {
                resolved_audio_ext
            },
            merge_output_container: None,
            output_extension_override: None,
            upload_date: metadata.upload_date_text.clone(),
            subtitle_lang,
            subtitle_ext: if kind == DownloadTargetKind::Subtitle {
                export_ext.clone()
            } else {
                subtitle_ext
            },
            subtitle_source_ext,
            subtitle_url,
            write_auto_subs,
            subtitle_is_auto_translated,
            write_subtitles: false,
            embed_subtitles: false,
            write_chapters: false,
            embed_chapters: false,
            write_thumbnail: matches!(kind, DownloadTargetKind::Video) && item_write_thumbnail,
            embed_thumbnail: matches!(kind, DownloadTargetKind::Video) && item_embed_thumbnail,
            use_cookies: self.should_use_cookies_for_item(item_id),
            use_aria2: kind != DownloadTargetKind::Subtitle && item_use_aria2,
            emit_json: false,
            output_path: Some(target_path.clone()),
            output_dir: String::new(),
            file_name: String::new(),
            download_section_args: if kind == DownloadTargetKind::Subtitle {
                Vec::new()
            } else {
                self.item_download_section_arguments(item_index)
            },
        };

        let aria2_fallback = self.disable_missing_aria2_for_request(&mut request);

        if let Err(error) = self.tool_paths.validate_cookie_setup(request.use_cookies) {
            if let Some(item) = self.queue_items.get_mut(item_index) {
                item.last_error = Some(error.clone());
            }
            return Err(error);
        }

        let workflow_id = self.alloc_workflow_run_id();
        self.register_active_workflow(
            item_id,
            workflow_id,
            WorkflowKind::ExportMedia,
            ToolKind::YtDlp,
        );
        if let Some(item) = self.queue_items.get_mut(item_index) {
            reset_item_for_new_work(item, kind);
            let mut run = WorkflowRun::new(
                workflow_id,
                WorkflowKind::ExportMedia,
                ToolKind::YtDlp,
                WorkflowState::Running,
            );
            run.detail = target_path.clone();
            item.workflows.push(run);
            item.last_error = None;
        }

        let action_text = match kind {
            DownloadTargetKind::Video => i18n::format_fixed_english(
                "Exporting video: {title}",
                &[("{title}", item_title.as_str())],
            ),
            DownloadTargetKind::Audio => i18n::format_fixed_english(
                "Exporting audio: {title}",
                &[("{title}", item_title.as_str())],
            ),
            DownloadTargetKind::Normal => i18n::format_fixed_english(
                "Downloading: {title}",
                &[("{title}", item_title.as_str())],
            ),
            DownloadTargetKind::Subtitle => i18n::format_fixed_english(
                "Exporting subtitles: {title}",
                &[("{title}", item_title.as_str())],
            ),
        };
        self.last_action = if aria2_fallback {
            i18n::format_fixed_english(
                "{action} (Aria2 not found; using yt-dlp native download)",
                &[("{action}", action_text.as_str())],
            )
        } else {
            action_text
        };

        let tool_paths = self.tool_paths.clone();
        let tx = self.download_result_tx.clone();
        let child_handle = Arc::new(Mutex::new(None));
        let cancel_requested = Arc::new(AtomicBool::new(false));
        self.attach_active_download_process(
            workflow_id,
            child_handle.clone(),
            cancel_requested.clone(),
        );
        thread::spawn(move || {
            let _ = run_download_worker(
                tool_paths,
                request,
                item_id,
                workflow_id,
                WorkflowKind::ExportMedia,
                None,
                None,
                None,
                tx,
                child_handle,
                cancel_requested,
                false,
            );
        });
        Ok(())
    }

    /// Only ordinary GUI media can own a retained delivery journal.
    fn item_can_own_pending_delivery(item: &QueueItem) -> bool {
        matches!(&item.backend, QueueBackend::YtDlp)
            && item.view_kind != QueueItemViewKind::MusicCompact
    }

    /// Retire a retained attempt before dropping its queue owner. A missing
    /// pointer is not proof of absence: the journal can be committed before
    /// the result event or queue snapshot reaches the desktop.
    pub(super) fn retire_item_pending_delivery(&mut self, index: usize) -> bool {
        let Some(item) = self.queue_items.get(index) else { return true; };
        if !Self::item_can_own_pending_delivery(item) { return true; }
        let resolved = crate::infrastructure::download_workspace::resolve_pending_record(
            &self.tool_paths.effective_cache_root(), &item.persistent_id, item.pending_delivery.as_deref());
        self.retire_resolved_item_pending_delivery(index, resolved)
    }

    fn retire_resolved_item_pending_delivery(&mut self, index: usize,
        resolved: Result<Option<std::path::PathBuf>, String>) -> bool {
        let result = resolved.and_then(|record| match record {
            Some(record) => crate::infrastructure::download_workspace::retire_pending(
                &record, &self.queue_items[index].persistent_id),
            None => Ok(()),
        });
        match result {
            Ok(()) => {
                let item = &mut self.queue_items[index];
                if item.pending_delivery.take().is_some() {
                    item.progress.video = 0.0;
                    item.progress.audio = 0.0;
                }
                true
            }
            Err(error) => {
                self.last_action = error.clone();
                eprintln!("[delivery] Retained item not removed: {error}");
                false
            }
        }
    }

    pub(super) fn retire_all_pending_deliveries(&mut self) -> bool {
        use crate::infrastructure::download_workspace::{find_pending_for_owners, pending_record_is_current};
        // Resolve existing pointers first, including previous cache roots.
        // One inventory handles all missing or stale pointers in this clear,
        // rather than enumerating the flat cache separately for every item.
        let mut owners = std::collections::HashSet::new();
        let mut resolved = Vec::new();
        for (index, item) in self.queue_items.iter().enumerate() {
            if !Self::item_can_own_pending_delivery(item) { continue; }
            let current = match item.pending_delivery.as_ref() {
                Some(record) => match pending_record_is_current(record, &item.persistent_id) {
                    Ok(true) => Some(record.clone()),
                    Ok(false) => None,
                    Err(error) => {
                        self.last_action = error;
                        return false;
                    }
                },
                None => None,
            };
            if current.is_none() { owners.insert(item.persistent_id.clone()); }
            resolved.push((index, current));
        }
        let mut found = match find_pending_for_owners(&self.tool_paths.effective_cache_root(), &owners) {
            Ok(found) => found,
            Err(error) => { self.last_action = error; return false; }
        };
        // Fail before retiring any family if an owner has ambiguous candidates.
        for (index, record) in &mut resolved {
            if record.is_some() { continue; }
            if let Some(mut candidates) = found.remove(&self.queue_items[*index].persistent_id) {
                if candidates.len() != 1 {
                    self.last_action = "Multiple retained deliveries for one queue item; no automatic reuse.".into();
                    return false;
                }
                *record = candidates.pop();
            }
        }
        for (index, record) in resolved {
            if !self.retire_resolved_item_pending_delivery(index, Ok(record)) { return false; }
        }
        true
    }

    pub fn clear_queue(&mut self) {
        if self.queue_structure_mutation_blocked("clearing the queue") {
            return;
        }

        if !self.retire_all_pending_deliveries() { return; }
        self.stop_music_playback();
        self.queue_items.clear();
        self.music.music_history_back.clear();
        self.music.music_history_forward.clear();
        self.music.music_reserved_next_item_id = None;
        self.last_action = "Queue cleared.".to_owned();
        self.save_active_audio_playlist_if_needed();
    }

    pub fn remove_queue_item(&mut self, item_id: QueueItemId) {
        let Some(index) = self.queue_item_index_by_id(item_id) else {
            return;
        };

        if self.item_has_cancellable_download_workflow(item_id) {
            if !self.pending_queue_removals.contains(&item_id) {
                self.pending_queue_removals.push(item_id);
            }
            self.cancel_item_download(item_id);
            // Removal intent is durable before safe worker cleanup finishes.
            // Closing immediately after X must not restore the removed task.
            self.save_queue_if_changed();
            return;
        }
        if !self.item_can_remove(index) {
            self.last_action = "Running items cannot be removed.".to_owned();
            return;
        }

        if !self.retire_item_pending_delivery(index) { return; }
        if self.music.music_player_current_item_id == Some(item_id) {
            self.stop_music_playback();
        }

        let removed = self.queue_items.remove(index);
        if self
            .music
            .music_chorus_pending_mix_target
            .as_ref()
            .is_some_and(|target| target.target_item_id == item_id)
        {
            self.cancel_music_radio_cue_pending();
        }
        // batch_input belongs to yt-dlp, not to a gallery item with the same URL.
        // Keep the source if another yt-dlp item still owns it.
        if matches!(&removed.backend, QueueBackend::YtDlp) {
            let removed_source_key = canonical_queue_source_key(&removed.source_url);
            if !self.queue_items.iter().any(|item| {
                matches!(&item.backend, QueueBackend::YtDlp)
                    && canonical_queue_source_key(&item.source_url) == removed_source_key
            }) {
                self.batch_input = self
                    .batch_input
                    .lines()
                    .map(str::trim)
                    .filter(|line| {
                        !line.is_empty() && canonical_queue_source_key(line) != removed_source_key
                    })
                    .collect::<Vec<_>>()
                    .join("\n");
            }
        }
        self.last_action =
            i18n::format_fixed_english("Removed: {title}", &[("{title}", removed.title.as_str())]);
        self.prune_music_navigation_state();
        self.save_active_audio_playlist_if_needed();
    }

    pub(super) fn finish_pending_queue_removal(&mut self, item_id: QueueItemId) {
        if self.pending_queue_removals.contains(&item_id)
            && !self
                .active_workflows
                .values()
                .any(|run| run.item_id == item_id)
        {
            self.pending_queue_removals.retain(|id| *id != item_id);
            self.remove_queue_item(item_id);
        }
    }

    pub fn primary_candidate_url(&self) -> Option<String> {
        let direct = self.url_input.trim();
        if !direct.is_empty() {
            return Some(direct.to_owned());
        }

        self.batch_input
            .lines()
            .map(str::trim)
            .find(|line| !line.is_empty())
            .map(ToOwned::to_owned)
    }
}
