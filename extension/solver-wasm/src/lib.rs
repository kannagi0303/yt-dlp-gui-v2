//! Stateless byte bridge. Share selection, sorting and container rules with the desktop.
mod defaults;
mod format_selector;
mod youtube_sort;
#[allow(dead_code)]
#[path = "../../../src/domain/download_container.rs"]
mod download_container;
#[allow(dead_code)]
#[path = "../../../src/domain/format_solver/mod.rs"]
mod format_solver;
mod picker;
#[allow(dead_code)]
#[path = "../../../src/domain/standard_formats.rs"]
mod standard_formats;

#[unsafe(no_mangle)]
pub extern "C" fn solver_alloc(len: usize) -> *mut u8 {
    Box::into_raw(vec![0u8; len].into_boxed_slice()) as *mut u8
}

/// # Safety
/// Pass a live allocation returned by this module and its exact byte length once.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn solver_free(ptr: *mut u8, len: usize) {
    if !ptr.is_null() {
        unsafe { drop(Box::from_raw(std::ptr::slice_from_raw_parts_mut(ptr, len))) };
    }
}

/// Returns u32 LE payload length, u8 status (0 JSON / 1 error), UTF-8 payload.
///
/// # Safety
/// The caller must keep the input allocation valid for this call, then free
/// both the input and the returned block (payload length + 5).
#[unsafe(no_mangle)]
pub unsafe extern "C" fn solver_solve(ptr: *const u8, len: usize) -> *mut u8 {
    let input = if ptr.is_null() {
        &[]
    } else {
        unsafe { std::slice::from_raw_parts(ptr, len) }
    };
    let mut output = vec![0; 5];
    if let Err(message) = picker::solve(input, &mut output) {
        output.truncate(5);
        output[4] = 1;
        output.extend_from_slice(message.as_bytes());
    }
    let length = (output.len() - 5) as u32;
    output[..4].copy_from_slice(&length.to_le_bytes());
    Box::into_raw(output.into_boxed_slice()) as *mut u8
}
