use super::super::{
    batch_list_template::{QueueNode, queue_template},
    common::UiText,
    controls::{Button, Progress},
    gpui_template, item_card,
    item_card_gallery::feedback::GalleryFeedback,
    semantic_ui_metrics as metrics,
    single_mode::{SingleModeLayoutMetrics, SingleModeView},
    single_mode_preview,
    single_mode_template::{
        SingleModeNode, build_single_mode_template, right_column_width_for_layout_width,
    },
};
use super::{controls::*, standard_card};
use crate::app::ui::material::{self, Glass};
use crate::app::widgets::icon::AppIcon;
use crate::{
    app::state::{
        AppMode, FormatPickerKind as Kind, ThumbnailRenderSource,
        thumbnail_surface::{GpuiThumbnails, ThumbnailTexture},
    },
    infrastructure::DownloadTargetKind as Target,
};
use gpui::{AnyElement, App, ObjectFit, SharedString, Window, div, img, prelude::*, px};
use gpui_component::{ActiveTheme, Disableable, Sizable, menu::ContextMenuExt};

pub(super) fn render(
    v: &View,
    fields: &mut Fields,
    surface: &GpuiThumbnails,
    safe: f32,
    progress: f32,
    window: &mut Window,
    cx: &mut App,
) -> AnyElement {
    let state = v.model.read(cx);
    if state.app_mode() == AppMode::Origin {
        let view = SingleModeView::from_state(state);
        let margin = super::super::CONTENT_MARGIN;
        let width = f32::from(window.viewport_size().width) / v.scale
            - f32::from(margin.left + margin.right);
        let metrics = SingleModeLayoutMetrics::new(metrics::DEV_INTERACT_HEIGHT, state, width);
        let template = build_single_mode_template(&metrics);
        let glass = material::glass_enabled(cx);
        let base = super::super::single_mode::youtube_hashtag_base_url(&view.webpage_url);
        return gpui_template::scaled(template, v.scale, &mut |node| match node {
            SingleModeNode::TitleField => material::field_surface(
                fields.input(
                    v,
                    "single-title",
                    &view.title,
                    &view.title_hint,
                    None,
                    window,
                    cx,
                ),
                glass,
            )
            .into_any_element(),
            SingleModeNode::DescriptionField => material::field_surface(
                fields.description(
                    v.scale,
                    &view.description,
                    base.clone(),
                    &view.description_hint,
                    window,
                    cx,
                ),
                glass,
            )
            .into_any_element(),
            SingleModeNode::Thumbnail => {
                let url = &view.thumbnail_url;
                let src = v.model.update(cx, |s, _| {
                    s.single_thumbnail_render_source_for_url(
                        surface,
                        url,
                        [
                            right_column_width_for_layout_width(width) * v.scale,
                            metrics.right_thumbnail_height * v.scale,
                        ],
                    )
                });
                let model = v.model.clone();
                let save = v.t("item.save_as", cx);
                div()
                    .size_full()
                    .id("single-thumbnail")
                    .when(!glass, |d| d.border_1().border_color(cx.theme().border))
                    .rounded(px(material::WINDOW_RADIUS))
                    .overflow_hidden()
                    .bg(gpui::rgba(0xffffff05))
                    .relative()
                    .child(image(
                        src,
                        url,
                        &view.thumbnail_hint,
                        material::WINDOW_RADIUS,
                    ))
                    .when(glass, |d| d.child(material::layer(Glass::Panel)))
                    .when(
                        !view.duration_text.trim().is_empty()
                            && right_column_width_for_layout_width(width) > 60.
                            && metrics.right_thumbnail_height > 22.,
                        |d| d.child(duration_badge(view.duration_text.clone(), v.scale)),
                    )
                    .context_menu(move |menu, _, _| {
                        let model = model.clone();
                        menu.item(
                            gpui_component::menu::PopupMenuItem::new(save.clone()).on_click(
                                move |_, _, cx| {
                                    model.update(cx, |s, cx| {
                                        let current = SingleModeView::from_state(s);
                                        single_mode_preview::save_single_mode_thumbnail_as(
                                            s, &current,
                                        );
                                        cx.notify()
                                    })
                                },
                            ),
                        )
                    })
                    .into_any_element()
            }
            SingleModeNode::DownloadThumbnailCheckbox => row()
                .w_full()
                .justify_end()
                .child(
                    v.check(
                        "thumbnail",
                        v.t("item.download_thumbnail", cx),
                        v.model.read(cx).item_defaults.write_thumbnail,
                        |s, b| s.set_write_thumbnail(b),
                    )
                    .text_size(px(material::FIELD_FONT * v.scale))
                    .flex_none(),
                )
                .into_any_element(),
            SingleModeNode::RightInfo => {
                let line_height = px(metrics::SINGLE_MODE_INFO_LINE_HEIGHT * v.scale);
                let info_row = |label: String| {
                    row()
                        .h(line_height)
                        .flex_none()
                        .gap(px(
                            metrics::SINGLE_MODE_INFO_LABEL_TO_VALUE_HORIZONTAL_GAP * v.scale
                        ))
                        .child(
                            div()
                                .w(px(metrics::SINGLE_MODE_INFO_LABEL_WIDTH * v.scale))
                                .flex_none()
                                .truncate()
                                .child(label),
                        )
                };
                let mut lines = col()
                    .flex_none()
                    .gap_0()
                    .text_size(px(metrics::SINGLE_MODE_INFO_TEXT_FONT_SIZE * v.scale))
                    .line_height(line_height);
                if view.status_lines.is_empty() {
                    for (key, value) in [
                        ("single.info.channel", view.creator_name.clone()),
                        (
                            "single.info.date",
                            single_mode_preview::format_single_info_date(&view.upload_date),
                        ),
                        (
                            "single.info.views",
                            single_mode_preview::compact_count_text(&view.view_count),
                        ),
                    ] {
                        if !value.is_empty() {
                            lines = lines.child(
                                info_row(v.t(key, cx))
                                    .child(info_value(key, value, &view, window, cx)),
                            )
                        }
                    }
                }
                let messages = v.model.read(cx).languages.current();
                let progress = messages.scope("progress");
                for (label, value) in &view.status_lines {
                    // Translate the display names only. Raw workflow details stay searchable.
                    let label = match label.as_str() {
                        "Downloader" | "Downloaded" | "Total" | "Speed" | "Elapsed" | "ETA"
                        | "Connections" | "Frame" | "Time" | "Progress" | "Status" | "Error" => {
                            progress.text(label)
                        }
                        _ => label.clone(),
                    };
                    lines = lines.child(
                        info_row(label).child(
                            div()
                                .flex_1()
                                .min_w_0()
                                .text_right()
                                .truncate()
                                .child(value.clone()),
                        ),
                    )
                }
                col()
                    .id("classic-info")
                    .size_full()
                    .overflow_y_scroll()
                    .gap_0()
                    .child(lines)
                    .into_any_element()
            }
            SingleModeNode::FormatRows => formats(v, 0, cx),
        })
        .size_full()
        .into_any_element();
    }
    let live: std::collections::HashSet<_> = state.queue_items.iter().map(|item| item.id).collect();
    fields.names.retain(|id, _| live.contains(id));
    let standard = state.app_mode() == AppMode::Standard;
    let gap = if standard { metrics::CLASSIC_GAP } else { 3. };
    let tree = queue_template(state, gap * v.scale, safe);
    gpui_template::render(tree, &mut |node| match node {
        QueueNode::Toolbar => {
            let s = v.model.read(cx);
            let q = s.queue_summary();
            let summary = format!(
                "{} {}  {} {}  {} {}  {} {}",
                v.t("item.all", cx),
                q.total,
                v.t("item.queued", cx),
                q.queued,
                v.t("item.done", cx),
                q.completed,
                v.t("item.failed", cx),
                q.failed
            );
            row()
                .child(
                    div()
                        .when(standard, |d| {
                            d.text_color(cx.theme().foreground.opacity(0.78))
                        })
                        .when(!standard, |d| d.font_weight(gpui::FontWeight::BOLD))
                        .flex_1()
                        .truncate()
                        .child(summary),
                )
                .child(
                    v.queue_button(
                        "clear",
                        v.t("item.clear_all", cx),
                        !s.queue_items.is_empty(),
                        |s| s.clear_queue(),
                    )
                    .when(standard, |b| b.secondary())
                    .child(icon(AppIcon::Eraser, cx)),
                )
                .into_any_element()
        }
        QueueNode::Pool(items) => {
            let list = gpui_template::render(*items, &mut |node| match node {
                QueueNode::Item { index, id } => {
                    let reveal = v.model.update(cx, |s, _| {
                        s.queue_display_mode_is_audio() && s.take_music_scroll_to_item_request(id)
                    });
                    let card = card(v, index, id, surface, progress, fields, window, cx);
                    if reveal {
                        let anchor = gpui::ScrollAnchor::for_handle(fields.batch.clone());
                        anchor.scroll_to(window, cx);
                        div()
                            .id(("queue-item", id))
                            .anchor_scroll(Some(anchor))
                            .child(card)
                            .into_any_element()
                    } else {
                        card
                    }
                }
                QueueNode::Empty if v.model.read(cx).queue_display_mode_is_audio() => {
                    super::music_row::render(
                        v,
                        None,
                        ThumbnailRenderSource::None,
                        "",
                        progress,
                        surface,
                        cx,
                    )
                }
                QueueNode::Empty => {
                    let dims = metrics::item_card_thumbnail_size().map(|side| side * v.scale);
                    let placeholder = image(
                        ThumbnailRenderSource::None,
                        "",
                        &v.t("item.thumbnail", cx),
                        material::WINDOW_RADIUS,
                    );
                    standard_card::frame(v.scale, cx)
                        .child(standard_card::thumbnail(dims, placeholder, cx))
                        .child(
                            col()
                                .flex_1()
                                .gap(px(metrics::CLASSIC_GAP * v.scale))
                                .child(standard_card::title(
                                    v.t("item.add_a_video_url", cx),
                                    v.scale,
                                ))
                                .child(formats(v, 0, cx))
                                .child(
                                    standard_card::field_row(
                                        v.t(UiText::FILE_NAME, cx),
                                        v.scale,
                                        cx,
                                    )
                                    .child(standard_card::filename(false, None, cx)),
                                ),
                        )
                        .into_any_element()
                }
                _ => unreachable!(),
            })
            .flex_none();
            if standard {
                standard_card::container(list, &fields.batch, cx).into_any_element()
            } else {
                tracked_scroll("batch-list", fields.batch.clone(), list).into_any_element()
            }
        }
        _ => unreachable!(),
    })
    .size_full()
    .into_any_element()
}

fn image(src: ThumbnailRenderSource, url: &str, hint: &str, radius: f32) -> AnyElement {
    match src {
        ThumbnailRenderSource::Texture(ready) => {
            let ThumbnailTexture::Gpui(image) = ready.foreground;
            {
                return img(image)
                    .size_full()
                    .rounded(px(radius))
                    .object_fit(ObjectFit::Contain)
                    .into_any_element();
            }
        }
        ThumbnailRenderSource::DirectUrl if !url.trim().is_empty() => {
            return img(SharedString::from(url.to_owned()))
                .size_full()
                .rounded(px(radius))
                .object_fit(ObjectFit::Contain)
                .into_any_element();
        }
        _ => {}
    }
    row()
        .size_full()
        .justify_center()
        .child(hint.to_owned())
        .into_any_element()
}

fn card(
    v: &View,
    index: usize,
    id: u64,
    surface: &GpuiThumbnails,
    progress: f32,
    fields: &mut Fields,
    window: &mut Window,
    cx: &mut App,
) -> AnyElement {
    let s = v.model.read(cx);
    let audio = s.queue_display_mode_is_audio();
    let url = s.item_thumbnail_url(index).to_owned();
    let dims = (if audio {
        [metrics::music_compact_cover_size(); 2]
    } else {
        metrics::item_card_thumbnail_size()
    })
    .map(|side| side * v.scale);
    let source = v.model.update(cx, |s, _| {
        s.queue_thumbnail_render_source(surface, id, std::slice::from_ref(&url), dims)
    });
    let s = v.model.read(cx);
    if audio {
        return super::music_row::render(v, Some(index), source, &url, progress, surface, cx);
    }
    let title = s.item_title_text(index).to_string();
    let hint = s
        .localized_thumbnail_hint(s.item_thumbnail_hint(index))
        .to_string();
    let duration = s.item_duration_text(index).to_owned();
    let site = s.queue_items[index]
        .metadata()
        .and_then(|m| crate::app::site_icon::yt_dlp_site_icon(&m.extractor_key));
    let thumb =
        standard_card::thumbnail(dims, queue_thumbnail(source, &url, &hint, surface, cx), cx)
            .when_some(site, |d, icon| {
                d.child(
                    img(crate::app::site_icon::gpui_site_icon(icon))
                        .absolute()
                        .top(px(4. * v.scale))
                        .left(px(4. * v.scale))
                        .size(px(16. * v.scale)),
                )
            })
            .when(!duration.is_empty(), |d| {
                d.child(duration_badge(duration, v.scale))
            });
    let cancel = s.item_has_cancellable_download_workflow(id);
    let remove = Button::new(format!("remove-{id}"))
        .scale(v.scale)
        .field_action()
        .disabled(if cancel {
            s.item_download_stopping(id)
        } else {
            !s.item_can_remove(index)
        })
        .icon(
            if cancel {
                AppIcon::Stop
            } else {
                AppIcon::WindowClose
            }
            .path(),
        )
        .on_click(v.action(move |s| {
            if cancel {
                s.cancel_item_download(id);
            } else {
                s.remove_queue_item(id);
            }
        }));
    let mut body = col()
        .gap(px(metrics::CLASSIC_GAP * v.scale))
        .flex_1()
        .child(
            row()
                .items_start()
                .gap(px(metrics::CLASSIC_GAP * v.scale))
                .child(
                    row()
                        .flex_1()
                        .min_h(px(metrics::item_card_field_row_height() * v.scale))
                        .gap(px(metrics::CLASSIC_GAP * v.scale))
                        .when(s.item_title_is_loading(index), |r| {
                            r.child(
                                gpui_component::spinner::Spinner::new().with_size(px(9. * v.scale)),
                            )
                        })
                        .child(
                            standard_card::title(title.clone(), v.scale)
                                .id(("card-title", id))
                                .tooltip(move |w, cx| {
                                    gpui_component::tooltip::Tooltip::new(title.clone())
                                        .build(w, cx)
                                }),
                        ),
                )
                .child(remove),
        );
    if !s.item_uses_seed_compact_layout(index) {
        body = body.child(formats(v, index, cx));
    }
    if s.can_start_gallery_item_download(index) {
        body = body.child(
            v.queue_button(
                format!("gallery-{id}"),
                v.t("action.download", cx),
                true,
                move |s| {
                    if let Err(err) = s.start_gallery_download(id) {
                        s.set_last_action_message(err)
                    }
                },
            )
            .secondary(),
        )
    }
    if matches!(
        &s.queue_items[index].backend,
        crate::domain::QueueBackend::YtDlp
    ) {
        if let Some(error) = s.item_error_text(index) {
            body = body.child(
                row()
                    .text_color(cx.theme().danger)
                    .child(v.t("item.error", cx))
                    .child(div().flex_1().truncate().child(s.localize_message(&error))),
            )
        } else if !s.item_is_busy(index) && s.queue_items[index].pending_delivery.is_some() {
            body = body.child(v.t("item.status.awaiting_delivery", cx))
        }
        body = body.child(super::output::render(v, index, id, fields, window, cx));
    }
    standard_card::frame(v.scale, cx)
        .child(thumb)
        .child(body)
        .into_any_element()
}

fn formats(v: &View, index: usize, cx: &App) -> AnyElement {
    let s = v.model.read(cx);
    let item = s.queue_items.get(index);
    let loaded = item.is_some();
    let standard = s.app_mode() == AppMode::Standard;
    let gap = px(metrics::CLASSIC_GAP * v.scale);
    let id = item.map_or(0, |i| i.id);
    if loaded && let Some(feedback) = GalleryFeedback::from_state(s, index) {
        if s.app_mode() == AppMode::Origin && super::super::single_mode_gallery::row_count(s) == 0 {
            return div().into_any_element();
        }
        let folder = feedback.folder;
        let exists = folder.as_ref().is_some_and(|p| p.is_dir());
        let h = px(metrics::item_card_field_row_height() * v.scale);
        return col()
            .gap(gap)
            .child(
                row()
                    .gap(gap)
                    .h(h)
                    .child(v.t(
                        if feedback.timeline {
                            "media.section"
                        } else {
                            "about.status"
                        },
                        cx,
                    ))
                    .child(
                        v.queue_button(
                            format!("range-{id}"),
                            feedback.range_text,
                            feedback.timeline && !s.item_is_busy(index),
                            move |s| s.open_gallery_range_picker(id),
                        )
                        .when(standard, |b| b.field_action()),
                    )
                    .child(feedback.counter),
            )
            .child(
                row()
                    .gap(gap)
                    .h(h)
                    .child(v.t("main.target_folder", cx))
                    .child(div().flex_1().truncate().child(feedback.folder_text))
                    .child(
                        v.queue_button(format!("gallery-folder-{id}"), "", exists, move |s| {
                            if let Some(dir) = folder.as_ref().filter(|p| p.is_dir()) {
                                match crate::infrastructure::open_output_folder(
                                    &dir.display().to_string(),
                                ) {
                                    Ok(()) => s.set_last_action_message("gallery.folder_opened"),
                                    Err(e) => s.set_last_action_message(e),
                                }
                            }
                        })
                        .when(standard, |b| b.field_action())
                        .size(h)
                        .min_w_0()
                        .p_0()
                        .child(icon(AppIcon::ArrowRight, cx)),
                    ),
            )
            .into_any_element();
    }
    let mut rows = col().gap(gap);
    for (kind, key, target, visible) in [
        (Kind::Video, UiText::VIDEO, Some(Target::Video), true),
        (
            Kind::Audio,
            UiText::AUDIO,
            Some(Target::Audio),
            !loaded || s.item_shows_audio_format_row(index),
        ),
        (
            Kind::Subtitle,
            UiText::SUBTITLE,
            Some(Target::Subtitle),
            loaded && s.item_shows_subtitle_row(index),
        ),
        (
            Kind::Section,
            UiText::SECTION,
            None,
            loaded && s.item_shows_download_section_row(index),
        ),
    ] {
        if !visible {
            continue;
        }
        let summary = if !loaded {
            v.t(
                if kind == Kind::Video {
                    "item.after_adding_choose_the_video_format_here"
                } else {
                    "item.after_adding_choose_the_audio_format_here"
                },
                cx,
            )
        } else if matches!(kind, Kind::Section) {
            s.selected_download_section_summary(index)
        } else {
            s.selected_format_summary(index, kind)
        };
        let enabled = loaded
            && !s.item_is_busy(index)
            && !(matches!(kind, Kind::Audio) && s.item_uses_muxed_video(index));
        let progress = if loaded
            && match kind {
                Kind::Video | Kind::Audio => s.item_av_progress_visible(index),
                Kind::Subtitle => s.item_subtitle_progress_visible(index),
                _ => false,
            } {
            Progress::percent(format!("progress-{id}-{key}"), s.item_progress(index, kind))
        } else {
            None
        };
        let selector = Button::new(format!("format-{id}-{key}"))
            .scale(v.scale)
            .field(progress)
            .label(summary)
            .disabled(!enabled)
            .on_click(v.action(move |s| {
                if let Some(index) = s.queue_items.iter().position(|i| i.id == id) {
                    s.open_format_picker(index, kind)
                }
            }));
        let mut line = if standard {
            standard_card::field_row(v.t(key, cx), v.scale, cx)
        } else {
            row()
                .gap(gap)
                .flex_none()
                .h(px(metrics::item_card_field_row_height() * v.scale))
                .child(v.t(key, cx))
        }
        .child(selector);
        if let Some(target) = target {
            let can_export = loaded && s.item_can_export(index, target);
            line = line.child(
                Button::new(format!("export-{id}-{key}"))
                    .scale(v.scale)
                    .field_action()
                    .icon(AppIcon::Download.path())
                    .disabled(!can_export)
                    .when(standard && !can_export && !cx.theme().is_dark(), |b| {
                        b.opacity(0.55)
                    })
                    .on_click(v.action(move |s| item_card::open_export_dialog(s, id, target))),
            );
        }
        rows = rows.child(line)
    }
    rows.into_any_element()
}

fn icon(icon: AppIcon, cx: &App) -> impl IntoElement {
    gpui::svg()
        .path(icon.path())
        .flex_none()
        .size(px(16.))
        .text_color(cx.theme().foreground)
}

fn duration_badge(text: String, scale: f32) -> impl IntoElement {
    let unit = |n: f32| px(n * scale);
    div()
        .absolute()
        .bottom(unit(2.))
        .right(unit(2.))
        .w(unit(54.))
        .h(unit(16.))
        .flex()
        .items_center()
        .justify_center()
        .rounded(unit(2.))
        .bg(gpui::rgba(0x00000096))
        .text_color(gpui::rgb(0xffffff))
        .text_size(unit(10.))
        .child(text)
}

fn info_value(
    key: &'static str,
    value: String,
    view: &SingleModeView,
    window: &Window,
    cx: &App,
) -> impl IntoElement {
    let link = key == "single.info.channel"
        && single_mode_preview::is_youtube_source(&view.webpage_url)
        && !view.creator_url.is_empty();
    div()
        .id(key)
        .flex_1()
        .min_w_0()
        .text_right()
        .truncate()
        .when(link, |d| {
            let url = view.creator_url.clone();
            d.text_color(cx.theme().link)
                .when(window.modifiers().control, |d| {
                    d.cursor_pointer().underline()
                })
                .on_click(move |e, _, _| {
                    if e.modifiers().control {
                        let _ = crate::infrastructure::open_external_url(&url);
                    }
                })
        })
        .child(value)
}

fn queue_thumbnail(
    source: ThumbnailRenderSource,
    url: &str,
    hint: &str,
    surface: &GpuiThumbnails,
    cx: &App,
) -> AnyElement {
    use crate::app::state::thumbnail_surface::ThumbnailSurface;
    use std::time::{Duration, Instant};
    const FOREGROUND_FADE: Duration = Duration::from_millis(300);
    const BACKGROUND_FADE: Duration = Duration::from_millis(450);

    fn fade_alpha(now: Instant, start: Instant, duration: Duration) -> u8 {
        let elapsed = now.saturating_duration_since(start);
        let progress = (elapsed.as_secs_f32() / duration.as_secs_f32()).clamp(0.0, 1.0);
        let eased = 1.0 - (1.0 - progress).powi(2);
        (eased * 255.0).round() as u8
    }

    let ThumbnailRenderSource::Texture(ready) = source else {
        return image(source, url, hint, material::WINDOW_RADIUS);
    };
    let now = Instant::now();
    let radius = px(material::WINDOW_RADIUS);
    let mut panel = div()
        .relative()
        .size_full()
        .rounded(radius)
        .overflow_hidden();
    let opacity = |at, duration| {
        let alpha = fade_alpha(now, at, duration);
        if alpha < u8::MAX {
            surface.request_repaint_after(Duration::from_millis(16));
        }
        f32::from(alpha) / 255.
    };
    if let (Some(ThumbnailTexture::Gpui(bg)), Some(at)) =
        (ready.blurred_background, ready.background_ready_at)
    {
        let alpha = opacity(at, BACKGROUND_FADE);
        let dimmer = if cx.theme().is_dark() { 150 } else { 185 };
        panel = panel.child(
            div()
                .absolute()
                .inset_0()
                .opacity(alpha)
                .child(
                    img(bg)
                        .size_full()
                        .rounded(radius)
                        .object_fit(ObjectFit::Cover),
                )
                .child(
                    div()
                        .absolute()
                        .inset_0()
                        .rounded(radius)
                        .bg(gpui::rgba(dimmer)),
                ),
        );
    }
    let ThumbnailTexture::Gpui(fg) = ready.foreground;
    panel
        .child(
            div()
                .absolute()
                .inset_0()
                .opacity(opacity(ready.foreground_ready_at, FOREGROUND_FADE))
                .child(
                    img(fg)
                        .size_full()
                        .rounded(radius)
                        .object_fit(ObjectFit::Contain),
                ),
        )
        .into_any_element()
}
