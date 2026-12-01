//! Shared YAML resource admission on Windows. One short registry transaction
//! serializes mode checks and lease creation. Actual mode markers are live
//! kernel handles: editable YAML is never sufficient evidence of availability.
use std::{collections::BTreeMap, io, path::{Path, PathBuf}};
use serde::{Deserialize, Serialize};
use super::yaml_store::{ResourcePresence, ResourceMarker, ResourceRelease, ResourceWait,
    current_process_creation, lock_yaml, try_lock_yaml, lock_yaml_until, CommitWake, ResourceWake, StopEvent, YamlWriteGuard};

const FILE_NAME: &str = "resource-usage.yaml";
// A shared lifetime marker covers every admitted lease, including dynamically
// keyed Music resources. It is independent of the editable registry contents.
const ACTIVE_REGISTRY: &str = "registry-active";

fn marker_key(installation: &str, resource: &str) -> String {
    format!("{installation}.{resource}")
}

pub(super) fn installation_key(root: &Path) -> io::Result<String> {
    let canonical = root.canonicalize()?;
    Ok(super::sha256::sha256_hex_bytes(canonical.to_string_lossy().to_lowercase().as_bytes()))
}

fn require_idle_registry(installation: &str) -> io::Result<()> {
    // Every admitted lease retains this independent marker. A missing
    // ledger cannot hide an active dynamic resource from a rebuild.
    if ResourceMarker::exists(&marker_key(installation, ACTIVE_REGISTRY), false)? {
        return Err(io::Error::other("Resource registry cannot be rebuilt while a lease is active"));
    }
    Ok(())
}

/// Shared admission and maintenance recovery policy. The writer guard
/// retains the exact bytes even when the machine-generated YAML is invalid.
/// Never treat an IO error as corrupt content or create a missing ledger
/// during a maintenance-only inspection.
fn read_registry(guard: &YamlWriteGuard, installation: &str) -> io::Result<Option<Usage>> {
    let bytes = guard.read_bytes().map_err(io::Error::other)?;
    match bytes.as_deref().map(|bytes| {
        let text = std::str::from_utf8(bytes).map_err(|e| e.to_string())?;
        serde_yaml::from_str::<Usage>(text).map_err(|e| e.to_string())
    }).transpose() {
        Ok(Some(state)) => Ok(Some(state)),
        Ok(None) => {
            require_idle_registry(installation)?;
            Ok(None)
        }
        Err(error) => {
            require_idle_registry(installation).map_err(|busy| io::Error::other(format!("Invalid resource registry: {error}; {busy}")))?;
            Ok(Some(Usage::default()))
        }
    }
}


#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub(super) enum Mode { Shared, Exclusive }

#[derive(Debug, Serialize, Deserialize)]
struct Owner { pid: u32, mode: Mode, creation: u64 }

#[derive(Default, Debug, Serialize, Deserialize)]
struct Usage { resources: BTreeMap<String, BTreeMap<String, Owner>> }

#[derive(Debug)]
pub(super) struct ResourceUsage {
    path: PathBuf,
    resource: String,
    key: String,
    installation: String,
}
impl ResourceUsage {
    pub(super) fn for_lock(root: &Path, name: &str) -> io::Result<Option<Self>> {
        let resource = match name {
            "yt-dlp-use.lock" => "yt-dlp",
            "ffmpeg-use.lock" => "ffmpeg",
            "deno-use.lock" => "deno",
            "aria2c-use.lock" => "aria2c",
            "gallery-dl-use.lock" => "gallery-dl",
            "component.lock" => "component-update",
            "delivery.lock" => "delivery",
            "cookies.lock" => "cookies",
            _ => {
                let Some((kind, id)) = name.strip_suffix(".lock").and_then(|stem| stem.rsplit_once('-')) else { return Ok(None); };
                if !matches!(kind, "audio" | "audio-gen" | "cover" | "lyrics")
                    || id.len() != 64 || !id.bytes().all(|c| c.is_ascii_hexdigit() && !c.is_ascii_uppercase()) {
                    return Ok(None);
                }
                // Keep the exact resource key; readers and writers of the
                // same cache entry must not be admitted via different names.
                name.strip_suffix(".lock").expect("validated suffix")
            },
        };
        // Canonical installation, not selected cache nor detached EXE path.
        let installation = installation_key(root)?;
        let key = marker_key(&installation, resource);
        Ok(Some(Self { path: root.join("data").join(FILE_NAME), resource: resource.into(), key, installation }))
    }

    fn occupied(&self, mode: Mode) -> io::Result<bool> {
        Ok(ResourceMarker::exists(&self.key, true)? ||
            (mode == Mode::Exclusive && ResourceMarker::exists(&self.key, false)?))
    }

    /// Observe conflicting live owners without reserving a publication lease.
    /// Release the document gate before waiting. A subsequent real acquisition
    /// must still check mode markers and commit its own transaction.
    /// Some(true) = an actual release/exit observed; Some(false) = already idle.
    /// None = stopped, expired, or insufficient owner evidence.
    pub(super) fn wait_idle_until(&self, deadline: std::time::Instant, cancelled: &dyn Fn() -> bool,
        wake: &CommitWake, stop: &StopEvent) -> io::Result<Option<bool>> {
        let mut observed = std::collections::HashSet::new();
        loop {
            if stop.is_stopped() || cancelled() || std::time::Instant::now() >= deadline { return Ok(None); }
            let Some(guard) = lock_yaml_until(&self.path, deadline, stop).map_err(io::Error::other)? else { return Ok(None); };
            if !self.occupied(Mode::Exclusive)? { return Ok(Some(!observed.is_empty())); }
            let Some(state) = guard.read::<Usage>().map_err(io::Error::other)? else { return Ok(None); };
            let mut waiter = None;
            if let Some(owners) = state.resources.get(&self.resource) {
                for (id, owner) in owners {
                    // Do not repeatedly wait on an already-signalled owner
                    // if its kernel handles have not finished closing yet.
                    if observed.contains(id) { continue; }
                    if let Some(wait) = ResourceWait::open(id, owner.pid, owner.creation)? {
                        waiter = Some((id.clone(), wait));
                        break;
                    }
                }
            }
            // The last owner might release between the mode check and opening
            // its event. If no verifiable owner remains, fail closed unless
            // the OS independently confirms idle. Never poll a broken ledger.
            let Some((id, wait)) = waiter else { return Ok((!self.occupied(Mode::Exclusive)?).then_some(!observed.is_empty())); };
            drop(guard);
            loop {
                if stop.is_stopped() || cancelled() || std::time::Instant::now() >= deadline { return Ok(None); }
                match wake.wait_for_resource(&wait, stop, deadline)? {
                    ResourceWake::Stopped => return Ok(None),
                    ResourceWake::DocumentChanged => {
                        if !wake.synchronize(deadline, stop).map_err(io::Error::other)? { return Ok(None); }
                        // Recheck live authorization, not the pre-commit signal.
                    }
                    ResourceWake::Released => { observed.insert(id); break; }
                }
            }
        }
    }

    pub(super) fn acquire(&self, mode: Mode, nonblocking: bool) -> io::Result<ResourceLease> {
        let parent = self.path.parent().ok_or_else(|| io::Error::other("Missing resource registry parent"))?;
        super::app_update_files::ensure_update_directory(parent).map_err(io::Error::other)?;
        loop {
            let guard = if nonblocking {
                try_lock_yaml(&self.path).map_err(io::Error::other)?
                    .ok_or_else(|| io::Error::new(io::ErrorKind::WouldBlock, "Resource registry is busy"))?
            } else { lock_yaml(&self.path).map_err(io::Error::other)? };
            if self.occupied(mode)? && nonblocking {
                return Err(io::Error::new(io::ErrorKind::WouldBlock, "Resource is in use"));
            }
            let mut state = read_registry(&guard, &self.installation)?.unwrap_or_default();
            prune(&mut state);
            if self.occupied(mode)? {
                let mut waiter = None;
                if let Some(owners) = state.resources.get(&self.resource) {
                    for (id, owner) in owners {
                        if mode == Mode::Shared && owner.mode == Mode::Shared { continue; }
                        if let Some(wait) = ResourceWait::open(id, owner.pid, owner.creation)? {
                            waiter = Some(wait);
                            break;
                        }
                    }
                }
                if let Some(wait) = waiter {
                    drop(guard);
                    wait.wait()?;
                    continue;
                }
                // Owner may have just released, or the editable registry
                // may be missing its live record. Never infer permission.
                if self.occupied(mode)? {
                    return Err(io::Error::other("Live resource has no verifiable owner record"));
                }
            }
            // No conflicting marker while the registry transaction is held.
            // Create the aggregate before the mode marker, and retain it
            // until after that marker is closed. A failed transaction drops
            // both handles before the document mutex is released.
            let active_registry = ResourceMarker::acquire(&marker_key(&self.installation, ACTIVE_REGISTRY), false)?;
            let marker = ResourceMarker::acquire(&self.key, mode == Mode::Exclusive)?;
            let (id, presence) = ResourcePresence::create()?;
            let release = ResourceRelease::create(&id)?;
            state.resources.entry(self.resource.clone()).or_default().insert(id.clone(), Owner {
                pid: std::process::id(), mode, creation: current_process_creation()?,
            });
            // Mandatory, not best effort. Failed commit drops every handle
            // before releasing the writer guard; no operation is admitted.
            guard.write(&state).map_err(io::Error::other)?;
            return Ok(ResourceLease { path: self.path.clone(), resource: self.resource.clone(), id,
                marker: Some(marker), active_registry: Some(active_registry), presence: Some(presence), release });
        }
    }
}

/// Non-thread-affine owned handles can follow the existing Job Object guard.
#[derive(Debug)]
pub(super) struct ResourceLease {
    path: PathBuf,
    resource: String,
    id: String,
    marker: Option<ResourceMarker>,
    active_registry: Option<ResourceMarker>,
    presence: Option<ResourcePresence>,
    release: ResourceRelease,
}
impl Drop for ResourceLease {
    fn drop(&mut self) {
        // Always release real ownership even when the document is damaged.
        // A waiter's event is separate from marker/presence, so waiting does
        // not keep a resource alive. New admissions still recheck both modes.
        drop(self.marker.take());
        drop(self.active_registry.take());
        drop(self.presence.take());
        if let Err(error) = self.release.signal() { report(&error.to_string()); }
        let result = (|| -> Result<(), String> {
            let parent = self.path.parent().ok_or("Missing resource registry parent")?;
            super::app_update_files::validate_update_directory(parent, true)?;
            if !super::app_update_files::plain_file_exists(&self.path)? { return Ok(()); }
            // Normal releases now commit instead of skipping a busy writer.
            let guard = lock_yaml(&self.path)?;
            let Some(mut state) = guard.read::<Usage>()? else { return Ok(()); };
            if let Some(owners) = state.resources.get_mut(&self.resource) { owners.remove(&self.id); }
            prune(&mut state);
            guard.write(&state)
        })();
        if let Err(error) = result { report(&error); }
    }
}

fn prune(state: &mut Usage) {
    state.resources.retain(|_, owners| {
        owners.retain(|id, _| !matches!(ResourcePresence::exists(id), Ok(false)));
        !owners.is_empty()
    });
}

pub(super) fn reap(root: &Path) {
    let path = root.join("data").join(FILE_NAME);
    let result = (|| -> Result<(), String> {
        let parent = path.parent().ok_or("Missing resource registry parent")?;
        super::app_update_files::validate_update_directory(parent, true)?;
        if !super::app_update_files::plain_file_exists(&path)? { return Ok(()); }
        let Some(guard) = try_lock_yaml(&path)? else { return Ok(()); };
        let installation = installation_key(root).map_err(|e| e.to_string())?;
        let Some(mut state) = read_registry(&guard, &installation).map_err(|e| e.to_string())? else { return Ok(()); };
        prune(&mut state);
        guard.write(&state)
    })();
    if let Err(error) = result { report(&error); }
}

fn report(error: &str) {
    static REPORTED: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);
    if !REPORTED.swap(true, std::sync::atomic::Ordering::Relaxed) { eprintln!("[shared-yaml-resource] {error}"); }
}
