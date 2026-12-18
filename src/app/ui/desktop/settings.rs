use super::super::{
    options_behavior, options_cache, options_language,
    options_tab_template::{OptionsRootNode as Node, options_root_template},
    options_window, prepare_tab as prep,
};
use super::controls::*;
use crate::{
    app::state::{AppState, AppTab, OptionsDetailPage, PrepareDetailPage},
    i18n::LanguageSelection,
    infrastructure::{
        self, BackgroundLight, DependencyTool, InterfaceStyle, OutputFileActionMode,
        ThemeAccentColor, ThemeMode, UnknownFilesizeFormatPolicy,
        YoutubeVideoPlaylistMode as Playlist,
    },
};
use gpui::{AnyElement, App, Window, div, prelude::*, px};
use gpui_component::scroll::ScrollableElement;
pub(super) fn render(
    v: &View,
    tab: AppTab,
    fields: &mut Fields,
    window: &mut Window,
    cx: &mut App,
) -> AnyElement {
    let s = v.model.read(cx);
    match tab {
        AppTab::Prepare if s.prepare_detail_page.is_some() => languages(v, true, cx),
        AppTab::Options if s.options_detail_page.is_some() => languages(v, false, cx),
        AppTab::Prepare => prepare(v, cx),
        AppTab::Options => super::settings_page::page(
            "options-tab-scroll",
            fields.options.clone(),
            v.scale,
            options_root_template(),
            |node| option(v, node, fields, window, cx),
        ),
        AppTab::Advance => super::advance::render(v, fields, window, cx),
        AppTab::About => super::components::render(v, fields, window, cx),
        AppTab::Log => super::logs::render(v, window, cx),
        AppTab::Main => unreachable!(),
    }
}
fn languages(v: &View, prepare: bool, cx: &App) -> AnyElement {
    let s = v.model.read(cx);
    col()
        .size_full()
        .child(
            row()
                .child(v.action_button(
                    "language-back",
                    v.t(
                        if prepare {
                            "prepare.back"
                        } else {
                            "action.back"
                        },
                        cx,
                    ),
                    true,
                    move |s| {
                        if prepare {
                            s.close_prepare_detail_page()
                        } else {
                            s.close_options_detail_page()
                        }
                    },
                ))
                .child(v.t(
                    if prepare {
                        "prepare.language"
                    } else {
                        "options.language"
                    },
                    cx,
                )),
        )
        .child(
            col()
                .size_full()
                .children(LanguageSelection::PICKER_ORDER.into_iter().enumerate().map(
                    |(i, lang)| {
                        v.check(
                            format!("lang-{i}"),
                            options_language::language_choice_label(s, lang),
                            s.language_selection() == lang,
                            move |s, _| s.set_language_selection(lang),
                        )
                    },
                ))
                .overflow_y_scrollbar()
                .id("language-choice"),
        )
        .into_any_element()
}
fn prepare(v: &View, cx: &App) -> AnyElement {
    let s = v.model.read(cx);
    let running = s.component_update_running();
    let mut body = scroll("prepare-tab-template")
        .child(
            row()
                .child(v.t("prepare.language", cx))
                .child(v.action_button(
                    "prepare-language",
                    prep::language_choice_label(s, s.language_selection()),
                    true,
                    |s| s.open_prepare_detail_page(PrepareDetailPage::Language),
                )),
        )
        .child(v.t("prepare.install_the_required_tools_now_or_skip_and_h", cx));
    for tool in [
        DependencyTool::YtDlp,
        DependencyTool::Deno,
        DependencyTool::Ffmpeg,
    ] {
        if let Some(item) = prep::tool_requirement(s, tool) {
            body = body.child(
                row()
                    .child(prep::status_symbol(item.status))
                    .child(tool.label())
                    .child(prep::tool_status_text(s, item, tool)),
            )
        }
    }
    if prep::has_environment_issues(s) {
        body = body.child(v.t("prepare.needs_attention", cx));
        for item in s.prepare_requirements().iter().filter(|r| {
            !r.status.is_ok()
                && ![
                    DependencyTool::YtDlp,
                    DependencyTool::Deno,
                    DependencyTool::Ffmpeg,
                ]
                .into_iter()
                .any(|tool| r.has_install_action(tool))
        }) {
            for text in [
                &item.title,
                &item.recommendation,
                &item.description,
                &item.detail,
            ] {
                if !text.is_empty() {
                    body = body.child(s.localize_message(text))
                }
            }
        }
    }
    if let Some(status) = s.prepare_footer_status_text() {
        body = body.child(status.to_string())
    }
    col()
        .size_full()
        .child(body.flex_1())
        .child(
            row()
                .justify_end()
                .child(v.action_button(
                    "skip",
                    v.t("prepare.skip", cx),
                    !running,
                    AppState::snooze_prepare_tab,
                ))
                .child(v.update_button(
                    "install",
                    v.t("prepare.install_all", cx),
                    !running
                        && s.prepare_installable_tool_count() > 0
                        && s.prepare_dependency_install_block_reason().is_none(),
                    AppState::install_all_prepare_tools,
                )),
        )
        .into_any_element()
}
fn option(
    v: &View,
    node: Node,
    fields: &mut Fields,
    window: &mut Window,
    cx: &mut App,
) -> AnyElement {
    let s = v.model.read(cx);
    let c = &s.config;
    let section = |key| form_section(v, key, cx);
    let toggle = |label, key, checked, set: fn(&mut AppState, bool)| {
        super::settings_page::toggle(v, label, v.t(key, cx), checked, set, cx)
    };
    let block = match node {
        Node::Language => v.setting("options.language", cx).child(v.action_button(
            "options-language",
            options_language::language_choice_label(s, s.language_selection()),
            true,
            |s| s.open_options_detail_page(OptionsDetailPage::Language),
        )),
        Node::BrowserIntegration => {
            let mut block = section("advance.browser_integration");
            // Query once per visit. SharedYAML changes and activation invalidate
            // this snapshot, not cursor movement or a window-position refresh.
            match fields.browser_status.get_or_insert_with(
                infrastructure::browser_native_messaging::browser_integration_status,
            ) {
                Ok(status) => {
                    let registered = [
                        status.chrome_registered.then_some("Chrome"),
                        status.brave_registered.then_some("Brave"),
                        status.edge_registered.then_some("Edge"),
                    ]
                    .into_iter()
                    .flatten()
                    .collect::<Vec<_>>()
                    .join(" / ");
                    let detail = if status.enabled {
                        s.ui_i18n_text_with_replacements(
                            "advance.browser_connection_enabled",
                            &[("browsers", registered.as_str())],
                        )
                    } else {
                        s.ui_i18n_text_for_key("advance.browser_connection_disabled")
                    };

                    block = block.child(super::settings_page::toggle(
                        v,
                        "advance.browser_connection",
                        detail,
                        status.enabled,
                        AppState::set_browser_integration_enabled,
                        cx,
                    ));
                    if status.owned_by_host {
                        block = block.child(v.setting("advance.browser_owner_host", cx).child(
                            v.action_button(
                                "select-gui",
                                v.t("advance.browser_use_gui", cx),
                                true,
                                AppState::select_gui_browser_integration,
                            ),
                        ));
                    }
                }
                Err(e) => block = block.child(e.to_string()),
            }
            block
        }
        Node::Behavior => section("options.behavior")
            .child(toggle(
                "options.add_action",
                "options.download_directly",
                c.direct_download_on_add,
                AppState::set_direct_download_on_add,
            ))
            .child(toggle(
                "options.clipboard_change",
                "options.run_immediately",
                c.clipboard_auto_add,
                AppState::set_clipboard_auto_add,
            ))
            .child(toggle(
                "options.dependency_updates",
                "options.auto_update_yt_dlp",
                c.auto_update_dependencies,
                AppState::set_auto_update_dependencies,
            )),
        Node::FormatList => section("options.format_list").child(choices(
            v,
            "options.unknown_filesize_formats",
            c.unknown_filesize_format_policy,
            UnknownFilesizeFormatPolicy::variants().map(|p| (p, v.t(p.label_key(), cx))),
            AppState::set_unknown_filesize_format_policy,
            cx,
        )),
        Node::Tabs => section("options.tabs").child(toggle(
            "options.log_tab",
            "options.show_log_tab",
            c.show_log_tab,
            AppState::set_show_log_tab,
        )),
        Node::Playlist => {
            let count = c.batch_limit_count.to_string();
            let block = section("options.playlist_2")
                .child(choices(
                    v,
                    "options.with_playlist",
                    c.youtube_video_playlist_mode,
                    [
                        (Playlist::Ask, v.t("options.ask", cx)),
                        (Playlist::Video, v.t("options.single_video", cx)),
                        (Playlist::Ignore, v.t("options.full_playlist", cx)),
                    ],
                    AppState::set_youtube_video_playlist_mode,
                    cx,
                ))
                .child(toggle(
                    "options.high_risk_prompt",
                    "options.on",
                    c.youtube_high_risk_playlist_prompt,
                    AppState::set_youtube_high_risk_playlist_prompt,
                ));
            let line = toggle(
                "options.playlist_count",
                "options.limit",
                c.batch_limit_enabled,
                AppState::set_batch_limit_enabled,
            );
            block.child(
                line.child(v.t("options.max", cx))
                    .child(
                        div()
                            .w(px(65. * v.scale))
                            .h(px(v.height()))
                            .child(fields.input(
                                v,
                                "limit",
                                &count,
                                "",
                                Some(|s, x| {
                                    if let Ok(n) = x.parse::<usize>() {
                                        s.set_batch_limit_count(n.clamp(1, 9999))
                                    }
                                }),
                                window,
                                cx,
                            )),
                    )
                    .child(v.t("options.items", cx)),
            )
        }
        Node::FileAction => section("options.file_actions").child(choices(
            v,
            "options.action_button",
            c.output_file_action_mode,
            OutputFileActionMode::variants().map(|m| {
                (
                    m,
                    v.t(options_behavior::output_file_action_mode_label_key(m), cx),
                )
            }),
            AppState::set_output_file_action_mode,
            cx,
        )),
        Node::Cache => section("options.cache")
            .child(choices(
                v,
                "options.cache_location",
                s.configured_cache_location_mode(),
                s.available_cache_location_modes().into_iter().map(|m| {
                    let mut label = options_cache::cache_location_mode_label(s, m).to_owned();
                    if m == s.configured_cache_location_mode()
                        && s.cache_location_restart_required()
                    {
                        label.push_str(" — ");
                        label.push_str(&v.t("options.cache_location.restart_required", cx))
                    }
                    (m, label)
                }),
                AppState::set_cache_location_mode,
                cx,
            ))
            .when(
                s.configured_cache_location_mode() == infrastructure::CacheLocationMode::V2Cache,
                |block| {
                    block.child(
                        v.setting("options.cache_location.custom", cx).child(
                            v.action_button(
                                "cache-dir",
                                v.t("options.choose", cx),
                                true,
                                AppState::choose_custom_cache_directory,
                            )
                            .tooltip(s.config.configured_cache_directory().display().to_string()),
                        ),
                    )
                },
            )
            .child(
                v.setting("options.cache_usage", cx).child(
                    div()
                        .flex_1()
                        .min_w_0()
                        .whitespace_normal()
                        .child(s.cache_management_usage_display()),
                ),
            )
            .child(
                v.setting("options.cache_cleanup", cx).child(
                    row().flex_1().justify_start().flex_wrap().children(
                        [
                            (
                                "options.cache_refresh",
                                AppState::refresh_cache_management_summary as fn(&mut AppState),
                            ),
                            (
                                "options.cache_clear_expired",
                                AppState::clear_expired_music_cache,
                            ),
                            (
                                "options.cache_clear_audio",
                                AppState::clear_music_stream_cache,
                            ),
                            ("options.cache_clear_all", AppState::clear_app_cache),
                        ]
                        .map(|(key, action)| {
                            v.action_button(key, v.t(key, cx), true, action)
                                .flex_none()
                                .when(key == "options.cache_clear_all", |b| {
                                    b.tooltip(v.t("options.cache_clear_all_help", cx))
                                })
                        }),
                    ),
                ),
            ),
        Node::Window => {
            let pending = s.pending_ui_scale_percent().to_string();
            let mut block = section("options.appearance_window")
                .child(toggle(
                    "options.notifications",
                    "options.enable",
                    c.windows_toast_enabled,
                    AppState::set_windows_toast_enabled,
                ))
                .child(choices(
                    v,
                    "options.theme",
                    c.theme_mode,
                    ThemeMode::variants()
                        .map(|m| (m, v.t(options_window::theme_mode_label_key(m), cx))),
                    AppState::set_theme_mode,
                    cx,
                ))
                .child(choices(
                    v,
                    "options.interface_style",
                    c.interface_style,
                    [
                        (InterfaceStyle::Flat, v.t("options.style_flat", cx)),
                        (InterfaceStyle::Glass, v.t("options.style_glass", cx)),
                    ],
                    AppState::set_interface_style,
                    cx,
                ))
                .child(choices(
                    v,
                    "options.theme_color",
                    c.theme_accent_color,
                    ThemeAccentColor::variants()
                        .map(|m| (m, v.t(options_window::theme_accent_color_label_key(m), cx))),
                    AppState::set_theme_accent_color,
                    cx,
                ))
                .child(choices(
                    v,
                    "options.background",
                    c.ambient_light,
                    [
                        (BackgroundLight::Solid, v.t("options.theme_color.off", cx)),
                        (BackgroundLight::Ambient, v.t("options.ambient_light", cx)),
                        (BackgroundLight::Aura, v.t("options.aura_light", cx)),
                    ],
                    AppState::set_ambient_light,
                    cx,
                ));
            let apply = v.action_button(
                "apply",
                v.t("options.apply", cx),
                s.ui_scale_has_pending_change(),
                AppState::apply_pending_ui_scale_percent,
            );
            let top = toggle(
                "options.always_on_top",
                "options.enable",
                c.keep_window_on_top,
                AppState::set_keep_window_on_top,
            );
            let position = toggle(
                "options.window_position",
                "options.remember",
                c.remember_window_position,
                AppState::set_remember_window_position,
            );
            let size = toggle(
                "options.window_size",
                "options.remember",
                c.remember_window_size,
                AppState::set_remember_window_size,
            );
            let input = fields.input(
                v,
                "scale",
                &pending,
                "",
                Some(|s, x| {
                    if let Ok(n) = x.parse() {
                        s.set_pending_ui_scale_percent(n)
                    }
                }),
                window,
                cx,
            );
            block = block.child(
                v.setting("options.ui_scale", cx)
                    .child(div().w(px(65. * v.scale)).h(px(v.height())).child(input))
                    .child("%")
                    .child(apply),
            );
            block.child(top).child(position).child(size)
        }
    };
    block.into_any_element()
}
