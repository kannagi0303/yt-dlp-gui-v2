//! Return background notifications to their owning GPUI view.
use gpui::{AnyWindowHandle, AsyncApp, Context, WeakEntity, Window};
use smol::channel::{self, Sender};
use std::time::Duration;

// A nested Windows message loop can poll foreground tasks during input
// dispatch. AsyncApp::update_entity panics on reentry, whereas update_window
// tries the borrow first. Only enter the entity through the borrowed App.
async fn deliver<T: 'static>(
    window: AnyWindowHandle,
    owner: &WeakEntity<T>,
    cx: &mut AsyncApp,
    update: fn(&mut T, &mut Context<T>),
) -> bool {
    while let Some(view) = owner.upgrade() {
        if window
            .update(cx, |_, _, app| view.update(app, update))
            .is_ok()
        {
            return true;
        }
        drop(view);
        smol::Timer::after(Duration::from_millis(16)).await;
    }
    false
}

/// A signal means "read the latest state". Keep at most one pending signal
/// and cancel the receiver even if a background worker still owns a sender.
pub(super) fn listen<T: 'static>(
    window: &Window,
    cx: &Context<T>,
    update: fn(&mut T, &mut Context<T>),
) -> Sender<()> {
    let handle = window.window_handle();
    let (tx, rx) = channel::bounded(1);
    let task = cx.spawn(async move |owner, cx| {
        while rx.recv().await.is_ok() {
            if !deliver(handle, &owner, cx, update).await {
                break;
            }
        }
    });
    cx.on_release(move |_, _| drop(task)).detach();
    tx
}

/// The view owns this task. Replacing it cancels both the delay and any retry.
pub(super) fn redraw_after<T: 'static>(
    window: &Window,
    cx: &Context<T>,
    delay: Duration,
) -> gpui::Task<()> {
    let handle = window.window_handle();
    cx.spawn(async move |owner, cx| {
        smol::Timer::after(delay).await;
        deliver(handle, &owner, cx, |_, cx| cx.notify()).await;
    })
}
