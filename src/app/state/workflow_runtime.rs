use std::process::Child;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};

use crate::domain::{QueueItemId, ToolKind, WorkflowKind, WorkflowRunId};

/// A GUI-owned analysis lifetime. A worker may retain a clone of the token,
/// but replacing/dropping the owner always revokes the old authorization.
pub(super) struct AnalysisLifetime(Arc<AtomicBool>);

impl AnalysisLifetime {
    pub(super) fn new() -> Self { Self(Arc::new(AtomicBool::new(false))) }
    pub(super) fn token(&self) -> Arc<AtomicBool> { self.0.clone() }
    pub(super) fn owns(&self, token: &Arc<AtomicBool>) -> bool {
        Arc::ptr_eq(&self.0, token) && !token.load(Ordering::Acquire)
    }
}

impl Drop for AnalysisLifetime {
    fn drop(&mut self) {
        crate::infrastructure::passive_use_events::revoke_analysis_owner(&self.0);
    }
}

pub(super) struct DirectAnalysisOwner {
    pub(super) lifetime: AnalysisLifetime,
    pub(super) source: String,
    pub(super) mode: super::AppMode,
    // The direct result replaces the preview queue. A structurally changed
    // queue belongs to a later action, even if the input URL is unchanged.
    pub(super) queue_sources: Vec<(QueueItemId, String)>,
}

impl DirectAnalysisOwner {
    pub(super) fn matches_input(&self, source: Option<&str>, mode: super::AppMode) -> bool {
        source == Some(self.source.as_str()) && self.mode == mode
    }

    pub(super) fn matches_queue(&self, items: &[crate::domain::QueueItem]) -> bool {
        self.queue_sources.len() == items.len()
            && self.queue_sources.iter().zip(items).all(|((id, source), item)| {
                *id == item.id && source == &item.source_url
            })
    }
}

pub(super) struct ActiveWorkflow {
    pub(super) item_id: QueueItemId,
    pub(super) workflow_id: WorkflowRunId,
    pub(super) kind: WorkflowKind,
    pub(super) tool: ToolKind,
    // Store the existing item's actual URL separately from the command URL:
    // canonical deduplication may reuse an item with an equivalent spelling.
    pub(super) analysis_item_source: Option<String>,
    pub(super) download_child: Option<Arc<Mutex<Option<Child>>>>,
    pub(super) cancel_requested: Option<Arc<AtomicBool>>,
}

pub(super) struct AnalyzeResult {
    pub(super) source: String,
    pub(super) target_item_id: Option<QueueItemId>,
    pub(super) workflow_id: Option<WorkflowRunId>,
    pub(super) used_cookies: bool,
    pub(super) tool_log_action_id: Option<u64>,
    pub(super) command_line: Option<String>,
    pub(super) result: Result<serde_json::Value, String>,
    // Only a reviewed single analysis failure can supply this event. The
    // UI accepts or drops it after the existing Cookie / stale result checks.
    pub(super) passive_failure: Option<PendingAnalysisRecovery>,
    // Both the original attempt and its one-shot replay have the same
    // owner token; a new Cookie attempt receives a new token.
    pub(super) analysis_token: Arc<AtomicBool>,
    pub(super) is_recovery: bool,
    // Schedule only after the GUI accepts this exact owner/result.
    pub(super) completed_use: Option<crate::infrastructure::passive_use_events::CompletedUse>,
}

pub(super) struct PendingAnalysisRecovery {
    pub(super) event: crate::infrastructure::passive_yt_dlp_maintenance::PassiveUseEvent,
    pub(super) tools: crate::infrastructure::ToolPaths,
    pub(super) cancelled: Option<Arc<AtomicBool>>,
}

#[cfg(test)]
mod analysis_lifetime_tests {
    use super::*;

    #[test]
    fn replacing_same_input_owner_revokes_old_attempt() {
        let old = AnalysisLifetime::new();
        let old_token = old.token();
        let new = AnalysisLifetime::new();
        let new_token = new.token();
        assert!(old.owns(&old_token));
        assert!(!new.owns(&old_token));
        drop(old);
        assert!(old_token.load(Ordering::Acquire));
        assert!(new.owns(&new_token));
        drop(new);
        assert!(new_token.load(Ordering::Acquire));
    }

    #[test]
    fn direct_owner_requires_current_input_and_mode() {
        let owner = DirectAnalysisOwner { lifetime: AnalysisLifetime::new(), source: "https://example.invalid/a".into(), mode: super::super::AppMode::Origin, queue_sources: Vec::new() };
        assert!(owner.matches_input(Some(&owner.source), super::super::AppMode::Origin));
        assert!(!owner.matches_input(Some("https://example.invalid/b"), super::super::AppMode::Origin));
        assert!(!owner.matches_input(Some(&owner.source), super::super::AppMode::Standard));
        assert!(owner.matches_queue(&[]));
        let item = crate::domain::QueueItem::new(1, "https://example.invalid/a", "test");
        assert!(!owner.matches_queue(&[item]));
    }
}
