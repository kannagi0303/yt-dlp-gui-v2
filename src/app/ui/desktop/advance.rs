use super::super::{
    advance_tab_template::{AdvanceRootNode as Node, advance_root_template},
    processing_conversion::{ConversionNode, conversion_label, conversion_nodes},
};
use super::controls::*;
use super::settings_page::{segments, switch};
use crate::{
    app::state::{
        AdvanceDetailPage as Page, AppState, CookieFileSourceMode as Source,
        CookieUsageMode as Cookie,
    },
    infrastructure::{
        AudioPolicy, ContainerPolicy, FileTimeMode, PostProcessMode, SubtitlePolicy,
        VideoCodecPolicy, conversion_choice::ConversionChoice as Choice,
    },
};
use gpui::{AnyElement, App, Window, div, prelude::*, px};
use gpui_component::scroll::ScrollableElement;
use gpui_component::{ActiveTheme, Selectable};
pub(super) fn render(
    v: &View,
    fields: &mut Fields,
    window: &mut Window,
    cx: &mut App,
) -> AnyElement {
    let s = v.model.read(cx);
    if let Some(page) = s.advance_detail_page {
        let mut body = col();
        let mut header = row().child(v.action_button(
            "advance-back",
            v.t("action.back", cx),
            true,
            AppState::close_advance_detail_page,
        ));
        match page {
            Page::CookieManager => {
                header = header.child(v.t("advance.cookie_manager_title", cx));
                body = body.child(v.action_button(
                    "add-cookie",
                    v.t("advance.add_cookie", cx),
                    true,
                    AppState::open_youtube_login_rescue_prompt,
                ));
                let entries = s.saved_cookie_files();
                if entries.is_empty() {
                    body = body.child(v.t("advance.cookie_manager_empty", cx))
                }
                if !entries.is_empty() {
                    body = body.child(
                        row().font_weight(gpui::FontWeight::BOLD).children(
                            [
                                "advance.cookie_manager_name",
                                "advance.cookie_manager_updated",
                                "advance.cookie_manager_actions",
                            ]
                            .map(|k| div().flex_1().child(v.t(k, cx))),
                        ),
                    )
                }
                for (i, entry) in entries.iter().enumerate() {
                    let refresh = entry.id.clone();
                    let remove = refresh.clone();
                    body = body.child(
                        row()
                            .child(div().flex_1().truncate().child(entry.display_name.clone()))
                            .child(div().flex_1().truncate().child(
                                super::super::file_display_time::format_unix_time_utc(
                                    entry.updated_unix,
                                ),
                            ))
                            .child(v.action_button(
                                format!("refresh-{i}"),
                                v.t("advance.cookie_manager_refresh", cx),
                                true,
                                move |s| s.refresh_saved_cookie_file(&refresh),
                            ))
                            .child(v.action_button(
                                format!("delete-{i}"),
                                v.t("advance.cookie_manager_delete", cx),
                                true,
                                move |s| s.delete_saved_cookie_file(&remove),
                            )),
                    )
                }
            }
            Page::Transcode => {
                let auto = v.t("processing.choice.source", cx);
                let preserve = v.t("processing.subtitle.preserve", cx);
                let embed = v.t("processing.subtitle.embed", cx);
                let burn = v.t("processing.subtitle.burn", cx);
                for (index, node) in conversion_nodes().into_iter().enumerate() {
                    let options: Vec<(Choice, &str)> = match node {
                        ConversionNode::Video => vec![
                            (Choice::Video(VideoCodecPolicy::Auto), &auto),
                            (Choice::Video(VideoCodecPolicy::H264), "H.264"),
                            (Choice::Video(VideoCodecPolicy::Hevc), "HEVC"),
                            (Choice::Video(VideoCodecPolicy::Av1), "AV1"),
                        ],
                        ConversionNode::Audio => vec![
                            (Choice::Audio(AudioPolicy::Auto), &auto),
                            (Choice::Audio(AudioPolicy::Aac), "AAC"),
                            (Choice::Audio(AudioPolicy::Opus), "Opus"),
                            (Choice::Audio(AudioPolicy::Flac), "FLAC"),
                        ],
                        ConversionNode::Container => vec![
                            (Choice::Container(ContainerPolicy::Auto), &auto),
                            (Choice::Container(ContainerPolicy::Mp4), "MP4"),
                            (Choice::Container(ContainerPolicy::Mkv), "MKV"),
                            (Choice::Container(ContainerPolicy::Mov), "MOV"),
                        ],
                        ConversionNode::Subtitle => vec![
                            (Choice::Subtitle(SubtitlePolicy::Preserve), &preserve),
                            (Choice::Subtitle(SubtitlePolicy::Embed), &embed),
                            (Choice::Subtitle(SubtitlePolicy::Burn), &burn),
                        ],
                    };
                    body = body.child(
                        row()
                            .w_full()
                            .flex_wrap()
                            .child(div().mr_auto().child(conversion_label(s, node)))
                            .children(options.into_iter().enumerate().map(
                                |(i, (choice, label))| {
                                    v.action_button(
                                        format!("conversion-{index}-{i}"),
                                        label.to_owned(),
                                        true,
                                        move |s| {
                                            let mut intent = s.config.transcode_intent.clone();
                                            choice.clicked_value(&intent).apply(&mut intent);
                                            s.set_transcode_intent(intent)
                                        },
                                    )
                                    .selected(choice.is_selected(&s.config.transcode_intent))
                                    .when(choice.is_selected(&s.config.transcode_intent), |b| {
                                        b.bg(cx.theme().selection)
                                    })
                                    .when(
                                        !choice.is_selected(&s.config.transcode_intent)
                                            && !choice.is_compatible(&s.config.transcode_intent),
                                        |b| {
                                            b.bg(if cx.theme().is_dark() {
                                                gpui::rgb(0).into()
                                            } else {
                                                cx.theme().muted
                                            })
                                        },
                                    )
                                },
                            )),
                    );
                }
            }
        }
        return col()
            .size_full()
            .child(header)
            .child(body.flex_1().overflow_y_scrollbar().id(match page {
                Page::Transcode => "transcode",
                Page::CookieManager => "cookies",
            }))
            .into_any_element();
    }
    super::settings_page::page(
        "advance-tab-scroll",
        fields.advance.clone(),
        v.scale,
        advance_root_template(),
        |node| section_node(v, node, fields, window, cx),
    )
}

fn section_node(
    v: &View,
    node: Node,
    fields: &mut Fields,
    window: &mut Window,
    cx: &mut App,
) -> AnyElement {
    let s = v.model.read(cx);
    let c = s.config.clone();
    let paths = s.tool_paths.clone();
    let section = |key| form_section(v, key, cx);
    let toggle = |label, key, checked, set: fn(&mut AppState, bool)| {
        super::settings_page::toggle(v, label, v.t(key, cx), checked, set, cx)
    };
    let post = |key, current, set| {
        segments(
            v,
            key,
            current,
            PostProcessMode::variants().map(|m| (m, v.t(m.label_key(), cx))),
            set,
            cx,
        )
    };
    match node {
        Node::ConfigSource => section("advance.source")
            .child(
                v.setting("advance.config", cx).child(named_menu(
                    v,
                    "yt-dlp-config-file",
                    paths.yt_dlp_config,
                    std::iter::once((String::new(), v.t("advance.none", cx))).chain(
                        s.available_yt_dlp_config_files()
                            .into_iter()
                            .map(|o| (o.path, o.name)),
                    ),
                    |s, x| s.set_yt_dlp_config_path(x),
                )),
            )
            .child(toggle(
                "advance.analysis",
                "advance.force_analysis",
                c.force_analysis,
                AppState::set_force_analysis,
            )),
        Node::Network => network(v, fields, window, cx),
        Node::PostProcessing => section("advance.post_processing")
            .child(post(
                "advance.thumbnail",
                c.thumbnail_mode,
                AppState::set_thumbnail_post_process_mode,
            ))
            .child(post(
                "advance.subtitles",
                c.subtitle_mode,
                AppState::set_subtitle_post_process_mode,
            ))
            .child(post(
                "advance.chapters",
                c.chapter_mode,
                AppState::set_chapter_post_process_mode,
            ))
            .child(
                toggle(
                    "advance.download_conversion",
                    "advance.enable",
                    c.post_download_conversion_enabled,
                    AppState::set_enable_builtin_transcode_after_download,
                )
                .child(v.action_button(
                    "conversion",
                    v.t("advance.settings", cx),
                    true,
                    |s| s.open_advance_detail_page(Page::Transcode),
                )),
            ),
        Node::DownloadProcessing => {
            let block = section("advance.download_control")
                .child(
                    v.setting("advance.concurrent_fragments", cx)
                        .child(choice_menu(
                            v,
                            "advance.concurrent_fragments",
                            paths.concurrent_fragments,
                            s.available_concurrent_fragment_values()
                                .into_iter()
                                .map(|n| {
                                    (
                                        n,
                                        if n == 1 {
                                            v.t("advance.1_default", cx)
                                        } else {
                                            n.to_string()
                                        },
                                    )
                                }),
                            AppState::set_concurrent_fragments,
                            Some(paths.concurrent_fragments.max(1).to_string()),
                            None,
                        )),
                )
                .child(toggle(
                    "advance.live_streams",
                    "advance.download_live_streams_from_start_experimental",
                    c.live_from_start,
                    AppState::set_live_from_start,
                ));
            let chapter = toggle(
                "advance.chapters",
                "advance.chapter_download_compatibility_mode",
                paths.chapter_compatibility_mode,
                AppState::set_chapter_compatibility_mode,
            );
            let range = toggle(
                "advance.download_range",
                "advance.always_show_download_range",
                c.always_show_download_range,
                AppState::set_always_show_download_range,
            );
            let time = choices(
                v,
                "advance.file_time",
                paths.file_time_mode,
                [
                    FileTimeMode::None,
                    FileTimeMode::UseUploadDate,
                    FileTimeMode::UseDownloadTime,
                ]
                .map(|m| (m, v.t(m.label_key(), cx))),
                AppState::set_file_time_mode,
                cx,
            );
            block
                .child(
                    v.setting("advance.rate_limit", cx)
                        .child(text_field(v).child(fields.input(
                            v,
                            "rate",
                            &paths.limit_rate,
                            &v.t("advance.e_g_2m_800k_leave_empty_for_unlimited", cx),
                            Some(|s, x| s.set_limit_rate(x)),
                            window,
                            cx,
                        ))),
                )
                .child(chapter)
                .child(range)
                .child(time)
        }
        Node::Aria2 => super::settings_page::heading(v, "Aria2".into(), cx).child(toggle(
            "advance.external_downloader",
            "advance.use_aria2_external_downloader",
            s.item_defaults.use_aria2,
            AppState::set_use_aria2,
        )),
    }
    .into_any_element()
}

// A saved file or profile can disappear from the current discovery result.
fn named_menu(
    v: &View,
    id: &'static str,
    current: String,
    items: impl IntoIterator<Item = (String, String)>,
    set: fn(&mut AppState, String),
) -> gpui::Div {
    let items: Vec<_> = items.into_iter().collect();
    let value = if current.trim().is_empty() {
        String::new()
    } else {
        current
    };
    let fallback = (!items.iter().any(|(key, _)| *key == value)).then(|| value.clone());
    choice_menu(v, id, value, items, set, fallback, None)
}
fn text_field(v: &View) -> gpui::Div {
    let width = super::super::semantic_ui_metrics::advance_form_standard_text_field_width();
    div()
        .min_w_0()
        .w(px(width * v.scale))
        .max_w_full()
        .h(px(v.height()))
}

fn network(v: &View, fields: &mut Fields, window: &mut Window, cx: &mut App) -> gpui::Div {
    let s = v.model.read(cx);
    let paths = s.tool_paths.clone();
    let c = &s.config;
    let section = |key| form_section(v, key, cx);
    let toggle = |label, key, checked, set: fn(&mut AppState, bool)| {
        super::settings_page::toggle(v, label, v.t(key, cx), checked, set, cx)
    };
    let usage = s.cookie_usage_mode();
    let mut block = section("advance.network_access");
    let proxy = switch(
        v,
        "advance.proxy",
        v.t("advance.enable_proxy", cx),
        c.proxy_enabled,
        AppState::set_proxy_enabled,
    );
    let certificate = toggle(
        "advance.certificate",
        "advance.skip_certificate_verification",
        paths.no_check_certificates,
        AppState::set_no_check_certificates,
    );
    let modes = segments(
        v,
        "advance.cookie",
        usage,
        [
            (Cookie::Off, v.t("advance.cookie.off", cx)),
            (Cookie::Browser, v.t("advance.cookie.browser", cx)),
            (Cookie::File, v.t("advance.cookie.file", cx)),
        ],
        AppState::set_cookie_usage_mode,
        cx,
    );
    let proxy_input = fields.input(
        v,
        "proxy",
        &paths.proxy_url,
        "protocol://ip:port",
        Some(|s, x| s.set_proxy_url(x)),
        window,
        cx,
    );
    let impersonate = fields.input(
        v,
        "impersonate",
        &paths.impersonate,
        "chrome",
        Some(AppState::set_impersonate),
        window,
        cx,
    );
    block = block
        .child(
            v.setting("advance.proxy", cx).child(
                col()
                    .flex_1()
                    .items_start()
                    .child(proxy)
                    .child(text_field(v).child(proxy_input)),
            ),
        )
        .child(certificate)
        .child(
            super::settings_page::item(v, "impersonate", "--impersonate".into())
                .child(text_field(v).child(impersonate)),
        )
        .child(modes);
    if usage == Cookie::Browser {
        let state = v.model.read(cx);
        let sources = state
            .available_browser_cookie_sources()
            .into_iter()
            .filter(|o| o.value != "auto" && o.value != "file")
            .map(|o| (o.value.to_string(), o.label.to_owned()));
        let profiles = std::iter::once((String::new(), v.t("advance.default", cx))).chain(
            state
                .available_browser_cookie_profiles()
                .into_iter()
                .map(|o| (o.value.to_string(), o.label.to_owned())),
        );
        block = block.child(
            v.setting("advance.browser", cx).child(
                row()
                    .flex_1()
                    .flex_wrap()
                    .child(named_menu(
                        v,
                        "browser-cookie-source",
                        paths.browser_cookie_source.clone(),
                        sources,
                        AppState::set_browser_cookie_source,
                    ))
                    .child(named_menu(
                        v,
                        "browser-cookie-profile",
                        paths.browser_cookie_profile.clone(),
                        profiles,
                        AppState::set_browser_cookie_profile,
                    )),
            ),
        );
    }
    if usage == Cookie::File {
        let source = v.model.read(cx).cookie_file_source_mode();
        block = block
            .child(segments(
                v,
                "advance.cookie_file_source",
                source,
                [
                    (Source::Custom, v.t("advance.cookie_file_custom", cx)),
                    (
                        Source::AutoSelect,
                        v.t("advance.cookie_file_auto_select", cx),
                    ),
                ],
                AppState::set_cookie_file_source_mode,
                cx,
            ))
            .when(source == Source::AutoSelect, |block| {
                block.child(
                    v.setting("advance.cookie_manager_row", cx)
                        .child(v.action_button(
                            "cookies",
                            v.t("advance.manage_cookie", cx),
                            true,
                            |s| s.open_advance_detail_page(Page::CookieManager),
                        )),
                )
            });
        if source == Source::Custom {
            block = block.child(
                v.setting("advance.file", cx)
                    .child(
                        div()
                            .flex_1()
                            .min_w_0()
                            .h(px(v.height()))
                            .child(fields.input(
                                v,
                                "cookie-path",
                                &paths.browser_cookie_file,
                                &v.t("advance.no_cookies_txt_selected", cx),
                                None,
                                window,
                                cx,
                            )),
                    )
                    .child(v.action_button(
                        "browse",
                        v.t("advance.browse", cx),
                        true,
                        choose_cookie_file,
                    ))
                    .child(
                        v.action_button("clear-file", v.t("advance.clear", cx), true, |s| {
                            s.set_browser_cookie_file(String::new())
                        }),
                    ),
            )
        }
    }
    block
}
fn choose_cookie_file(s: &mut AppState) {
    let mut dialog = rfd::FileDialog::new()
        .add_filter(
            s.ui_i18n_text_for_key("advance.filter_netscape_cookies_txt"),
            &["txt"],
        )
        .add_filter(s.ui_i18n_text_for_key("advance.filter_all_files"), &["*"])
        .set_title(s.ui_i18n_text_for_key("advance.select_netscape_cookies_txt"));
    if !s.tool_paths.browser_cookie_file.trim().is_empty() {
        let current_path = std::path::PathBuf::from(&s.tool_paths.browser_cookie_file);
        if let Some(parent) = current_path.parent().filter(|path| path.is_dir()) {
            dialog = dialog.set_directory(parent);
        }
    }
    if let Some(p) = dialog.pick_file() {
        s.set_browser_cookie_file(p.display().to_string())
    }
}
