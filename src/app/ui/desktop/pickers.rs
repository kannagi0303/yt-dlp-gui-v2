use super::super::{
    common::UiText, format_picker_filters as filters, format_picker_selection as selection,
    format_picker_subtitle as subtitles, material,
};
use super::controls::*;
use crate::{
    app::state::{
        AppState, FormatPickerKind as Kind, FormatPickerViewMode as Mode,
        SectionPickerTab as Section, SubtitlePickerTab as Sub,
    },
    domain::SubtitleSource,
};
use gpui::{AnyElement, App, Window, div, prelude::*, px};
use gpui_component::{ActiveTheme, Selectable, button::Button, button::ButtonVariants};

pub(super) fn tab_button(button: Button, selected: bool, cx: &App) -> Button {
    button
        .selected(selected)
        .when(selected, |b| b.bg(cx.theme().selection))
        .when(!selected, |b| b.ghost())
}
pub(super) fn action(button: Button, enabled: bool, glass: bool) -> gpui::Div {
    material::control(button, glass, enabled.then_some(material::Glass::Control))
}
fn picker_row(i: usize, selected: bool, v: &View, cx: &App) -> gpui::Stateful<gpui::Div> {
    row()
        .id(("picker-row", i))
        .flex_none()
        .min_h(px(v.height()))
        .px(px(5. * v.scale))
        .cursor_pointer()
        .when(i % 2 == 1, |r| {
            r.bg(if cx.theme().is_dark() {
                gpui::rgba(0xffffff09)
            } else {
                gpui::rgba(0x00000009)
            })
        })
        .when(selected, |r| r.bg(cx.theme().selection))
        .when(!selected, |r| {
            r.hover(|style| style.bg(cx.theme().button_hover))
        })
}
pub(super) fn divider(cx: &App) -> gpui::Div {
    div().w_full().flex_none().h(px(1.)).bg(cx.theme().border)
}
pub(super) fn formats(
    v: &View,
    fields: &mut Fields,
    window: &mut Window,
    cx: &mut App,
) -> AnyElement {
    let subtitle_message = if v.model.read(cx).format_picker.kind == Some(Kind::Subtitle) {
        v.model.update(cx, |s, _| subtitles::sync(s))
    } else {
        None
    };
    let current = &v.model.read(cx).format_picker;
    let timeline =
        if current.kind == Some(Kind::Section) && current.section_tab == Section::TimeRange {
            super::timeline::render(v, fields, window, cx)
        } else {
            None
        };
    let s = v.model.read(cx);
    let kind = s.format_picker.kind.expect("open format picker");
    let choice = selection::pending_selection_id(s);
    let glass = material::glass_enabled(cx);
    let header_button = |button, enabled| action(button, enabled, glass);
    let mut header = row()
        .flex_none()
        .flex_wrap()
        .gap(px(8. * v.scale))
        .child(header_button(
            v.button(
                "back",
                v.t(UiText::BACK_TO_MAIN, cx),
                true,
                AppState::cancel_format_picker,
            ),
            true,
        ));
    let mut body = col().size_full().id("picker-body");
    match kind {
        Kind::Video | Kind::Audio => {
            for (mode, key) in [
                (Mode::Filter, UiText::PICKER_MODE_FILTER),
                (Mode::Table, UiText::PICKER_MODE_TABLE),
            ] {
                header = header.child(tab_button(
                    v.button(key, v.t(key, cx), true, move |s| {
                        if s.format_picker.view_mode != mode {
                            s.format_picker.view_mode = mode;
                            s.remember_format_picker_view_mode(mode);
                            filters::sync_picker_mode(s);
                        }
                    }),
                    s.format_picker.view_mode == mode,
                    cx,
                ))
            }
            let options = s.format_picker_options(kind);
            if s.format_picker.view_mode == Mode::Filter {
                body = tracked_scroll(
                    "picker-filters",
                    if kind == Kind::Video {
                        fields.format_filters.clone()
                    } else {
                        fields.audio_filters.clone()
                    },
                    super::format_filters::chain(v, kind, &options, window, cx),
                );
            } else {
                let scroll = if kind == Kind::Video {
                    &fields.video_table
                } else {
                    &fields.audio_table
                };
                body = super::format_table::table(v, kind, options, scroll, window, cx);
            }
        }
        Kind::Subtitle => {
            for tab in [Sub::None, Sub::Original, Sub::Automatic] {
                let key = tab.label_key();
                header = header.child(tab_button(
                    v.button(key, v.t(key, cx), true, move |s| {
                        s.format_picker.subtitle_tab = tab;
                    }),
                    tab == s.format_picker.subtitle_tab,
                    cx,
                ))
            }
            if let Some(key) = subtitle_message {
                body = body.child(v.t(key, cx))
            } else {
                if s.format_picker.subtitle_tab == Sub::Automatic {
                    body = body.child(v.t("picker.source_language", cx));
                    let mut sources = row().flex_wrap().flex_none();
                    for (i, source) in s
                        .subtitle_source_options()
                        .into_iter()
                        .filter(|track| track.source == SubtitleSource::Automatic)
                        .enumerate()
                    {
                        let key = source.source_key();
                        let selected = s.format_picker.subtitle_source_key == key;
                        sources = sources.child(tab_button(
                            v.button(
                                format!("source-{i}"),
                                format!(
                                    "{} ({})",
                                    source.source_language_label, source.source_language_code
                                ),
                                true,
                                move |s| {
                                    s.format_picker.subtitle_source_key = key.clone();
                                    s.format_picker.selected_row = None
                                },
                            ),
                            selected,
                            cx,
                        ))
                    }
                    use gpui_component::scroll::ScrollableElement;
                    body = body
                        .child(
                            col()
                                .max_h(gpui::relative(0.3))
                                .child(sources)
                                .overflow_y_scrollbar()
                                .id("subtitle-sources"),
                        )
                        .child(v.t("picker.translation_target", cx))
                        .child(v.t("picker.tip_youtube_auto_translated_subtitles_are_mo", cx));
                    if s.subtitle_translation_options().is_empty() {
                        body = body
                            .child(v.t("picker.no_subtitles_are_available_for_this_source", cx));
                    }
                }
                if s.format_picker.subtitle_tab == Sub::Original {
                    body = body.child(v.t("picker.available_subtitles", cx))
                }
                let options = subtitles::subtitle_pending_options(s);
                let ext_title = v.t(UiText::HEADER_EXT, cx);
                let ext_width = super::format_table::measured_width(
                    window,
                    v.scale,
                    options
                        .iter()
                        .map(|o| o.ext.as_str())
                        .chain(std::iter::once(ext_title.as_str())),
                    8.,
                    48.,
                    120.,
                );
                let ext_cell = |text: String| {
                    div()
                        .w(ext_width)
                        .flex_none()
                        .text_center()
                        .truncate()
                        .child(text)
                };
                let key = if s.format_picker.subtitle_tab == Sub::Original {
                    UiText::HEADER_LANGUAGE
                } else {
                    "picker.target"
                };
                body = body.child(
                    row()
                        .px(px(5. * v.scale))
                        .flex_none()
                        .font_weight(gpui::FontWeight::SEMIBOLD)
                        .child(div().flex_1().text_left().child(v.t(key, cx)))
                        .child(ext_cell(ext_title)),
                );
                let mut tracks = col().gap_0().flex_none();
                for (i, option) in options.into_iter().enumerate() {
                    let model = v.model.clone();
                    let label = if s.format_picker.subtitle_tab == Sub::Original {
                        format!(
                            "{} ({})",
                            option.source_language_label, option.source_language_code
                        )
                    } else {
                        s.localized_subtitle_target_label(&option)
                    };
                    tracks = tracks.child(
                        picker_row(i, s.format_picker.selected_row == Some(i), v, cx)
                            .child(div().flex_1().truncate().child(label))
                            .child(ext_cell(option.ext))
                            .on_click(move |e, _, cx| {
                                model.update(cx, |s, cx| {
                                    s.format_picker.selected_row = Some(i);
                                    if e.click_count() == 2 {
                                        s.confirm_format_picker_selection(&option.id)
                                    }
                                    cx.notify()
                                })
                            }),
                    );
                }
                let handle = if s.format_picker.subtitle_tab == Sub::Original {
                    &fields.subtitle_original
                } else {
                    &fields.subtitle_translation
                };
                body = body.child(div().flex_1().min_h_0().child(tracked_scroll(
                    "subtitle-tracks",
                    handle.clone(),
                    tracks,
                )));
            }
        }
        Kind::Section => {
            for tab in [Section::Chapters, Section::TimeRange] {
                let key = tab.label_key();
                header = header.child(tab_button(
                    v.button(key, v.t(key, cx), true, move |s| {
                        s.format_picker.section_tab = tab
                    }),
                    s.format_picker.section_tab == tab,
                    cx,
                ))
            }
            let draft = &s.format_picker.download_range_draft;
            if s.format_picker.section_tab == Section::Chapters {
                let chapters = s.current_download_range_chapters();
                let empty = chapters.is_empty();
                if empty {
                    body = body.child(v.t("picker.no_chapters_available", cx))
                }
                let mut list = col().gap_0().flex_none();
                for (i, ch) in chapters.into_iter().enumerate() {
                    let selected = draft.selection.chapter_is_selected(i);
                    let model = v.model.clone();
                    list = list.child(
                        picker_row(i, selected, v, cx)
                            .child(v.check(format!("chapter-{i}"), "", selected, move |s, b| {
                                s.set_pending_download_range_chapter_selected(i, b)
                            }))
                            .child(
                                div()
                                    .flex_1()
                                    .truncate()
                                    .child(s.localized_chapter_label(&ch)),
                            )
                            .on_click(move |_, _, cx| {
                                model.update(cx, |s, cx| {
                                    s.set_pending_download_range_chapter_selected(i, !selected);
                                    cx.notify();
                                })
                            }),
                    );
                }
                if !empty {
                    body = tracked_scroll("chapters", fields.chapters.clone(), list);
                }
            } else if let Some(timeline) = timeline {
                body = tracked_scroll("time-range", fields.ranges.clone(), timeline)
            } else {
                body = body.child(v.t("picker.section_time_unavailable", cx))
            }
            header = header.child(header_button(
                v.button(
                    "clear",
                    v.t("action.clear", cx),
                    !s.pending_download_range_is_empty(),
                    AppState::clear_pending_download_range_selection,
                ),
                !s.pending_download_range_is_empty(),
            ))
        }
    }
    header = header
        .child(
            div()
                .flex_1()
                .truncate()
                .text_right()
                .text_color(cx.theme().muted_foreground)
                .children(selection::pending_selection_summary(s)),
        )
        .child(header_button(
            v.button("ok", v.t(UiText::CONFIRM, cx), choice.is_some(), move |s| {
                if let Some(id) = selection::pending_selection_id(s) {
                    s.confirm_format_picker_selection(&id)
                }
            }),
            choice.is_some(),
        ));
    col()
        .size_full()
        .child(header)
        .child(divider(cx))
        .child(body.min_h_0().flex_1())
        .into_any_element()
}
