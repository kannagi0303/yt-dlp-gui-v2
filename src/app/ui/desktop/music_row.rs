use crate::app::state::{AppState, ItemTitleVisualState, MusicItemCacheActivity};
use crate::app::ui::material::{Glass, GlassExt};
use crate::domain::CompactMusicState;
pub(super) enum CompactRowVisualState {
    Idle,
    Resolving,
    Playing { progress: f32 },
    Paused { progress: f32 },
    Finished,
    Downloaded,
    Failed,
}

pub(super) fn presentation(state: &AppState, index: usize) -> (CompactRowVisualState, String) {
    let item = &state.queue_items[index];
    let item_id = item.id;
    let music_state = item.compact_music_state.unwrap_or(CompactMusicState::Ready);
    let duration_text = &item.duration_text;
    let cache_progress = state.music_item_cache_progress_ratio(item_id);
    let playback_progress = state.music_item_playback_progress_ratio(item_id);
    let cue_pending = state.music_mix_next_pending_item_indicator(item_id);
    let has_complete_cache = state.music_item_has_complete_cache(item_id);
    let cache_activity = (!has_complete_cache)
        .then(|| state.music_item_cache_activity(item_id))
        .flatten();
    let (mut visual_state, mut status_text) = compact_music_visual_state(
        state,
        music_state,
        duration_text,
        playback_progress,
        cache_progress,
    );

    if let Some(progress_text) = state.music_item_compact_progress_status_text(item_id) {
        status_text = progress_text;
    }
    if let Some(cache_activity) = cache_activity {
        status_text = compact_cache_activity_status_text(state, cache_activity, cache_progress);
    }
    if cue_pending {
        status_text = compact_mix_next_status_text(state, cache_activity, cache_progress);
    }
    if state.item_title_visual_state(index) == ItemTitleVisualState::Completed {
        visual_state = CompactRowVisualState::Downloaded;
        status_text = state.ui_i18n_text_for_key("music.status.completed");
    } else if has_complete_cache {
        visual_state = CompactRowVisualState::Finished;
    }

    (visual_state, status_text)
}
fn compact_cache_activity_status_text(
    state: &AppState,
    activity: MusicItemCacheActivity,
    cache_progress: f32,
) -> String {
    match activity {
        MusicItemCacheActivity::Preparing => state.ui_i18n_text_for_key("music.status.resolving"),
        MusicItemCacheActivity::Caching if cache_progress > 0.0 && cache_progress < 0.999 => {
            format!(
                "{}%",
                (cache_progress * 100.0).round().clamp(1.0, 99.0) as u32
            )
        }
        MusicItemCacheActivity::Caching => state.ui_i18n_text_for_key("music.status.caching"),
    }
}

fn compact_mix_next_status_text(
    state: &AppState,
    cache_activity: Option<MusicItemCacheActivity>,
    cache_progress: f32,
) -> String {
    let label = state.languages.current().scope("music").text("Mix next");
    if cache_activity == Some(MusicItemCacheActivity::Caching)
        && cache_progress > 0.0
        && cache_progress < 0.999
    {
        return format!(
            "{label} · {}%",
            (cache_progress * 100.0).round().clamp(1.0, 99.0) as u32
        );
    }
    label
}

fn compact_music_visual_state(
    app: &AppState,
    state: CompactMusicState,
    duration_text: &str,
    playback_progress: f32,
    cache_progress: f32,
) -> (CompactRowVisualState, String) {
    match state {
        CompactMusicState::Resolving => (
            CompactRowVisualState::Resolving,
            app.ui_i18n_text_for_key("music.status.resolving"),
        ),
        CompactMusicState::Buffering => {
            let label = if cache_progress > 0.0 {
                format!(
                    "{}%",
                    (cache_progress * 100.0).round().clamp(1.0, 99.0) as u32
                )
            } else {
                app.ui_i18n_text_for_key("music.status.buffering")
            };
            (CompactRowVisualState::Resolving, label)
        }
        CompactMusicState::Ready => (
            if cache_progress >= 0.999 {
                CompactRowVisualState::Finished
            } else {
                CompactRowVisualState::Idle
            },
            if duration_text.trim().is_empty() {
                app.ui_i18n_text_for_key("music.status.ready")
            } else {
                duration_text.to_owned()
            },
        ),
        CompactMusicState::Playing => (
            if cache_progress >= 0.999 {
                CompactRowVisualState::Finished
            } else {
                CompactRowVisualState::Playing {
                    progress: playback_progress,
                }
            },
            if cache_progress < 1.0 {
                app.ui_i18n_text_for_key("music.status.caching")
            } else {
                app.ui_i18n_text_for_key("music.status.playing")
            },
        ),
        CompactMusicState::Paused => (
            if cache_progress >= 0.999 {
                CompactRowVisualState::Finished
            } else {
                CompactRowVisualState::Paused {
                    progress: playback_progress,
                }
            },
            app.ui_i18n_text_for_key("music.status.paused"),
        ),
        CompactMusicState::Failed => (
            CompactRowVisualState::Failed,
            app.ui_i18n_text_for_key("music.status.failed"),
        ),
    }
}

use super::controls::View;
use crate::app::{
    state::{
        ThumbnailRenderSource,
        thumbnail_surface::{GpuiThumbnails, ThumbnailSurface, ThumbnailTexture},
    },
    ui::{common::UiText, controls::Progress, semantic_ui_metrics as metrics},
    widgets::{icon::AppIcon, url_input::accent_blue_rgb},
};
use gpui::{AnyElement, App, div, img, prelude::*, px, rgb, rgba, svg};
use gpui_component::ActiveTheme;

pub(super) fn render(
    v: &View,
    index: Option<usize>,
    source: ThumbnailRenderSource,
    url: &str,
    material: f32,
    surface: &GpuiThumbnails,
    cx: &App,
) -> AnyElement {
    use CompactRowVisualState::*;
    let s = v.model.read(cx);
    let scale = v.scale;
    let unit = |n: f32| px(n * scale);
    let dark = cx.theme().is_dark();
    let glass = crate::app::ui::material::glass_enabled(cx);
    let [r, g, b] = accent_blue_rgb(dark);
    let blue = rgb(u32::from_be_bytes([0, r, g, b]));
    let green = rgb(if dark { 0x9acd32 } else { 0x008020 });
    let red = rgb(0xd24a4a);
    let (state, status) = index
        .map(|i| presentation(s, i))
        .unwrap_or_else(|| (Idle, v.t(UiText::AUDIO, cx)));
    let title = index
        .map(|i| s.queue_items[i].title.clone())
        .unwrap_or_else(|| v.t("item.add_an_audio_url", cx));
    let id = index.map(|i| s.queue_items[i].id).unwrap_or_default();
    let current = index.is_some() && s.music_current_item_id() == Some(id);
    let playing = index.is_some() && s.music_item_is_playing(id);
    let mix = index.is_some() && s.music_item_navigation_uses_mix(id);
    let pending = index.is_some() && s.music_mix_next_pending_item_indicator(id);
    let active = pending
        || (index.is_some()
            && !s.music_item_has_complete_cache(id)
            && s.music_item_cache_activity(id).is_some());
    let pulse = if active {
        use std::time::{Duration, Instant};
        static START: std::sync::OnceLock<Instant> = std::sync::OnceLock::new();
        surface.request_repaint_after(Duration::from_millis(80));
        (START.get_or_init(Instant::now).elapsed().as_secs_f32() * std::f32::consts::TAU / 1.35)
            .sin()
            * 0.5
            + 0.5
    } else {
        0.
    };
    let base = if material > 0. {
        let (rgb, alpha) = if dark {
            (0x0c0c0e00, 160.)
        } else {
            (0xfafcff00, 198.)
        };
        rgba(rgb | (255. + (alpha - 255.) * material).round() as u32)
    } else {
        cx.theme().background.to_rgb()
    };
    let (tint, k) = match state {
        Failed => (rgb(0xaa3636), 0.12),
        Playing { .. } => (blue, 0.06),
        Paused { .. } => (blue, 0.04),
        _ => (blue, 0.),
    };
    let fill = gpui::Rgba {
        r: base.r * (1. - k) + tint.r * k,
        g: base.g * (1. - k) + tint.g * k,
        b: base.b * (1. - k) + tint.b * k,
        a: base.a,
    };
    let title_color = match state {
        Failed => red,
        Finished => blue,
        Downloaded => green,
        _ => cx.theme().foreground.to_rgb(),
    };
    let status_color = match state {
        Failed => red,
        Finished | Playing { .. } => blue,
        Downloaded => green,
        _ => cx.theme().muted_foreground.to_rgb(),
    };
    let cover_size = metrics::music_compact_cover_size();
    let symbol = |icon: AppIcon, size| {
        svg()
            .path(icon.path())
            .flex_none()
            .size(unit(size))
            .text_color(cx.theme().foreground)
    };
    let mut cover = div()
        .id(("play", id))
        .relative()
        .flex_none()
        .size(unit(cover_size))
        .flex()
        .items_center()
        .justify_center()
        .rounded(unit(5.));
    cover = match source {
        ThumbnailRenderSource::Texture(ready) => {
            let ThumbnailTexture::Gpui(tex) = ready.foreground;
            cover.child(img(tex).size_full().object_fit(gpui::ObjectFit::Fill))
        }
        ThumbnailRenderSource::DirectUrl if !url.is_empty() => cover.child(
            img(gpui::SharedString::from(url.to_owned()))
                .size_full()
                .object_fit(gpui::ObjectFit::Fill),
        ),
        _ => cover
            .bg(rgb(if dark { 0x303238 } else { 0xe8ebf2 }))
            .child(symbol(AppIcon::VolumeHigh, cover_size * 0.5)),
    };
    let glow = |lo: f32, span: f32| blue.opacity((lo + span * pulse) / 255.);
    cover = cover.child(
        div()
            .absolute()
            .inset_0()
            .rounded(unit(5.))
            .border_1()
            .border_color(cx.theme().border)
            .when(active, |d| {
                if pending {
                    d.border(unit(1.2 + 0.8 * pulse))
                        .border_color(glow(96., 96.))
                } else {
                    d.border(unit(1. + 0.6 * pulse))
                        .border_color(glow(62., 72.))
                }
            }),
    );
    if index.is_some() {
        let owner = v.model.clone();
        let (label, icon) = if playing {
            ("Pause", AppIcon::Pause)
        } else if mix {
            ("Mix next", AppIcon::SkipNext)
        } else {
            ("Play", AppIcon::Play)
        };
        let label = s.languages.current().scope("music").text(label);
        let radius = cover_size * 0.32;
        cover = cover
            .cursor_pointer()
            .on_click(move |_, _, cx| {
                owner.update(cx, |s, cx| {
                    s.play_music_item(id);
                    cx.notify()
                })
            })
            .tooltip(move |w, cx| gpui_component::tooltip::Tooltip::new(label.clone()).build(w, cx))
            .child(
                div()
                    .absolute()
                    .inset_0()
                    .flex()
                    .items_center()
                    .justify_center()
                    .when(!current && !active, |d| {
                        d.opacity(0.).group_hover("track", |d| d.opacity(1.))
                    })
                    .child(
                        div()
                            .size(unit(radius * 2.))
                            .rounded_full()
                            .bg(rgba(if dark { 0x00000091 } else { 0xffffffbe }))
                            .relative()
                            .when(glass, |d| d.glass(Glass::Play))
                            .flex()
                            .items_center()
                            .justify_center()
                            .child(symbol(icon, radius * 1.15)),
                    ),
            );
    }
    let radius = if glass {
        px(11.)
    } else {
        unit(metrics::music_compact_row_corner_radius())
    };
    let progress = if index.is_some() && s.music_item_compact_progress_visible(id) {
        let ratio = s.music_item_compact_progress_ratio(id);
        Progress::ratio(("music-progress", id), ratio)
            .filter(|_| ratio < 0.999)
            .map(|p| p.rounded(radius))
    } else {
        None
    };
    let mut line = div()
        .group("track")
        .relative()
        .flex()
        .items_center()
        .h(unit(metrics::music_compact_row_height()))
        .mx(unit(1.))
        .pl(unit(metrics::music_compact_row_horizontal_padding()))
        .pr(unit(6.))
        .rounded(radius)
        .bg(if glass { fill.opacity(0.45) } else { fill })
        .when(glass, |d| d.glass(Glass::Card))
        .children(progress)
        .child(
            div()
                .absolute()
                .inset_0()
                .rounded(radius)
                .when(!glass, |d| d.border_1().border_color(cx.theme().border))
                .when(active, |d| {
                    if pending {
                        d.bg(glow(20., 30.))
                            .border(unit(1.15 + 0.75 * pulse))
                            .border_color(glow(80., 95.))
                    } else {
                        d.bg(glow(10., 18.))
                            .border(unit(0.95 + 0.55 * pulse))
                            .border_color(glow(52., 68.))
                    }
                }),
        )
        .when(current, |d| {
            d.child(
                div()
                    .absolute()
                    .left_0()
                    .top(unit(4.))
                    .bottom(unit(4.))
                    .w(unit(2.))
                    .rounded(unit(1.))
                    .bg(blue),
            )
        })
        .child(cover)
        .child(
            div()
                .flex_1()
                .mx(unit(6.))
                .min_w_0()
                .text_size(unit(14.))
                .text_color(title_color)
                .truncate()
                .child(title),
        )
        .child(
            div()
                .flex_none()
                .w(unit(48.))
                .text_center()
                .whitespace_nowrap()
                .text_color(status_color)
                .child(status),
        );
    let action = div().flex_none().size(px(v.height()));
    line = line.child(if index.is_some() {
        action.child(
            v.queue_button(format!("remove-{id}"), "", true, move |s| {
                s.remove_queue_item(id);
            })
            .size_full()
            .p_0()
            .rounded(unit(2.))
            .child(
                svg()
                    .path(AppIcon::WindowClose.path())
                    .size(unit(14.))
                    .text_color(cx.theme().muted_foreground)
                    .group_hover("track", |d| {
                        d.text_color(rgb(if dark { 0xc44040 } else { 0xd20020 }))
                    }),
            ),
        )
    } else {
        action
    });
    line.into_any_element()
}
