use super::*;
use super::delivery_conflict_preview::DeliveryConflictPreviewState;
use crate::infrastructure::download_workspace::{DeliveryBatch, DeliveryConflictDecision, DeliveryConflictPair};

pub(super) struct DeliveryConflictPrompt {
    pub(super) item_id: QueueItemId,
    pub(super) workflow_id: WorkflowRunId,
    pub(super) pairs: Vec<DeliveryConflictPair>,
    pub(super) can_replace: bool,
    pub(super) can_retain: bool,
    pub(super) response: Sender<DeliveryConflictDecision>,
    pub(super) preview: DeliveryConflictPreviewState,
}

impl AppState {
    pub(super) fn begin_delivery_batch(&mut self) {
        // Only runs queued by this action (including existing pending runs)
        // participate. A new explicit Download action resets the decision.
        // Retain any still-active owner if a future caller permits overlap.
        // Current batch entry points already reject active downloads.
        let active = &self.active_workflows;
        self.delivery_batch_runs.retain(|id, _| active.contains_key(id));
        let batch = Arc::new(DeliveryBatch::default());
        for item in &self.queue_items {
            if !matches!(&item.backend, QueueBackend::YtDlp) { continue; }
            if let Some(run) = item.workflows.iter().rev().find(|run| run.kind == WorkflowKind::DownloadMedia) {
                if run.state == WorkflowState::Queued {
                    self.delivery_batch_runs.insert(run.id, batch.clone());
                }
            }
        }
    }

    pub(super) fn bind_delivery_batch(&mut self, queued: Option<WorkflowRunId>, active: WorkflowRunId) -> Option<Arc<DeliveryBatch>> {
        // A direct/single download has its own independent scope.
        let batch = queued.and_then(|id| self.delivery_batch_runs.remove(&id));
        if let Some(batch) = &batch { self.delivery_batch_runs.insert(active, batch.clone()); }
        batch
    }

    pub(super) fn enqueue_delivery_conflict(&mut self, prompt: DeliveryConflictPrompt) {
        if self.delivery_conflict_is_current(prompt.item_id, prompt.workflow_id) {
            let saved = self.delivery_batch_runs.get(&prompt.workflow_id).and_then(|batch| batch.decision());
            if let Some(decision) = saved.filter(|decision| match decision {
                DeliveryConflictDecision::Cancel => prompt.can_retain,
                DeliveryConflictDecision::Replace => prompt.can_replace,
                DeliveryConflictDecision::KeepBoth => true,
            }) {
                // Cancel is automatic only after the current complete family
                // has a verified, replayable journal. Affirmative choices
                // are policies, not authorization to replace this file.
                // The locked resolver protects prior targets and independently
                // rejects changed originals with an explicit error. A target
                // known to be unsafe for Replace receives an individual
                // prompt; it must not fail merely because of the saved policy.
                let _ = prompt.response.send(decision);
                return;
            }
            self.delivery_conflicts.push_back(prompt);
        }
        // A stale request drops its sender and releases the worker.
    }

    fn delivery_conflict_is_current(&self, item_id: QueueItemId, workflow_id: WorkflowRunId) -> bool {
        self.active_workflows.get(&workflow_id).is_some_and(|active| {
            active.item_id == item_id && active.cancel_requested.as_ref()
                .is_some_and(|flag| !flag.load(Ordering::Relaxed))
        })
    }

    pub(super) fn prune_delivery_conflicts(&mut self) {
        let active = &self.active_workflows;
        if !self.delivery_batch_runs.is_empty() {
            let queued: std::collections::HashSet<_> = self.queue_items.iter().filter_map(|item| {
                item.workflows.iter().rev().find(|run| run.kind == WorkflowKind::DownloadMedia)
                    .filter(|run| run.state == WorkflowState::Queued).map(|run| run.id)
            }).collect();
            self.delivery_batch_runs.retain(|id, _| active.contains_key(id) || queued.contains(id));
        }
        self.delivery_conflicts.retain(|prompt| active.get(&prompt.workflow_id).is_some_and(|workflow| {
            workflow.item_id == prompt.item_id && workflow.cancel_requested.as_ref()
                .is_some_and(|flag| !flag.load(Ordering::Relaxed))
        }));
    }

    pub(crate) fn pending_delivery_conflict(&self) -> Option<(&[DeliveryConflictPair], bool)> {
        self.delivery_conflicts.front().map(|prompt| (prompt.pairs.as_slice(), prompt.can_replace))
    }

    pub(crate) fn start_delivery_conflict_preview(&mut self, ctx: &impl super::thumbnail_surface::PreviewSurface) {
        if let Some(prompt) = self.delivery_conflicts.front_mut() {
            prompt.preview.start(&prompt.pairs, ctx);
        }
    }

    pub(crate) fn poll_delivery_conflict_preview(&mut self, ctx: &impl super::thumbnail_surface::PreviewSurface) {
        let decision = self.delivery_conflicts.front_mut().and_then(|prompt| {
            prompt.preview.poll(ctx);
            if prompt.preview.running() { None } else { prompt.preview.decision.take() }
        });
        if let Some(decision) = decision { self.resolve_delivery_conflict(decision); }
    }

    pub(crate) fn pending_delivery_conflict_previews(&self) -> Option<(&[[DeliveryConflictPreview; 2]], bool)> {
        self.delivery_conflicts.front().map(|prompt| (prompt.preview.files.as_slice(), prompt.preview.decision.is_some()))
    }

    pub(crate) fn resolve_delivery_conflict(&mut self, decision: DeliveryConflictDecision) {
        if let Some(prompt) = self.delivery_conflicts.front_mut() {
            prompt.preview.stop();
            // A third-party Shell provider may briefly open the source/target. Do not
            // race our own affirmative delivery against that access. Cancel remains
            // immediately available; no GUI wait or synchronous thread join.
            if decision != DeliveryConflictDecision::Cancel && prompt.preview.running() {
                prompt.preview.decision = Some(decision);
                return;
            }
        }
        if let Some(prompt) = self.delivery_conflicts.pop_front() {
            let explicit = self.delivery_conflict_is_current(prompt.item_id, prompt.workflow_id)
                && (decision != DeliveryConflictDecision::Replace || prompt.can_replace);
            // Never turn a stale workflow, Stop/Remove, or rejected Replace
            // into a user decision for the remaining batch. Only a replayable
            // cancellation is eligible for automatic use on later items.
            if explicit && (decision != DeliveryConflictDecision::Cancel || prompt.can_retain) {
                if let Some(batch) = self.delivery_batch_runs.get(&prompt.workflow_id) { batch.remember(decision); }
            }
            let _ = prompt.response.send(if explicit { decision } else { DeliveryConflictDecision::Cancel });
        }
    }
}
