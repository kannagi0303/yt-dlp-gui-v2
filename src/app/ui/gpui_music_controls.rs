//! GPUI controls for Dev's player_rows/player_columns templates.
use super::{
    AppIcon, AppState, MusicAnalysisPearlEnvelope, MusicButtonRole, MusicContentRole,
    MusicPlaybackMode, MusicPlayerAuraDisplay, MusicPlayerNode, MusicPlayerRowNode,
    MusicSeekRangeKind, current_music_seek_ranges, music_analysis_pearl_targets,
    music_stage_bpm_display, played_seek_fill_ratios, player_columns, player_rows,
    seek_range_hover_text, seek_range_ratios, semantic_ui_metrics as metrics,
};
use crate::app::{
    language::text,
    state::MusicMixMode,
    ui::{
        controls::{Button, progress},
        gpui_template,
    },
    widgets::url_input::accent_blue_rgb,
};
use gpui::{
    AnyElement, App, Context, Entity, Subscription, Window, div, prelude::*, px, relative, rgb,
    rgba,
};
use gpui_base::slider::{Slider as BaseSlider, SliderIndicator, SliderThumb, SliderTrack};
use gpui_component::{
    ActiveTheme,
    button::Button as ComponentButton,
    popover::Popover,
    slider::{Slider, SliderEvent, SliderState, SliderValue},
};
use std::time::Instant;

pub(in crate::app::ui) struct Controls {
    model: Entity<AppState>,
    seek_focus: gpui::FocusHandle,
    volume: Entity<SliderState>,
    seek: Entity<SliderState>,
    _events: [Subscription; 2],
    pearls: MusicAnalysisPearlEnvelope,
    tick: Instant,
}

impl Controls {
    pub(in crate::app::ui) fn new(model: Entity<AppState>, cx: &mut Context<Self>) -> Self {
        let volume = cx.new(|cx| {
            SliderState::new()
                .min(0.)
                .max(1.)
                .step(0.)
                .default_value(model.read(cx).music_volume())
        });
        let seek = cx.new(|_| SliderState::new().min(0.).max(1.).step(0.));
        let on_volume = cx.subscribe(&volume, |this, _, event: &SliderEvent, cx| {
            if let SliderEvent::Change(SliderValue::Single(value)) = event {
                this.model.update(cx, |state, cx| {
                    state.set_music_volume(*value);
                    cx.notify();
                });
            }
        });
        let on_seek = cx.subscribe(&seek, |this, _, event: &SliderEvent, cx| {
            this.model.update(cx, |state, cx| {
                match event {
                    SliderEvent::Change(SliderValue::Single(value)) => {
                        state.set_music_seek_drag_ratio(Some(*value))
                    }
                    SliderEvent::Release(SliderValue::Single(value)) => {
                        state.finish_music_seek_drag(*value)
                    }
                    _ => return,
                }
                cx.notify();
            });
        });
        Self {
            model,
            seek_focus: cx.focus_handle(),
            volume,
            seek,
            _events: [on_volume, on_seek],
            pearls: Default::default(),
            tick: Instant::now(),
        }
    }

    pub(in crate::app::ui) fn render(
        &mut self,
        height: f32,
        spacing: f32,
        scale: f32,
        display: MusicPlayerAuraDisplay,
        window: &mut Window,
        cx: &mut App,
    ) -> AnyElement {
        let unit = move |n: f32| px(n * scale);
        let ((bpm, highlight), ratio, time) = self.model.update(cx, |state, _| {
            (
                music_stage_bpm_display(state),
                state.music_seek_display_ratio(),
                state.music_playback_time_text().to_owned(),
            )
        });
        let state = self.model.read(cx);
        for (slider, value) in [(&self.seek, ratio), (&self.volume, state.music_volume())] {
            if slider.read(cx).value() != SliderValue::Single(value) {
                slider.update(cx, |slider, cx| slider.set_value(value, window, cx));
            }
        }
        let state = self.model.read(cx);
        let dark = cx.theme().is_dark();
        let glass = crate::app::ui::material::glass_enabled(cx);
        let [r, g, b] = accent_blue_rgb(dark);
        let accent = rgb(u32::from_be_bytes([0, r, g, b]));

        let model = &self.model;
        let icon = |symbol: AppIcon| {
            gpui_component::Icon::default()
                .path(symbol.path())
                .flex_none()
                .size(unit(
                    height * metrics::MAIN_MUSIC_PLAYBACK_ICON_SCALE_FROM_BUTTON,
                ))
        };
        let button = |id: &'static str, selected: bool, content: AnyElement| {
            Button::new(id)
                .scale(scale)
                .player(height, selected.then(|| accent.into()), content)
        };
        let dt = self.tick.elapsed().as_secs_f32().min(0.05);
        self.tick = Instant::now();
        if self.pearls.item_id != display.primary_item_id {
            self.pearls = MusicAnalysisPearlEnvelope {
                item_id: display.primary_item_id,
                ..Default::default()
            };
        }
        self.pearls
            .advance(music_analysis_pearl_targets(display), dt);
        let messages = state.languages.current();
        let music = messages.scope("music");
        let controls = gpui_template::player_columns(
            player_columns(spacing.max(metrics::MAIN_MUSIC_PLAYER_CONTROL_SPACING_MINIMUM) * scale),
            |node| match node {
                MusicPlayerNode::ContentPresenter(
                    MusicContentRole::Time
                    | MusicContentRole::Bpm
                    | MusicContentRole::AnalysisPearls,
                ) => Some(node.auto_width(height) * scale),
                _ => None,
            },
            &mut |node| {
                let cell = div()
                    .flex()
                    .items_center()
                    .justify_center()
                    .h(unit(height))
                    .when(
                        matches!(
                            node,
                            MusicPlayerNode::ContentPresenter(
                                MusicContentRole::Time
                                    | MusicContentRole::Bpm
                                    | MusicContentRole::AnalysisPearls
                            )
                        ),
                        |d| d.w_full().min_w_0().whitespace_nowrap(),
                    )
                    .when(
                        !matches!(
                            node,
                            MusicPlayerNode::ContentPresenter(
                                MusicContentRole::Time
                                    | MusicContentRole::Bpm
                                    | MusicContentRole::AnalysisPearls
                            )
                        ),
                        |d| d.w(unit(node.auto_width(height))),
                    );
                match node {
                    MusicPlayerNode::Button(role) => {
                        let owner = model.clone();
                        let mode = state.music_playback_mode_kind();
                        let trigger = button(
                            role.id_salt(),
                            matches!(role, MusicButtonRole::PlaybackMode)
                                && mode != MusicPlaybackMode::Sequential,
                            icon(role.icon(state)).into_any_element(),
                        );
                        if matches!(role, MusicButtonRole::PlaybackMode) {
                            let choices =
                                MusicPlaybackMode::ALL.map(|m| (m, music.text(m.label_key())));
                            cell.child(mode_popup(
                                "music-order-choices",
                                trigger.tooltip(music.format(
                                    "PlaybackOrder",
                                    "Playback order: {mode}",
                                    &[("mode", &state.music_playback_mode_text())],
                                )),
                                owner,
                                172.,
                                scale,
                                mode,
                                choices,
                                AppState::set_music_playback_mode,
                            ))
                        } else {
                            cell.child(trigger.on_click(move |_, _, cx| {
                                owner.update(cx, |state, cx| {
                                    role.activate(state);
                                    cx.notify();
                                })
                            }))
                        }
                    }
                    MusicPlayerNode::ContentPresenter(role) => match role {
                        MusicContentRole::Time => cell.child(time.clone()),
                        MusicContentRole::Bpm => cell
                            .text_color(if highlight {
                                accent.into()
                            } else {
                                cx.theme().muted_foreground
                            })
                            .child(bpm.clone()),
                        MusicContentRole::Spacer => cell,
                        MusicContentRole::Volume => {
                            let volume = self.volume.clone();
                            cell.child(
                                Popover::new("music-volume-popup")
                                    .trigger(
                                        button(
                                            "music-volume",
                                            false,
                                            icon(AppIcon::VolumeHigh).into_any_element(),
                                        )
                                        .tooltip(text("music.volume", cx)),
                                    )
                                    .content(move |_, _, _| {
                                        div()
                                            .w(
                                                unit(
                                                    metrics::main_music_player_volume_popup_width(),
                                                ),
                                            )
                                            .h(unit(metrics::DEV_INTERACT_HEIGHT))
                                            .flex()
                                            .items_center()
                                            .child(Slider::new(&volume))
                                    }),
                            )
                        }
                        MusicContentRole::StageControls => {
                            let mode = state.music_mix_mode();
                            let owner = model.clone();
                            let radius = (height * 0.5
                                - metrics::MAIN_MUSIC_ROUND_BUTTON_RADIUS_INSET)
                                .max(1.);
                            let face = div()
                                .relative()
                                .size(unit(radius * 2.))
                                .flex_none()
                                .flex()
                                .items_center()
                                .justify_center()
                                .text_size(unit(
                                    height * metrics::MAIN_MUSIC_STAGE_LABEL_SCALE_FROM_BUTTON,
                                ))
                                .child("M")
                                .when(mode.enabled(), |b| {
                                    b.child(
                                        div()
                                            .absolute()
                                            .left(relative(0.79))
                                            .top(relative(0.21))
                                            .size_0()
                                            .flex()
                                            .items_center()
                                            .justify_center()
                                            .child(
                                                div()
                                                    .flex_none()
                                                    .size(unit((radius * 0.18).max(1.5) * 2.))
                                                    .rounded_full()
                                                    .bg(accent),
                                            ),
                                    )
                                });
                            let trigger =
                                button("music-mix-mode", mode.enabled(), face.into_any_element())
                                    .tooltip(music.format(
                                        "MixMode",
                                        "Mix: {mode}",
                                        &[("mode", &music.text(mode.label()))],
                                    ));
                            cell.child(mode_popup(
                                "music-mix-choices",
                                trigger,
                                owner,
                                188.,
                                scale,
                                mode,
                                MusicMixMode::ALL
                                    .map(|choice| (choice, music.text(choice.label()))),
                                AppState::set_music_mix_mode,
                            ))
                        }
                        MusicContentRole::AnalysisPearls => {
                            let glint = (1.
                                - display
                                    .primary
                                    .map(|field| field.beat_phase)
                                    .unwrap_or(1.)
                                    .clamp(0., 1.))
                            .powf(7.)
                                * 0.14;
                            cell.gap(unit(2.)).children((0..4).map(|i| {
                                let level = self.pearls.fast[i].clamp(0., 1.);
                                let radius =
                                    metrics::main_music_player_analysis_pearl_radius(level + glint);
                                let motion = metrics::main_music_player_analysis_pearl_max_lift()
                                    * self.pearls.signed_motion(i);
                                let tint = |alpha: f32| {
                                    rgba(u32::from_be_bytes([
                                        r,
                                        g,
                                        b,
                                        (alpha * 255.).round() as u8,
                                    ]))
                                };
                                div()
                                    .flex_1()
                                    .min_w_0()
                                    .flex()
                                    .items_center()
                                    .justify_center()
                                    .child(
                                        div()
                                            .relative()
                                            .bottom(unit(motion))
                                            .flex_none()
                                            .size(unit(radius * 4.3))
                                            .rounded_full()
                                            .bg(tint(0.10 + level * 0.10))
                                            .flex()
                                            .items_center()
                                            .justify_center()
                                            .child(
                                                div()
                                                    .size(unit(radius * 2.))
                                                    .rounded_full()
                                                    .bg(tint(0.48 + level * 0.52)),
                                            ),
                                    )
                            }))
                        }
                    },
                }
                .into_any_element()
            },
        );
        let mut controls = Some(controls);
        gpui_template::scaled(player_rows(), scale, &mut |node| match node {
            MusicPlayerRowNode::Controls => controls.take().unwrap().into_any_element(),
            MusicPlayerRowNode::Seek => {
                if let Some(error) = state.music_player_error_text() {
                    return div()
                        .truncate()
                        .text_color(rgb(if dark { 0xc44040 } else { 0xd20020 }))
                        .child(error.to_owned())
                        .into_any_element();
                }
                let ranges = current_music_seek_ranges(state);
                let duration = state.music_current_duration_seconds().unwrap_or_default();
                let playable = seek_range_ratios(&ranges, duration, MusicSeekRangeKind::Playable);
                let mix = seek_range_ratios(&ranges, duration, MusicSeekRangeKind::Mix);
                let played = played_seek_fill_ratios(ratio, playable);
                let band = |(start, end): (f32, f32), color: gpui::Rgba, endpoints: bool| {
                    div()
                        .absolute()
                        .left(relative(start))
                        .w(relative(end - start))
                        .h_full()
                        .rounded_full()
                        .bg(progress::segment(glass, color))
                        .when(endpoints, |band| {
                            band.min_w(unit(1.)).children([0., 1.].map(|edge| {
                                div()
                                    .absolute()
                                    .left(relative(edge))
                                    .top(unit(-2.))
                                    .bottom(unit(-2.))
                                    .w(unit(1.))
                                    .bg(color)
                            }))
                        })
                };
                let dragging = state.music_seek_drag_ratio().is_some();
                let track =
                    SliderIndicator::new(&self.seek)
                        .relative()
                        .flex()
                        .items_center()
                        .w_full()
                        .h(unit(4.))
                        .group_hover("music-seek", |s| s.h(unit(5.)))
                        .rounded_full()
                        .bg(progress::rail(
                            glass,
                            rgb(if dark { 0x454545 } else { 0xe6e6e6 }),
                        ))
                        .children(playable.map(|range| {
                            band(range, rgba(u32::from_be_bytes([r, g, b, 84])), true)
                        }))
                        .children(played.map(|range| band(range, accent, false)))
                        .children(mix.map(|range| band(range, rgb(0xf2a83a), true)))
                        .child(
                            div()
                                .absolute()
                                .left(relative(ratio))
                                .w_0()
                                .h_full()
                                .flex()
                                .items_center()
                                .justify_center()
                                .child(
                                    SliderThumb::new(&self.seek)
                                        .start(false)
                                        .flex_none()
                                        .rounded_full()
                                        .bg(progress::segment(glass, accent))
                                        .size(unit(if dragging { 12. } else { 9. }))
                                        .when(!dragging, |s| {
                                            s.group_hover("music-seek", |s| s.size(unit(11.)))
                                        }),
                                ),
                        );
                let hint = seek_range_hover_text(&ranges, duration);
                div()
                    .size_full()
                    .px(unit(metrics::MAIN_MUSIC_SEEK_BAR_HORIZONTAL_INSET))
                    .child(
                        div()
                            .relative()
                            .flex()
                            .items_center()
                            .size_full()
                            .id("music-painted-seek-bar")
                            .group("music-seek")
                            .when(!ranges.is_empty(), |s| {
                                s.tooltip(move |window, cx| {
                                    gpui_component::tooltip::Tooltip::new(hint.clone())
                                        .build(window, cx)
                                })
                            })
                            .child(
                                BaseSlider::new(&self.seek)
                                    .track_focus(&self.seek_focus)
                                    .size_full()
                                    .child(
                                        SliderTrack::new(&self.seek)
                                            .flex()
                                            .items_center()
                                            .size_full()
                                            .child(track),
                                    ),
                            ),
                    )
                    .into_any_element()
            }
        })
        .size_full()
        .into_any_element()
    }
}

fn mode_popup<T: Copy + PartialEq + 'static, const N: usize>(
    id: &'static str,
    trigger: Button,
    model: Entity<AppState>,
    width: f32,
    scale: f32,
    current: T,
    options: [(T, String); N],
    select: fn(&mut AppState, T),
) -> Popover {
    let unit = move |n: f32| px(n * scale);
    Popover::new(id).trigger(trigger).content(move |_, _, cx| {
        let popup = cx.entity();
        div()
            .flex()
            .flex_col()
            .w(unit(width))
            .children(options.iter().enumerate().map(|(index, (value, label))| {
                let value = *value;
                let active = current == value;
                let target = model.clone();
                let popup = popup.clone();
                ComponentButton::new((id, index))
                    .compact()
                    .w_full()
                    .h(unit(28.))
                    .text_size(unit(11.))
                    .when(active, |b| b.bg(cx.theme().selection))
                    .child(format!("{}{label}", if active { "✓  " } else { "   " }))
                    .on_click(move |_, window, cx| {
                        target.update(cx, |state, cx| {
                            select(state, value);
                            cx.notify();
                        });
                        popup.update(cx, |popup, cx| popup.dismiss(window, cx));
                    })
            }))
    })
}
