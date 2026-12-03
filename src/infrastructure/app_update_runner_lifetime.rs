use std::path::Path;

pub(super) fn runner_name(name: &str) -> bool {
    name.strip_prefix("runner-")
        .and_then(|name| name.strip_suffix(".exe"))
        .is_some_and(|id| id.len() == 32 && id.bytes().all(|byte| byte.is_ascii_hexdigit()))
}

/// Match the process image to the owned stage, including runners created by
/// earlier releases whose manifests did not record the executable name.
#[cfg(windows)]
pub(super) fn may_be_running(stage: &Path, name: Option<&str>) -> bool {
    use std::{
        mem::size_of,
        os::windows::{
            ffi::OsStringExt,
            io::{FromRawHandle, OwnedHandle},
        },
    };
    use windows_sys::Win32::{
        Foundation::{ERROR_INVALID_PARAMETER, ERROR_NO_MORE_FILES, INVALID_HANDLE_VALUE},
        System::{
            Diagnostics::ToolHelp::{
                CreateToolhelp32Snapshot, PROCESSENTRY32W, Process32FirstW, Process32NextW,
                TH32CS_SNAPPROCESS,
            },
            Threading::{
                OpenProcess, PROCESS_QUERY_LIMITED_INFORMATION, QueryFullProcessImageNameW,
            },
        },
    };
    let directory = match stage.join("runner").canonicalize() {
        Ok(path) => path,
        Err(error) => return error.kind() != std::io::ErrorKind::NotFound,
    };
    let snapshot = unsafe { CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0) };
    if snapshot == INVALID_HANDLE_VALUE {
        return true;
    }
    let _snapshot = unsafe { OwnedHandle::from_raw_handle(snapshot) };
    let mut entry: PROCESSENTRY32W = unsafe { std::mem::zeroed() };
    entry.dwSize = size_of::<PROCESSENTRY32W>() as u32;
    let mut found = unsafe { Process32FirstW(snapshot, &mut entry) };
    while found != 0 {
        let end = entry
            .szExeFile
            .iter()
            .position(|unit| *unit == 0)
            .unwrap_or(entry.szExeFile.len());
        let file = String::from_utf16_lossy(&entry.szExeFile[..end]);
        if name.map_or_else(
            || runner_name(&file),
            |name| file.eq_ignore_ascii_case(name),
        ) {
            let process =
                unsafe { OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, entry.th32ProcessID) };
            if process.is_null() {
                if std::io::Error::last_os_error().raw_os_error()
                    != Some(ERROR_INVALID_PARAMETER as i32)
                {
                    return true;
                }
            } else {
                let _process = unsafe { OwnedHandle::from_raw_handle(process) };
                let mut image = vec![0; 32_768];
                let mut len = image.len() as u32;
                if unsafe { QueryFullProcessImageNameW(process, 0, image.as_mut_ptr(), &mut len) }
                    == 0
                {
                    return true;
                }
                let image =
                    std::path::PathBuf::from(std::ffi::OsString::from_wide(&image[..len as usize]));
                let Some(parent) = image.parent().and_then(|path| path.canonicalize().ok()) else {
                    return true;
                };
                if parent
                    .as_os_str()
                    .eq_ignore_ascii_case(directory.as_os_str())
                {
                    return true;
                }
            }
        }
        found = unsafe { Process32NextW(snapshot, &mut entry) };
    }
    std::io::Error::last_os_error().raw_os_error() != Some(ERROR_NO_MORE_FILES as i32)
}

#[cfg(not(windows))]
pub(super) fn may_be_running(_stage: &Path, _name: Option<&str>) -> bool {
    true
}
