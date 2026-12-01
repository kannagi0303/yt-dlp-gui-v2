use std::process::Child;
use std::sync::atomic::AtomicBool;
use std::sync::{Arc, Mutex};

use crate::domain::{QueueItemId, ToolKind, WorkflowKind, WorkflowRunId};

pub(super) struct ActiveWorkflow {
    pub(super) item_id: QueueItemId,
    pub(super) workflow_id: WorkflowRunId,
    pub(super) kind: WorkflowKind,
    pub(super) tool: ToolKind,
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
    // Only a replay result has this token. The UI must still own the same
    // workflow/attempt when it receives the result; otherwise discard it.
    pub(super) recovery_token: Option<Arc<AtomicBool>>,
}

pub(super) struct PendingAnalysisRecovery {
    pub(super) event: crate::infrastructure::passive_yt_dlp_maintenance::PassiveUseEvent,
    pub(super) tools: crate::infrastructure::ToolPaths,
    pub(super) cancelled: Option<Arc<AtomicBool>>,
}
