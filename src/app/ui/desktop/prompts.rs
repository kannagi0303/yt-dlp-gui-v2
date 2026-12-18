use super::super::{
    options_prompts::{MusicDownloadPromptOption as Audio, music_download_save_mode_label},
    semantic_ui_metrics as metrics,
};
use super::controls::*;
use crate::{
    app::state::{
        AppState, GalleryDownloaderChoice as Downloader, MusicDownloadSaveMode,
        YoutubeLoginRescuePhase as Phase, YoutubePlaylistPromptKind as Playlist,
    },
    infrastructure::download_workspace::DeliveryConflictDecision as Decision,
};
use gpui::{AnyElement, App, Window, div, prelude::*, px};
use gpui_component::{ActiveTheme, Selectable};
pub(super) fn dialog(
    v: &View,
    fields: &mut Fields,
    window: &mut Window,
    cx: &mut App,
) -> Option<AnyElement> {
    let s = v.model.read(cx);
    let button = |key, action: fn(&mut AppState)| v.action_button(key, v.t(key, cx), true, action);
    let mut content = col()
        .p(px(8.))
        .bg(cx.theme().popover)
        .border_1()
        .border_color(cx.theme().border)
        .w(px(metrics::playlist_prompt_content_width()))
        .max_w_full();
    if let Some(prompt) = &s.youtube_playlist_prompt {
        let (heading, body) = match prompt.kind {
            Playlist::VideoAndPlaylist => (
                v.t("options.which_one_should_be_loaded", cx),
                v.t("options.both_video_and_playlist_were_detected", cx),
            ),
            Playlist::GenericPlaylist => (
                v.t("options.playlist", cx),
                v.t("options.this_playlist_may_contain_many_items", cx),
            ),
            Playlist::HighRiskPlaylist => {
                let risk = prompt.risk.expect("high risk prompt should include risk");
                (
                    format!(
                        "{}{}",
                        v.t("options.detected", cx),
                        v.t(risk.kind.label_key(), cx)
                    ),
                    v.t(risk.kind.note_key(), cx),
                )
            }
        };
        let mut actions = row();
        if matches!(prompt.kind, Playlist::VideoAndPlaylist) {
            actions = actions
                .child(button(
                    "options.video",
                    AppState::confirm_youtube_playlist_prompt_as_video,
                ))
                .child(button(
                    "options.playlist",
                    AppState::confirm_youtube_playlist_prompt,
                ));
        } else {
            actions = actions.child(button(
                "options.load",
                AppState::confirm_youtube_playlist_prompt,
            ))
        }
        content = content
            .child(v.t("options.playlist_prompt", cx))
            .child(div().font_weight(gpui::FontWeight::BOLD).child(heading))
            .child(body)
            .child(actions.child(button(
                "options.cancel",
                AppState::cancel_youtube_playlist_prompt,
            )));
    } else if s.gallery_downloader_choice_open() {
        if !s.gallery_downloader_multiple_allowed() {
            content = content.child(v.t("gallery.choice.downloader", cx)).child(
                row()
                    .child(
                        v.action_button("yt", "yt-dlp", true, |s| {
                            s.set_gallery_downloader_checks(true, false);
                            s.confirm_gallery_downloader_choice();
                        })
                        .flex_1(),
                    )
                    .child(
                        v.action_button("gallery", "gallery-dl", true, |s| {
                            s.set_gallery_downloader_checks(false, true);
                            s.confirm_gallery_downloader_choice();
                        })
                        .flex_1(),
                    )
                    .child(
                        button("options.cancel", AppState::cancel_gallery_downloader_choice)
                            .flex_1(),
                    ),
            );
        } else {
            content = content.child(v.t("gallery.choice.dual_hint", cx));
            let selected = s.gallery_downloader_choice();
            let yt = matches!(selected, Some(Downloader::YtDlp | Downloader::Both));
            let dl = matches!(selected, Some(Downloader::GalleryDl | Downloader::Both));
            let key = s.gallery_downloader_choice_action_label_key();
            content = content
                .child(v.t("gallery.choice.downloader", cx))
                .child(
                    row()
                        .child(v.check("yt", "yt-dlp", yt, move |s, b| {
                            s.set_gallery_downloader_checks(b, dl)
                        }))
                        .child(v.check("gallery", "gallery-dl", dl, move |s, b| {
                            s.set_gallery_downloader_checks(yt, b)
                        })),
                )
                .child(
                    row()
                        .child(button(
                            "options.cancel",
                            AppState::cancel_gallery_downloader_choice,
                        ))
                        .child(v.action_button(
                            key,
                            v.t(key, cx),
                            selected.is_some(),
                            AppState::confirm_gallery_downloader_choice,
                        )),
                );
        }
    } else if s.gallery_backend_prompt_open() {
        let origin = s.gallery_route_prompt_is_origin();
        let video = s.gallery_route_include_video();
        let images = s.gallery_route_include_images();
        let key = if origin {
            "action.analyze"
        } else {
            "action.add"
        };
        let cancel = button("options.cancel", AppState::cancel_gallery_route_prompt);
        let playlist = s.gallery_route_prompt_has_playlist_scope() && !origin;
        let count = s.ui_i18n_text_with_replacements(
            "gallery.media_count",
            &[("count", &s.gallery_route_image_count().to_string())],
        );
        content = content.child(v.t(
            if origin {
                "gallery.choice.content"
            } else {
                "gallery.choice.add_title"
            },
            cx,
        ));
        if origin {
            use gpui_component::radio::Radio;
            let a = v.model.clone();
            let b = a.clone();
            content = content
                .child(v.t("gallery.choice.origin_hint", cx))
                .child(
                    Radio::new("media-video")
                        .label(v.t("media.video", cx))
                        .checked(video)
                        .on_change(move |_, _, cx| {
                            a.update(cx, |s, cx| {
                                s.set_gallery_route_include_video(true);
                                cx.notify()
                            })
                        }),
                )
                .child(
                    Radio::new("media-images")
                        .label(count)
                        .checked(!video)
                        .on_change(move |_, _, cx| {
                            b.update(cx, |s, cx| {
                                s.set_gallery_route_include_images(true);
                                cx.notify()
                            })
                        }),
                );
        } else {
            if playlist {
                content = content
                    .child(v.t("options.which_one_should_be_loaded", cx))
                    .child(v.t("options.both_video_and_playlist_were_detected", cx))
            } else {
                content = content
                    .child(v.t("gallery.choice.add_hint", cx))
                    .child(v.t("gallery.choice.dual_media", cx))
                    .child(v.check(
                        "media-video",
                        v.t("media.video", cx),
                        video,
                        AppState::set_gallery_route_include_video,
                    ))
            }
            content = content.child(v.check(
                "media-images",
                count,
                images,
                AppState::set_gallery_route_include_images,
            ))
        }
        content = content.child(if playlist {
            row()
                .child(button(
                    "options.video",
                    AppState::confirm_gallery_route_as_video,
                ))
                .child(button(
                    "options.playlist",
                    AppState::confirm_gallery_route_as_playlist,
                ))
                .child(cancel)
        } else {
            row().child(cancel).child(v.action_button(
                key,
                v.t(key, cx),
                images || video,
                AppState::confirm_gallery_route_media,
            ))
        });
    } else if s.music_download_prompt_open() {
        let choice = s.music_download_prompt_choice();
        content =
            content
                .child(v.t("options.music_download_format", cx))
                .child(
                    row().flex_wrap()
                        .child(v.t("options.music_download_audio_label", cx))
                        .children(Audio::ALL.into_iter().enumerate().map(|(i, a)| {
                            let warn = matches!(a, Audio::Unified(target) if s.music_output_may_reencode(target));
                            let mut label = a.label(s);
                            if warn {
                                label.push_str(" *");
                            }
                            let button = v.action_button(format!("audio-{i}"), label, true, move |s| {
                                a.apply(s);
                                s.set_music_download_embed_cover(true);
                                s.set_music_download_write_tags(true);
                            })
                            .selected(a.is_selected(choice));
                            if warn {
                                button.tooltip(v.t("options.music_download_may_reencode", cx))
                            } else {
                                button
                            }
                        })),
                )
                .child(
                    row()
                        .child(v.t("options.music_download_save_label", cx))
                        .children(MusicDownloadSaveMode::ALL.into_iter().enumerate().map(
                            |(i, m)| {
                                v.action_button(
                                    format!("save-{i}"),
                                    music_download_save_mode_label(s, m),
                                    true,
                                    move |s| s.set_music_download_save_mode(m),
                                )
                                .selected(choice.save_mode == m)
                            },
                        )),
                )
                .child(
                    row()
                        .justify_end()
                        .child(button(
                            "options.cancel",
                            AppState::cancel_music_download_prompt,
                        ))
                        .child(button(
                            "action.download",
                            AppState::confirm_music_download_choice,
                        )),
                );
    } else if s.youtube_login_rescue_dialog_visible() {
        let phase = s.youtube_login_rescue_phase();
        let browser = s
            .youtube_login_rescue_browser_display_name()
            .unwrap_or("Chrome");
        let site = s.youtube_login_rescue_site_name().unwrap_or("Cookie");
        let message =
            |key| s.ui_i18n_text_with_replacements(key, &[("browser", browser), ("site", site)]);
        let target_error = s
            .youtube_login_rescue_target_error()
            .map(|e| s.localize_message(e));
        let target = v.model.clone();
        let cancel = button(
            "options.cancel",
            AppState::cancel_youtube_login_rescue_prompt,
        );
        content = match phase {
            Phase::Confirm => {
                let url = s.youtube_login_rescue_target_url().to_owned();
                let confirm_body = message("youtube_login_rescue.confirm_body");
                let hint = v.t("youtube_login_rescue.target_url_hint", cx);
                let actions = row()
                    .child(button(
                        "youtube_login_rescue.paste_clipboard",
                        AppState::paste_clipboard_to_youtube_login_rescue_target,
                    ))
                    .child(cancel)
                    .child(button(
                        "youtube_login_rescue.start",
                        AppState::start_youtube_login_rescue,
                    ));
                content
                    .on_drop(move |paths: &gpui::ExternalPaths, _, cx| {
                        target.update(cx, |s, cx| {
                            s.apply_youtube_login_rescue_dropped_paths(paths.paths().to_vec());
                            cx.notify()
                        })
                    })
                    .child(v.t("youtube_login_rescue.title", cx))
                    .child(div().h(px(v.height())).child(fields.input(
                        v,
                        "login-url",
                        &url,
                        &hint,
                        Some(AppState::set_youtube_login_rescue_target_url),
                        window,
                        cx,
                    )))
                    .children(target_error)
                    .child(confirm_body)
                    .child(v.t("youtube_login_rescue.cookie_note", cx))
                    .child(actions)
            }
            Phase::NoSupportedBrowser => content
                .child(v.t("youtube_login_rescue.no_browser_title", cx))
                .child(v.t("youtube_login_rescue.no_browser_body", cx))
                .child(button(
                    "action.confirm",
                    AppState::cancel_youtube_login_rescue_prompt,
                )),
            Phase::Failed => content
                .child(v.t("youtube_login_rescue.failed", cx))
                .child(
                    s.youtube_login_rescue_error()
                        .unwrap_or_default()
                        .to_owned(),
                )
                .child(row().child(cancel).child(button(
                    "youtube_login_rescue.retry",
                    AppState::retry_youtube_login_rescue_detection,
                ))),
            Phase::CookieExported => content
                .child(v.t("youtube_login_rescue.cookie_exported", cx))
                .child(message("youtube_login_rescue.cookie_exported_note"))
                .child(button(
                    "action.confirm",
                    AppState::close_youtube_login_rescue_browser,
                )),
            _ => content
                .child(message(match phase {
                    Phase::Starting => "youtube_login_rescue.opening",
                    Phase::WaitingForCookie => "youtube_login_rescue.waiting_for_cookie",
                    _ => "youtube_login_rescue.waiting_for_cdp",
                }))
                .child(v.t("youtube_login_rescue.do_not_close_note", cx)),
        }
    } else {
        return None;
    }
    Some(
        div()
            .absolute()
            .inset_0()
            .occlude()
            .flex()
            .items_center()
            .justify_center()
            .child(content)
            .into_any_element(),
    )
}
pub(super) fn delivery(v: &View, cx: &App) -> AnyElement {
    let s = v.model.read(cx);
    let (pairs, can_replace) = s.pending_delivery_conflict().unwrap();
    let mut list = scroll("delivery-conflict");
    use super::super::{
        delivery_conflict_properties::comparison_property_rows,
        file_display_time::format_unix_time_utc,
    };
    use crate::app::state::{DELIVERY_THUMBNAIL_POINTS, thumbnail_surface::ThumbnailTexture};
    let (previews, waiting) = s.pending_delivery_conflict_previews().unwrap();

    use crate::app::widgets::{icon::AppIcon, url_input::accent_blue_rgb};
    let [r, g, b] = accent_blue_rgb(cx.theme().is_dark());
    let accent = gpui::rgb(u32::from_be_bytes([0, r, g, b]));
    let unit = |n: f32| px(n * v.scale);
    let separator = || div().flex_none().w_full().h(px(1.)).bg(cx.theme().border);
    let icon = |symbol: AppIcon, size| {
        gpui::svg()
            .path(symbol.path())
            .size(unit(size))
            .text_color(cx.theme().foreground)
    };
    let thumb = unit(DELIVERY_THUMBNAIL_POINTS);
    for (index, pair) in pairs.iter().enumerate() {
        let label = |key: String, title: String, hint: String| {
            div()
                .id(key)
                .min_w_0()
                .truncate()
                .child(title)
                .tooltip(move |w, cx| {
                    gpui_component::tooltip::Tooltip::new(hint.clone()).build(w, cx)
                })
        };
        let path = &pair.destination.path;
        let name = path
            .file_name()
            .unwrap_or(path.as_os_str())
            .to_string_lossy()
            .to_string();
        let mut labels = row().gap_0();
        let mut bodies = row().items_start().gap_0();
        let mut dates = row().gap_0();
        for (side, (key, file)) in [
            ("delivery_conflict.source", &pair.source),
            ("delivery_conflict.destination", &pair.destination),
        ]
        .into_iter()
        .enumerate()
        {
            if side == 1 {
                let gap = || div().w(unit(28.)).flex_none();
                labels = labels.child(gap());
                dates = dates.child(gap());
                bodies = bodies.child(
                    gap()
                        .h(thumb)
                        .flex()
                        .items_center()
                        .justify_center()
                        .child(icon(AppIcon::ArrowRight, 24.)),
                );
            }
            let text = |role: &str, value: String| {
                label(
                    format!("delivery-{index}-{side}-{role}"),
                    value.clone(),
                    value,
                )
            };
            labels = labels.child(
                text("header", v.t(key, cx))
                    .flex_1()
                    .font_weight(gpui::FontWeight::BOLD),
            );
            let mut image = div()
                .size(thumb)
                .flex_none()
                .flex()
                .items_center()
                .justify_center();
            image = if let Some(ThumbnailTexture::Gpui(texture)) =
                previews.get(index).and_then(|p| p[side].texture.as_ref())
            {
                image.child(
                    gpui::img(texture.clone())
                        .size_full()
                        .object_fit(gpui::ObjectFit::Contain),
                )
            } else {
                image.child(icon(AppIcon::Package, 32.))
            };
            let size = file
                .size
                .map(|n| {
                    crate::infrastructure::download_progress_format::format_progress_bytes(n as f64)
                })
                .unwrap_or_else(|| "—".into());
            let mut info = col().flex_1().child(text("size", size));
            if let Some(preview) = previews.get(index) {
                for (i, value) in comparison_property_rows(preview, side)
                    .into_iter()
                    .enumerate()
                {
                    info = info.child(text(&format!("info-{i}"), value).text_size(unit(10.)));
                }
            }
            bodies = bodies.child(
                row()
                    .gap(unit(8.))
                    .items_start()
                    .flex_1()
                    .child(image)
                    .child(info),
            );
            dates = dates.child(
                text(
                    "date",
                    file.modified_unix
                        .map(format_unix_time_utc)
                        .unwrap_or_else(|| "—".into()),
                )
                .flex_1()
                .text_size(unit(10.)),
            );
        }
        list = list.child(
            col()
                .flex_none()
                .child(
                    label(
                        format!("delivery-name-{index}"),
                        name,
                        path.display().to_string(),
                    )
                    .text_color(accent)
                    .font_weight(gpui::FontWeight::BOLD),
                )
                .child(labels)
                .child(bodies)
                .child(dates)
                .child(separator()),
        );
    }
    col()
        .size_full()
        .child(div().font_weight(gpui::FontWeight::BOLD).child(v.t(
            if waiting {
                "delivery_conflict.preview_release"
            } else {
                "delivery_conflict.title"
            },
            cx,
        )))
        .child(separator())
        .child(list.flex_1())
        .child(separator())
        .child(
            row().gap(unit(8.)).children(
                [
                    ("delivery_conflict.keep_both", Decision::KeepBoth, !waiting),
                    (
                        "delivery_conflict.replace",
                        Decision::Replace,
                        can_replace && !waiting,
                    ),
                    ("options.cancel", Decision::Cancel, true),
                ]
                .map(|(key, action, enabled)| {
                    v.action_button(key, v.t(key, cx), enabled, move |s| {
                        s.resolve_delivery_conflict(action)
                    })
                    .flex_1()
                }),
            ),
        )
        .into_any_element()
}
