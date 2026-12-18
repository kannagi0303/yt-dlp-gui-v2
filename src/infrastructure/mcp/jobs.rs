use super::{media, registry::Command};
use crate::infrastructure::operation_diagnostics as journal;
use serde_json::{Value, json};
use std::{
    collections::VecDeque,
    sync::{
        Arc, Condvar, Mutex,
        atomic::{AtomicBool, Ordering},
        mpsc,
    },
    thread,
    time::Duration,
};

struct Task {
    id: String,
    cancel: Arc<AtomicBool>,
    state: Mutex<Value>,
    changed: Condvar,
}
impl Task {
    fn snapshot(&self, timeout_ms: u64) -> Value {
        let mut state = self.state.lock().unwrap();
        if timeout_ms > 0 {
            state = self
                .changed
                .wait_timeout_while(state, Duration::from_millis(timeout_ms), |v| pending(v))
                .unwrap()
                .0;
        }
        state.clone()
    }

    fn stop(&self) {
        let mut s = self.state.lock().unwrap();
        match s["state"].as_str() {
            Some("queued") => s["state"] = json!("cancelled"),
            Some("running") => {
                s["state"] = json!("cancelling");
                self.cancel.store(true, Ordering::Release);
                // The native process tracker is process-wide. Only one worker may run.
                crate::infrastructure::force_cleanup_tracked_processes();
            }
            _ => return,
        }
        self.changed.notify_all();
    }
    fn run(&self, command: Command, input: Value, cached: Option<Value>) {
        {
            let mut s = self.state.lock().unwrap();
            if s["state"] != "queued" {
                return;
            }
            s["state"] = json!("running");
        }
        let _scope = journal::enter(&self.id);
        let mut span = journal::OperationSpan::start(
            if command == Command::Analyze {
                "media.analyze"
            } else {
                "media.download"
            },
            json!({}),
        );
        let result = media::execute(command, &input, cached, &self.cancel, |progress| {
            self.state.lock().unwrap()["progress"] = progress;
        });
        let mut s = self.state.lock().unwrap();
        let cancelled = self.cancel.load(Ordering::Acquire);
        match result {
            Ok(mut value)
                if value["event"] != "stopped" && (!cancelled || value["event"] == "complete") =>
            {
                if command == Command::Analyze {
                    value["analysis_id"] = json!(self.id);
                }
                s["result"] = value;
                s["state"] = json!("completed");
            }
            Err(error) if !cancelled => {
                s["state"] = json!("failed");
                s["error"] = json!(error);
            }
            _ => s["state"] = json!("cancelled"),
        }
        span.finish(
            if s["state"] == "completed" {
                "completed"
            } else if s["state"] == "failed" {
                "failed"
            } else {
                "cancelled"
            },
            json!({"reason":s["error"].as_str().and_then(journal::failure_reason)}),
        );
        self.changed.notify_all();
    }
}

type Work = (Arc<Task>, Command, Value, Option<Value>);
pub(super) struct Jobs {
    tasks: VecDeque<(Arc<Task>, String)>,
    sender: Option<mpsc::Sender<Work>>,
    worker: Option<thread::JoinHandle<()>>,
}
fn pending(s: &Value) -> bool {
    matches!(
        s["state"].as_str(),
        Some("queued" | "running" | "cancelling")
    )
}
impl Jobs {
    pub fn new() -> Self {
        let (tx, rx) = mpsc::channel::<Work>();
        let worker = thread::spawn(move || {
            for (task, command, input, cached) in rx {
                task.run(command, input, cached)
            }
        });
        Self {
            tasks: VecDeque::new(),
            sender: Some(tx),
            worker: Some(worker),
        }
    }
    fn find(&self, id: &str) -> Result<&(Arc<Task>, String), String> {
        self.tasks
            .iter()
            .find(|(task, _)| task.id == id)
            .ok_or_else(|| "Unknown or expired task ID. Use status or analyze again.".into())
    }
    pub fn start(
        &mut self,
        command: Command,
        mut input: Value,
        timeout_ms: u64,
    ) -> Result<Value, String> {
        let cached = if let Some(id) = input["analysis_id"].as_str() {
            let (task, url) = self.find(id)?;
            let s = task.state.lock().unwrap();
            if s["result"]["analysis_id"] != id {
                return Err("Expected a completed analysis_id".into());
            }
            input["url"] = json!(url);
            Some(s["result"].clone())
        } else {
            None
        };
        if self.tasks.len() >= 32 {
            let n = self
                .tasks
                .iter()
                .position(|(t, _)| !pending(&t.state.lock().unwrap()))
                .ok_or("Queue full. Wait for an existing task.")?;
            self.tasks.remove(n);
        }
        // Reconnecting must not accidentally resolve a previous session's ID.
        let id = format!(
            "t{:016x}",
            getrandom::u64().map_err(|_| "Task ID unavailable")?
        );
        let result = json!({"task_id":id,"trace_id":id,"state":"queued"});
        let task = Arc::new(Task {
            id,
            cancel: Arc::new(AtomicBool::new(false)),
            state: Mutex::new(result),
            changed: Condvar::new(),
        });
        self.tasks
            .push_back((task.clone(), input["url"].as_str().unwrap().to_owned()));
        self.sender
            .as_ref()
            .unwrap()
            .send((task.clone(), command, input, cached))
            .map_err(|_| "Worker unavailable")?;
        Ok(task.snapshot(timeout_ms))
    }
    pub fn control(&self, tool: &str, args: &Value) -> Result<Value, String> {
        let Some(id) = args["task_id"].as_str() else {
            let tasks = self
                .tasks
                .iter()
                .map(|(t, _)| {
                    let s = t.state.lock().unwrap();
                    json!({"task_id":t.id,"state":s["state"],"progress":s["progress"]})
                })
                .collect::<Vec<_>>();
            let directory = crate::infrastructure::AppConfig::load_runtime_with_cache().ok().map(|(config,_)| crate::infrastructure::browser_native_messaging::configured_output_directory_display(&config));
            return Ok(json!({"tasks":tasks,"outputDirectory":directory}));
        };
        let (t, _) = self.find(id)?;
        if tool == "cancel" {
            t.stop()
        }
        let timeout_ms = if tool == "wait" {
            args["timeout_ms"].as_u64().unwrap_or(15000)
        } else {
            0
        };
        Ok(t.snapshot(timeout_ms))
    }
}
impl Drop for Jobs {
    fn drop(&mut self) {
        for (t, _) in self.tasks.iter().rev() {
            t.stop()
        }
        self.sender.take();
        if let Some(worker) = self.worker.take() {
            let _ = worker.join();
        }
    }
}
