use super::*;
use crate::infrastructure::download_workspace::DeliveryConflictDecision;

pub(super) struct DeliveryConflictPrompt {
    pub(super) item_id: QueueItemId,
    pub(super) workflow_id: WorkflowRunId,
    pub(super) paths: Vec<PathBuf>,
    pub(super) can_replace: bool,
    pub(super) response: Sender<DeliveryConflictDecision>,
}

impl AppState {
    pub(super) fn enqueue_delivery_conflict(&mut self, prompt: DeliveryConflictPrompt) {
        if self.delivery_conflict_is_current(prompt.item_id, prompt.workflow_id) {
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
        self.delivery_conflicts.retain(|prompt| active.get(&prompt.workflow_id).is_some_and(|workflow| {
            workflow.item_id == prompt.item_id && workflow.cancel_requested.as_ref()
                .is_some_and(|flag| !flag.load(Ordering::Relaxed))
        }));
    }

    pub(crate) fn pending_delivery_conflict(&self) -> Option<(&[PathBuf], bool)> {
        self.delivery_conflicts.front().map(|prompt| (prompt.paths.as_slice(), prompt.can_replace))
    }

    pub(crate) fn resolve_delivery_conflict(&mut self, decision: DeliveryConflictDecision) {
        if let Some(prompt) = self.delivery_conflicts.pop_front() {
            let approved = if self.delivery_conflict_is_current(prompt.item_id, prompt.workflow_id)
                && (decision != DeliveryConflictDecision::Replace || prompt.can_replace) { decision }
                else { DeliveryConflictDecision::Cancel };
            let _ = prompt.response.send(approved);
        }
    }
}
