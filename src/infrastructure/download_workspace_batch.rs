//! One GUI download operation: conflict decision and protected delivery targets.
//! Never persisted; a new user action creates a fresh scope.
use std::collections::HashSet;
use std::path::Path;
use std::sync::Mutex;

use super::DeliveryConflictDecision;

#[derive(Default)]
pub(crate) struct DeliveryBatch {
    decision: Mutex<Option<DeliveryConflictDecision>>,
    reserved: Mutex<HashSet<String>>,
}

impl DeliveryBatch {
    pub(crate) fn decision(&self) -> Option<DeliveryConflictDecision> {
        *self.decision.lock().unwrap_or_else(|e| e.into_inner())
    }

    pub(crate) fn remember(&self, decision: DeliveryConflictDecision) {
        let mut saved = self.decision.lock().unwrap_or_else(|e| e.into_inner());
        if saved.is_none() { *saved = Some(decision); }
    }

    fn key(path: &Path) -> Result<String, String> {
        let parent = path.parent().ok_or("Missing delivery target parent.")?;
        let parent = parent.canonicalize().map_err(|e| format!("Could not identify delivery target parent: {e}"))?;
        let name = path.file_name().ok_or("Missing delivery target name.")?;
        let key = parent.join(name).to_string_lossy().into_owned();
        // Windows filenames are normally case-insensitive. Treat case variants
        // as protected even on a case-sensitive directory (conservative).
        Ok(if cfg!(windows) { key.to_lowercase() } else { key })
    }

    pub(super) fn protects(&self, path: &Path) -> Result<bool, String> {
        let key = Self::key(path)?;
        Ok(self.reserved.lock().unwrap_or_else(|e| e.into_inner()).contains(&key))
    }

    pub(super) fn reserve(&self, targets: &[std::path::PathBuf]) -> Result<(), String> {
        let keys = targets.iter().map(|path| Self::key(path)).collect::<Result<Vec<_>, _>>()?;
        self.reserved.lock().unwrap_or_else(|e| e.into_inner()).extend(keys);
        Ok(())
    }
}
