use super::super::controls::progress;
use super::controls::*;
use crate::app::state::AppState;
use crate::domain::{ChapterOption, format_download_range_timestamp as stamp};
use gpui::{AnyElement, App, Entity, Window, canvas, div, prelude::*};
use gpui::{px, relative};
use gpui_base::slider::{Slider, SliderIndicator, SliderThumb, SliderTrack};
use gpui_component::ActiveTheme;
use gpui_component::slider::{SliderEvent, SliderState, SliderValue};
use std::cell::Cell;
use std::rc::Rc;

pub(super) struct Timeline {
    slider: Entity<SliderState>,
    width: Rc<Cell<f32>>,
    _events: gpui::Subscription,
}
pub(super) fn render(
    v: &View,
    fields: &mut Fields,
    window: &mut Window,
    cx: &mut App,
) -> Option<AnyElement> {
    let state = v.model.read(cx);
    let duration = state
        .current_download_range_duration_millis()
        .filter(|d| *d > 0)?;
    let draft = &state.format_picker.download_range_draft;
    let playhead = draft.playhead_millis;
    let can_set_end = draft
        .start_marker_millis
        .is_some_and(|start| draft.playhead_millis > start);
    let can_add = matches!(
        (draft.start_marker_millis, draft.end_marker_millis),
        (Some(start), Some(end)) if end > start
    );

    let action = |button, enabled| {
        super::pickers::action(button, enabled, crate::app::ui::material::glass_enabled(cx))
    };
    let actions = row()
        .flex_wrap()
        .child(action(
            v.button(
                "start",
                v.t("picker.section_set_start", cx),
                true,
                AppState::set_pending_download_range_start_marker,
            ),
            true,
        ))
        .child(action(
            v.button(
                "end",
                v.t("picker.section_set_end", cx),
                can_set_end,
                AppState::set_pending_download_range_end_marker,
            ),
            can_set_end,
        ))
        .child(action(
            v.button(
                "add",
                v.t("picker.section_add_range", cx),
                can_add,
                AppState::add_pending_custom_download_range,
            ),
            can_add,
        ));
    let mut saved = col();
    for (index, range) in draft.selection.custom_time_ranges().iter().enumerate() {
        saved = saved.child(
            row()
                .child(action(
                    v.button(format!("remove-range-{index}"), "×", true, move |s| {
                        s.remove_pending_custom_download_range(index)
                    }),
                    true,
                ))
                .child(format!(
                    "{}–{}",
                    stamp(range.start_millis()),
                    stamp(range.end_millis())
                )),
        )
    }
    let timeline = fields.timeline.get_or_insert_with(|| {
        cx.new(|cx| {
            let slider = cx.new(|_| SliderState::new().min(0.).max(1.).step(0.));
            let model = v.model.clone();
            let events = cx.subscribe(
                &slider,
                move |this: &mut Timeline, _, event: &SliderEvent, cx| {
                    if let SliderEvent::Change(SliderValue::Single(value)) = event {
                        model.update(cx, |s, cx| {
                            if let Some(duration) = s.current_download_range_duration_millis() {
                                let boundaries = chapter_boundary_millis(
                                    &s.current_download_range_chapters(),
                                    duration,
                                );
                                s.set_pending_download_range_playhead(snapped_timeline_millis(
                                    (duration as f64 * *value as f64).round() as u64,
                                    duration,
                                    this.width.get(),
                                    &boundaries,
                                ));
                                cx.notify()
                            }
                        })
                    }
                },
            );
            Timeline {
                slider,
                width: Default::default(),
                _events: events,
            }
        })
    });
    let slider = timeline.read(cx).slider.clone();
    let width = timeline.read(cx).width.clone();
    let value = playhead as f32 / duration as f32;
    if slider.read(cx).value() != SliderValue::Single(value) {
        slider.update(cx, |s, cx| s.set_value(value, window, cx));
    }
    let state = v.model.read(cx);
    let draft = &state.format_picker.download_range_draft;
    let chapters = state.current_download_range_chapters();
    let fraction = |ms: u64| ms.min(duration) as f32 / duration as f32;
    let accent = cx.theme().primary;
    let glass = crate::app::ui::material::glass_enabled(cx);
    let band = |start: u64, end: u64, color: gpui::Hsla| {
        div()
            .absolute()
            .left(relative(fraction(start)))
            .w(relative(fraction(end) - fraction(start)))
            .h(px(8.))
            .rounded(px(2.))
            .bg(progress::segment(glass, color.to_rgb()))
    };
    let mut track = SliderIndicator::new(&slider)
        .relative()
        .w_full()
        .h(px(6.))
        .flex()
        .items_center()
        .rounded_full()
        .bg(progress::rail(glass, cx.theme().border.to_rgb()));
    for (a, b) in draft
        .selection
        .grouped_selected_chapter_spans(chapters.len())
    {
        track = track.child(band(
            chapters[a].start_millis,
            chapters[b].end_millis.unwrap_or(duration),
            accent.opacity(0.28),
        ));
    }
    for range in draft.selection.custom_time_ranges() {
        track = track.child(band(
            range.start_millis(),
            range.end_millis(),
            accent.opacity(0.5),
        ));
    }
    if let (Some(start), Some(end)) = (draft.start_marker_millis, draft.end_marker_millis)
        && end > start
    {
        track = track.child(band(start, end, accent));
    }
    for at in [draft.start_marker_millis, draft.end_marker_millis]
        .into_iter()
        .flatten()
    {
        track = track.child(
            div()
                .absolute()
                .left(relative(fraction(at)))
                .w(px(2.))
                .h(px(18.))
                .bg(accent),
        );
    }
    let position = |at| {
        div()
            .absolute()
            .left(relative(at))
            .w_0()
            .h_full()
            .flex()
            .items_center()
            .justify_center()
    };
    let mut labels = div().relative().h(px(12.)).text_size(px(10.));
    for (index, ch) in chapters.iter().enumerate() {
        let at = ch.start_millis;
        let model = v.model.clone();
        let label = state.localized_chapter_label(ch);
        if chapters.len() <= 24 {
            labels = labels.child(
                position(fraction(at)).child(div().flex_none().child((index + 1).to_string())),
            )
        }
        track = track.child(
            position(fraction(at)).child(
                div()
                    .id(("chapter", index))
                    .flex_none()
                    .size(px(12.))
                    .cursor_pointer()
                    .flex()
                    .items_center()
                    .justify_center()
                    .child(
                        div()
                            .size(px(6.))
                            .rounded_full()
                            .bg(cx.theme().muted_foreground),
                    )
                    .tooltip(move |w, cx| {
                        gpui_component::tooltip::Tooltip::new(label.clone()).build(w, cx)
                    })
                    .on_click(move |_, _, cx| {
                        model.update(cx, |s, cx| {
                            s.set_pending_download_range_playhead(at);
                            cx.notify()
                        })
                    }),
            ),
        );
    }
    track = track.child(
        position(value).child(
            SliderThumb::new(&slider)
                .start(false)
                .flex_none()
                .rounded_full()
                .size(px(12.))
                .bg(progress::segment(glass, accent.to_rgb())),
        ),
    );
    Some(
        col()
            .flex_none()
            .child(
                col()
                    .h(px(56.))
                    .px(px(8.))
                    .py(px(6.))
                    .gap_0()
                    .child(labels)
                    .child(
                        div()
                            .relative()
                            .flex_1()
                            .w_full()
                            .child(
                                canvas(
                                    move |bounds, _, _| width.set(bounds.size.width.into()),
                                    |_, _, _, _| {},
                                )
                                .absolute()
                                .size_full(),
                            )
                            .child(
                                Slider::new(&slider).size_full().child(
                                    SliderTrack::new(&slider)
                                        .size_full()
                                        .flex()
                                        .items_center()
                                        .child(track),
                                ),
                            ),
                    )
                    .child(
                        row()
                            .text_size(px(11.))
                            .justify_between()
                            .child(stamp(0))
                            .child(stamp(playhead))
                            .child(stamp(duration)),
                    ),
            )
            .child(actions)
            .child(saved)
            .into_any_element(),
    )
}
fn chapter_boundary_millis(chapters: &[ChapterOption], duration_millis: u64) -> Vec<u64> {
    let mut boundaries = vec![0, duration_millis];
    for chapter in chapters {
        boundaries.push(chapter.start_millis.min(duration_millis));
        if let Some(end) = chapter.end_millis {
            boundaries.push(end.min(duration_millis));
        }
    }
    boundaries.sort_unstable();
    boundaries.dedup();
    boundaries
}

fn snapped_timeline_millis(
    raw_millis: u64,
    duration_millis: u64,
    track_width: f32,
    boundaries: &[u64],
) -> u64 {
    if duration_millis == 0 || track_width <= 0.0 {
        return raw_millis.min(duration_millis);
    }
    let snap_window_millis =
        (duration_millis as f64 * 10.0_f32 as f64 / track_width as f64).round() as u64;

    boundaries
        .iter()
        .copied()
        .min_by_key(|boundary| raw_millis.abs_diff(*boundary))
        .filter(|boundary| raw_millis.abs_diff(*boundary) <= snap_window_millis)
        .unwrap_or(raw_millis)
        .min(duration_millis)
}
