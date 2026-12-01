//! API-commit subscriptions. Notifications may coalesce; each observer
//! receives a coherent latest snapshot, not a durable transaction log.
use std::{path::Path, sync::Arc, thread};
use serde_yaml::Value;
use super::{document_path, document_key, read_yaml_text, revision, platform};

#[derive(Clone, Debug)]
pub(crate) enum YamlChange {
    Snapshot(Option<Value>),
    Changed { previous: Option<Value>, current: Option<Value> },
    Invalidated(String),
}

struct Snapshot {
    revision: Option<String>,
    value: Option<Value>,
}

fn read_snapshot(path: &Path, node: &[String]) -> Result<Snapshot, String> {
    let Some(text) = read_yaml_text(path)? else {
        return Ok(Snapshot { revision: None, value: None });
    };
    let root: Value = serde_yaml::from_str(&text).map_err(|e| format!("Invalid YAML snapshot: {e}"))?;
    let value = node.iter().try_fold(&root, |value, key| {
        value.as_mapping()?.get(&Value::String(key.clone()))
    }).cloned();
    Ok(Snapshot { revision: revision(&text).map(str::to_owned), value })
}

/// The subscription owns its waiting thread. No callback runs under a
/// writer mutex. Drop requests shutdown without blocking an application exit
/// on a slow filesystem; the worker owns everything it may still touch.
pub(crate) struct YamlWatch {
    stop: Arc<platform::StopEvent>,
    worker: Option<thread::JoinHandle<()>>,
}
impl Drop for YamlWatch {
    fn drop(&mut self) {
        self.stop.stop();
        if self.worker.as_ref().is_some_and(|worker| worker.is_finished()) {
            if let Some(worker) = self.worker.take() { let _ = worker.join(); }
        }
    }
}

/// Subscribe to a mapping path (empty path = entire document). Initial
/// snapshot and registration share the writer gate, avoiding missed commits.
/// Callback runs on the subscriber thread; keep it short and nonblocking.
pub(crate) fn watch(
    path: &Path,
    node: &[&str],
    mut callback: impl FnMut(YamlChange) + Send + 'static,
) -> Result<YamlWatch, String> {
    let path = path.to_path_buf();
    let node: Vec<String> = node.iter().map(|s| (*s).to_owned()).collect();
    let stop = Arc::new(platform::StopEvent::new().map_err(|e| e.to_string())?);
    let thread_stop = stop.clone();
    let worker = thread::Builder::new().name("shared-yaml-watch".into()).spawn(move || {
        // Do not make desktop startup wait for another process's writer.
        // Registration and the initial snapshot still share the same gate.
        let registration = (|| -> Result<Option<_>, String> {
            let path = document_path(&path, false)?;
            let key = document_key(&path);
            let Some(_guard) = platform::MutexGuard::acquire_until_stop(&key, &thread_stop)
                .map_err(|e| e.to_string())? else { return Ok(None); };
            let listener = platform::Listener::register(&key).map_err(|e| format!("Could not register YAML subscription: {e}"))?;
            let previous = read_snapshot(&path, &node)?;
            Ok(Some((path, key, listener, previous)))
        })();
        if thread_stop.is_stopped() { return; }
        let (path, key, listener, mut previous) = match registration {
            Ok(Some(registered)) => registered,
            Ok(None) => return,
            Err(error) => { callback(YamlChange::Invalidated(error)); return; }
        };
        callback(YamlChange::Snapshot(previous.value.clone()));
        loop {
            match listener.wait(&thread_stop) {
                Ok(false) => break,
                Ok(true) => {},
                Err(error) => { callback(YamlChange::Invalidated(error.to_string())); break; }
            }
            // Stop may win while a writer is active. Do not hold a document
            // mutex during dispatch or allow callbacks to block publication.
            let next = (|| -> Result<Option<Snapshot>, String> {
                let Some(_guard) = platform::MutexGuard::acquire_until_stop(&key, &thread_stop)
                    .map_err(|e| e.to_string())? else { return Ok(None); };
                listener.reset().map_err(|e| e.to_string())?;
                read_snapshot(&path, &node).map(Some)
            })();
            if thread_stop.is_stopped() { break; }
            match next {
                Ok(None) => break,
                Ok(Some(current)) => {
                    // Signals precede rename under the mutex. A failed write
                    // cannot generate a change; editor saves don't signal.
                    if current.revision.is_none() || current.revision == previous.revision { continue; }
                    let old = std::mem::replace(&mut previous, current);
                    if old.value != previous.value {
                        callback(YamlChange::Changed { previous: old.value, current: previous.value.clone() });
                    }
                }
                Err(error) => callback(YamlChange::Invalidated(error)),
            }
        }
    }).map_err(|e| format!("Could not start YAML subscription: {e}"))?;
    Ok(YamlWatch { stop, worker: Some(worker) })
}
