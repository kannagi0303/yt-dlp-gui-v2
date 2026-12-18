//! Smooth discrete wheel notches before GPUI routes them to the hovered
//! editor, list or scroll area. Native pixel gestures bypass interpolation.
use gpui::{
    App, DispatchPhase, MouseDownEvent, MouseExitEvent, PlatformInput, ScrollDelta, ScrollEvent,
    Window, canvas, prelude::*, px,
};
use std::{
    cell::Cell,
    rc::Rc,
    time::{Duration, Instant},
};

// Sunohozen shelf::WheelMotion. Windows already includes lines per notch.
const DURATION: Duration = Duration::from_millis(155);
const PIXELS_PER_LINE: f32 = 40.;

#[derive(Clone, Default)]
pub(super) struct WheelMotion(Rc<Motion>);

#[derive(Default)]
struct Motion {
    pending: Cell<Option<Travel>>,
    scheduled: Cell<bool>,
}

struct Travel {
    event: ScrollEvent,
    last: Instant,
    remaining: Duration,
}

impl WheelMotion {
    pub(super) fn cancel(&self) {
        self.0.pending.take();
    }

    pub(super) fn listener(&self) -> impl IntoElement + use<> {
        let wheel = self.clone();
        canvas(
            |_, _, _| (),
            move |_, _, window, _| {
                let down = wheel.clone();
                window.on_mouse_event(move |_: &MouseDownEvent, _, _, _| down.cancel());
                let exit = wheel.clone();
                window.on_mouse_event(move |_: &MouseExitEvent, _, _, _| exit.cancel());
                let input = wheel.clone();
                window.on_mouse_event(move |event: &ScrollEvent, phase, window, cx| {
                    if phase != DispatchPhase::Capture {
                        return;
                    }
                    let ScrollDelta::Lines(lines) = event.delta else {
                        // During our own pixel dispatch the travel is held by step().
                        input.cancel();
                        return;
                    };
                    if cx.reduce_motion() || (lines.x == 0. && lines.y == 0.) {
                        input.cancel();
                        return;
                    }
                    cx.stop_propagation();
                    let mut next = Travel {
                        event: event.clone(),
                        last: Instant::now(),
                        remaining: DURATION,
                    };
                    if let Some(old) = input.0.pending.take()
                        && old.event.modifiers == event.modifiers
                    {
                        // Coalesce only unspent travel. Reversing direction discards
                        // the previous tail; repeated events must not delay a frame.
                        next.event.delta = old.event.delta.coalesce(event.delta);
                        next.last = old.last;
                    }
                    input.0.pending.set(Some(next));
                    input.schedule(window);
                });
            },
        )
        .absolute()
        .inset_0()
    }

    fn schedule(&self, window: &Window) {
        if self.0.scheduled.replace(true) {
            return;
        }
        let wheel = self.clone();
        window.on_next_frame(move |window, cx| wheel.step(window, cx));
    }

    fn step(&self, window: &mut Window, cx: &mut App) {
        self.0.scheduled.set(false);
        let Some(mut travel) = self.0.pending.take() else {
            return;
        };
        if window.modifiers() != travel.event.modifiers {
            return;
        }
        let now = Instant::now();
        let left = travel.remaining.saturating_sub(now - travel.last);
        // Cubic ease-out expressed as the fraction of remaining travel.
        let tail = (left.as_secs_f32() / travel.remaining.as_secs_f32()).powi(3);
        let ScrollDelta::Lines(lines) = travel.event.delta else {
            return;
        };
        let delta = travel.event.delta.pixel_delta(px(PIXELS_PER_LINE)) * (1. - tail);
        // Dispatch outside the original listener: GPUI restores its listener
        // list only after the original event has returned.
        window.dispatch_event(
            PlatformInput::Scroll(ScrollEvent {
                position: window.mouse_position(),
                delta: ScrollDelta::Pixels(delta),
                ..travel.event.clone()
            }),
            cx,
        );
        if !left.is_zero() {
            travel.event.delta = ScrollDelta::Lines(lines * tail);
            travel.last = now;
            travel.remaining = left;
            self.0.pending.set(Some(travel));
            self.schedule(window);
        }
    }
}
