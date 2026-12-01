//! A private, non-inheritable Windows job per tool process tree. Launch the
//! existing Command suspended, assign before user-mode code can execute, then
//! resume its initial thread. No nightly Rust or replacement pipe/argv logic.
use std::{io, mem, os::windows::{io::{AsRawHandle, FromRawHandle, OwnedHandle}, process::CommandExt}, process::{Child, Command}, sync::{Arc, Once, OnceLock, atomic::{AtomicBool, Ordering}}};
use windows_sys::Win32::{
    Foundation::{INVALID_HANDLE_VALUE, WAIT_OBJECT_0},
    Storage::FileSystem::SYNCHRONIZE,
    System::{
        Diagnostics::ToolHelp::{CreateToolhelp32Snapshot, TH32CS_SNAPTHREAD, THREADENTRY32, Thread32First, Thread32Next},
        JobObjects::{AssignProcessToJobObject, CreateJobObjectW, IsProcessInJob, JobObjectBasicAccountingInformation, JobObjectBasicProcessIdList, JobObjectExtendedLimitInformation, JOBOBJECT_BASIC_ACCOUNTING_INFORMATION, JOBOBJECT_EXTENDED_LIMIT_INFORMATION, JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE, QueryInformationJobObject, SetInformationJobObject, TerminateJobObject},
        SystemInformation::GetSystemDirectoryW,
        Threading::{CREATE_NO_WINDOW, CREATE_SUSPENDED, GetExitCodeProcess, GetProcessIdOfThread, OpenProcess, OpenThread, QueryFullProcessImageNameW, ResumeThread, WaitForMultipleObjects, WaitForSingleObject, PROCESS_QUERY_LIMITED_INFORMATION, THREAD_QUERY_LIMITED_INFORMATION, THREAD_SUSPEND_RESUME},
    },
};

#[derive(Debug)]
pub(super) struct ToolJob {
    handle: OwnedHandle,
    background: bool,
    root_exit: Once,
    unexpected_children: AtomicBool,
}

#[repr(C)]
struct JobProcessIds {
    assigned: u32,
    listed: u32,
    ids: [usize; 32],
}

impl ToolJob {
    fn new(background: bool) -> io::Result<Self> {
        let raw = unsafe { CreateJobObjectW(std::ptr::null(), std::ptr::null()) };
        if raw.is_null() { return Err(io::Error::last_os_error()); }
        let job = Self {
            handle: unsafe { OwnedHandle::from_raw_handle(raw as _) },
            background,
            root_exit: Once::new(),
            unexpected_children: AtomicBool::new(false),
        };
        let mut limits: JOBOBJECT_EXTENDED_LIMIT_INFORMATION = unsafe { mem::zeroed() };
        limits.BasicLimitInformation.LimitFlags = JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE;
        if unsafe { SetInformationJobObject(job.handle.as_raw_handle() as _, JobObjectExtendedLimitInformation, (&limits as *const JOBOBJECT_EXTENDED_LIMIT_INFORMATION).cast(), mem::size_of_val(&limits) as u32) } == 0 {
            return Err(io::Error::last_os_error());
        }
        Ok(job)
    }
    pub(super) fn spawn(command: &mut Command, visible: bool) -> io::Result<(Child, Self)> {
        let job = Self::new(!visible)?;
        // Keep the hidden console available to CLI descendants. A detached
        // root can cause its bootloader or another child to open a window.
        let flags = if visible { 0 } else { CREATE_NO_WINDOW };
        command.creation_flags(CREATE_SUSPENDED | flags);
        let spawned = command.spawn();
        command.creation_flags(flags);
        let mut child = spawned?;
        let result = (|| -> io::Result<()> {
            if unsafe { AssignProcessToJobObject(job.handle.as_raw_handle() as _, child.as_raw_handle() as _) } == 0 {
                return Err(io::Error::last_os_error());
            }
            Ok(())
        })();
        if let Err(error) = result {
            // No intentional resume on any failure. Use the owned handle;
            // closing the job also kills any process already assigned to it.
            job.terminate();
            if child.kill().is_ok() { let _ = child.wait(); } else { let _ = child.try_wait(); }
            return Err(io::Error::new(error.kind(), format!("Could not protect tool process tree: {error}")));
        }
        Ok((child, job))
    }
    pub(super) fn resume(&self, child: &Child) -> io::Result<()> {
        resume_initial_thread(child.id())
    }
    /// One kernel wait, no periodic polling. Needed for streaming owners
    /// which may be blocked reading a descendant's inherited output pipe.
    /// The watcher holds only a weak job reference: it cannot prevent
    /// kill-on-close when the owner drops its guard.
    pub(super) fn watch_root(self: &Arc<Self>, child: &Child) -> io::Result<()> {
        use std::os::windows::io::AsHandle;
        let process = child.as_handle().try_clone_to_owned()?;
        let job = Arc::downgrade(self);
        std::thread::Builder::new().name("v2-tool-exit".into()).spawn(move || {
            if unsafe { WaitForSingleObject(process.as_raw_handle() as _, u32::MAX) } == WAIT_OBJECT_0 {
                if let Some(job) = job.upgrade() {
                    let mut code = 1u32;
                    if unsafe { GetExitCodeProcess(process.as_raw_handle() as _, &mut code) } != 0 {
                        job.root_exited(code == 0);
                    } else {
                        job.unexpected_children.store(true, Ordering::Release);
                        job.terminate();
                    }
                }
            } else if let Some(job) = job.upgrade() {
                job.unexpected_children.store(true, Ordering::Release);
                job.terminate();
            }
        })?;
        Ok(())
    }
    pub(super) fn root_exited(&self, success: bool) {
        // The watcher and the owning wait can observe the same exit. Keep
        // their classification and cleanup ordered as a single observation.
        self.root_exit.call_once(|| {
            if self.empty() { return; }
            if success && self.background {
                if let Some(hosts) = self.remaining_console_hosts() {
                    self.terminate();
                    let handles: Vec<_> = hosts.iter().map(AsRawHandle::as_raw_handle).collect();
                    // Wait for the verified hosts themselves, with one bound
                    // for the set, before the normal completion check.
                    if handles.is_empty() || unsafe {
                        WaitForMultipleObjects(handles.len() as u32, handles.as_ptr(), 1, 300)
                    } == WAIT_OBJECT_0 {
                        return;
                    }
                }
            }
            if success { self.unexpected_children.store(true, Ordering::Release); }
            self.terminate();
        });
    }

    fn remaining_console_hosts(&self) -> Option<Vec<OwnedHandle>> {
        let mut list = JobProcessIds { assigned: 0, listed: 0, ids: [0; 32] };
        let job = self.handle.as_raw_handle();
        if unsafe { QueryInformationJobObject(job, JobObjectBasicProcessIdList, (&mut list as *mut JobProcessIds).cast(), mem::size_of_val(&list) as u32, std::ptr::null_mut()) } == 0
            || list.assigned != list.listed || list.listed as usize > list.ids.len() {
            return None;
        }
        let mut hosts = Vec::new();
        for &pid in &list.ids[..list.listed as usize] {
            let process = unsafe { OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION | SYNCHRONIZE, 0, u32::try_from(pid).ok()?) };
            if process.is_null() {
                return self.empty().then(Vec::new);
            }
            let process = unsafe { OwnedHandle::from_raw_handle(process) };
            let raw = process.as_raw_handle();
            if unsafe { WaitForSingleObject(raw, 0) } == WAIT_OBJECT_0 { continue; }
            let mut belongs = 0;
            if unsafe { IsProcessInJob(raw, job, &mut belongs) } == 0 || belongs == 0 || !is_system_console_host(&process) {
                if unsafe { WaitForSingleObject(raw, 0) } == WAIT_OBJECT_0 { continue; }
                return None;
            }
            hosts.push(process);
        }
        Some(hosts)
    }
    pub(super) fn unexpected_children(&self) -> bool { self.unexpected_children.load(Ordering::Acquire) }
    pub(super) fn terminate(&self) {
        unsafe { TerminateJobObject(self.handle.as_raw_handle() as _, 1); }
    }
    pub(super) fn empty(&self) -> bool {
        let mut info: JOBOBJECT_BASIC_ACCOUNTING_INFORMATION = unsafe { mem::zeroed() };
        (unsafe { QueryInformationJobObject(self.handle.as_raw_handle() as _, JobObjectBasicAccountingInformation, (&mut info as *mut JOBOBJECT_BASIC_ACCOUNTING_INFORMATION).cast(), mem::size_of_val(&info) as u32, std::ptr::null_mut()) }) != 0 && info.ActiveProcesses == 0
    }
}

fn is_system_console_host(process: &OwnedHandle) -> bool {
    static SYSTEM_HOST: OnceLock<Option<String>> = OnceLock::new();
    let Some(expected) = SYSTEM_HOST.get_or_init(|| {
        let mut directory = [0; 512];
        let length = unsafe { GetSystemDirectoryW(directory.as_mut_ptr(), directory.len() as u32) } as usize;
        (length > 0 && length < directory.len()).then(|| {
            format!("{}\\conhost.exe", String::from_utf16_lossy(&directory[..length]))
        })
    }).as_ref() else { return false; };
    let mut name = [0; 512];
    let mut length = name.len() as u32;
    (unsafe { QueryFullProcessImageNameW(process.as_raw_handle(), 0, name.as_mut_ptr(), &mut length) }) != 0
        && String::from_utf16_lossy(&name[..length as usize]).eq_ignore_ascii_case(expected)
}

fn resume_initial_thread(pid: u32) -> io::Result<()> {
    // Command does not expose its primary thread handle on supported Rust
    // versions. A newly created suspended process has one initial thread.
    // Refuse ambiguous snapshots instead of guessing which thread to resume.
    let raw = unsafe { CreateToolhelp32Snapshot(TH32CS_SNAPTHREAD, 0) };
    if raw == INVALID_HANDLE_VALUE { return Err(io::Error::last_os_error()); }
    let snapshot = unsafe { OwnedHandle::from_raw_handle(raw as _) };
    let mut entry: THREADENTRY32 = unsafe { mem::zeroed() };
    entry.dwSize = mem::size_of_val(&entry) as u32;
    if unsafe { Thread32First(snapshot.as_raw_handle() as _, &mut entry) } == 0 { return Err(io::Error::last_os_error()); }
    let mut found = None;
    loop {
        if entry.th32OwnerProcessID == pid {
            if found.replace(entry.th32ThreadID).is_some() { return Err(io::Error::other("Ambiguous initial tool thread")); }
        }
        entry.dwSize = mem::size_of_val(&entry) as u32;
        if unsafe { Thread32Next(snapshot.as_raw_handle() as _, &mut entry) } == 0 {
            let error = io::Error::last_os_error();
            if error.raw_os_error() != Some(18) { return Err(error); } // ERROR_NO_MORE_FILES
            break;
        }
    }
    let tid = found.ok_or_else(|| io::Error::other("Initial tool thread not found"))?;
    let raw = unsafe { OpenThread(THREAD_SUSPEND_RESUME | THREAD_QUERY_LIMITED_INFORMATION, 0, tid) };
    if raw.is_null() { return Err(io::Error::last_os_error()); }
    let thread = unsafe { OwnedHandle::from_raw_handle(raw as _) };
    if unsafe { GetProcessIdOfThread(thread.as_raw_handle() as _) } != pid { return Err(io::Error::other("Initial tool thread identity changed")); }
    let previous = unsafe { ResumeThread(thread.as_raw_handle() as _) };
    if previous != 1 { return Err(io::Error::other("Could not resume the initial tool thread exactly once")); }
    Ok(())
}
