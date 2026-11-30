use super::{CACHE_WAIT_STEP, CacheTransferState, Read, Write};
use std::collections::VecDeque;
use std::fs::File;
use std::io;
use std::process::ChildStdout;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Condvar, Mutex};

const LIVE_AUDIO_CAPACITY: usize = 256 * 1024;

#[derive(Debug, Default)]
pub(super) struct LiveAudioPipe {
    active: AtomicBool,
    window: Mutex<ByteWindow>,
    changed: Condvar,
}

#[derive(Debug, Default)]
struct ByteWindow {
    start: u64,
    bytes: VecDeque<u8>,
}

impl LiveAudioPipe {
    pub(super) fn activate(&self) {
        self.active.store(true, Ordering::Release);
    }

    pub(super) fn deactivate(&self) {
        self.active.store(false, Ordering::Release);
    }

    pub(super) fn is_active(&self) -> bool {
        self.active.load(Ordering::Acquire)
    }

    pub(super) fn read_at(&self, position: u64, output: &mut [u8]) -> Option<usize> {
        if !self.is_active() {
            return None;
        }
        let Ok(window) = self.window.lock() else {
            return None;
        };
        let offset = usize::try_from(position.checked_sub(window.start)?).ok()?;
        if offset >= window.bytes.len() {
            return None;
        }
        let count = output.len().min(window.bytes.len() - offset);
        for (target, source) in output[..count]
            .iter_mut()
            .zip(window.bytes.range(offset..offset + count))
        {
            *target = *source;
        }
        Some(count)
    }

    pub(super) fn wait_for_bytes(&self, position: u64) {
        if let Ok(window) = self.window.lock() {
            let _ = self
                .changed
                .wait_timeout_while(window, CACHE_WAIT_STEP, |window| {
                    position >= window.start + window.bytes.len() as u64
                });
        }
    }

    fn publish(&self, offset: u64, bytes: &[u8]) {
        if let Ok(mut window) = self.window.lock() {
            let discard = (window.bytes.len() + bytes.len()).saturating_sub(LIVE_AUDIO_CAPACITY);
            window.bytes.drain(..discard);
            if window.bytes.is_empty() {
                window.start = offset;
            } else {
                window.start += discard as u64;
            }
            window.bytes.extend(bytes);
            self.changed.notify_all();
        }
    }
}

pub(super) fn pump_audio_pipe(
    mut stdout: ChildStdout,
    mut file: File,
    state: Arc<CacheTransferState>,
) -> io::Result<()> {
    let mut chunk = [0; 16 * 1024];
    let mut cursor = 0;
    loop {
        let count = match stdout.read(&mut chunk) {
            Err(error) if error.kind() == io::ErrorKind::Interrupted => continue,
            result => result?,
        };
        if count == 0 {
            return file.flush();
        }
        let next = cursor + count as u64;
        file.write_all(&chunk[..count])?;
        state.live_pipe.publish(cursor, &chunk[..count]);
        state.add_range(cursor, next);
        cursor = next;
    }
}
