use super::super::{common::UiText, format_picker_filters as filters, material};
use super::controls::{View, col, row};
use crate::{
    app::{state::FormatPickerKind as Kind, widgets::icon::AppIcon},
    domain::{FormatOption, MediaKind},
};
use gpui::{
    App, Div, Pixels, ScrollHandle, Stateful, UniformListScrollHandle, Window, div, prelude::*, px,
    rgba, svg, uniform_list,
};
use gpui_component::{ActiveTheme, InteractiveElementExt as _, scroll::ScrollableElement};
use std::rc::Rc;

#[derive(Default)]
pub(super) struct TableScroll {
    horizontal: ScrollHandle,
    rows: UniformListScrollHandle,
}

struct Column {
    title: String,
    width: Pixels,
    value: fn(&FormatOption) -> &str,
}

pub(super) fn measured_width<'a>(
    window: &Window,
    scale: f32,
    labels: impl Iterator<Item = &'a str>,
    padding: f32,
    min: f32,
    max: f32,
) -> Pixels {
    let style = window.text_style();
    let font = px(material::FIELD_FONT * scale);
    let widest = labels
        .map(|text| {
            window
                .text_system()
                .shape_line(
                    text.to_owned().into(),
                    font,
                    &[style.to_run(text.len())],
                    None,
                )
                .width
        })
        .fold(px(0.), Pixels::max);
    (widest + px(padding * scale)).clamp(px(min * scale), px(max * scale))
}

pub(super) fn table(
    v: &View,
    kind: Kind,
    options: Vec<FormatOption>,
    scroll: &TableScroll,
    window: &Window,
    cx: &App,
) -> Stateful<Div> {
    let scale = v.scale;
    let video = kind == Kind::Video;
    let column = |key, min, max, value: fn(&FormatOption) -> &str| {
        let title = v.t(key, cx);
        let width = measured_width(
            window,
            scale,
            std::iter::once(title.as_str()).chain(options.iter().map(value)),
            14.,
            min,
            max,
        );
        Column {
            title,
            width,
            value,
        }
    };
    let mut columns = if video {
        vec![
            column(UiText::HEADER_RESOLUTION, 72., 128., |o| &o.resolution),
            column(UiText::HEADER_RANGE, 44., 88., |o| &o.dynamic_range),
            column(UiText::HEADER_FPS, 36., 72., |o| &o.fps),
        ]
    } else {
        vec![
            column(UiText::HEADER_LANGUAGE, 56., 112., |o| {
                if o.language.is_empty() {
                    "—"
                } else {
                    &o.language
                }
            }),
            column(UiText::HEADER_SAMPLE_RATE, 76., 124., |o| &o.sample_rate),
        ]
    };
    columns.push(column(
        UiText::HEADER_CODEC,
        if video { 84. } else { 96. },
        220.,
        |o| &o.codec,
    ));
    columns.push(column(UiText::HEADER_FILESIZE, 70., 112., |o| &o.filesize));
    let line = move || {
        row()
            .flex_none()
            .gap(px(8. * scale))
            .h(px(24. * scale))
            .text_size(px(material::FIELD_FONT * scale))
    };
    let marker = move || div().flex().flex_none().justify_end().w(px(18. * scale));
    let header = line()
        .child(marker())
        .children(columns.iter().map(|c| {
            div()
                .flex_none()
                .w(c.width)
                .truncate()
                .text_center()
                .child(c.title.clone())
        }))
        .border_b_1()
        .border_color(cx.theme().border);
    let options = Rc::new(options);
    let model = v.model.clone();
    let list = uniform_list("format-table-rows", options.len(), move |range, _, cx| {
        let selected = model.read(cx).format_picker.selected_row;
        range
            .map(|i| {
                let option = &options[i];
                let owner = model.clone();
                let choices = options.clone();
                line()
                    .w_full()
                    .id(("format", i))
                    .cursor_pointer()
                    .when(i % 2 == 1, |r| {
                        r.bg(if cx.theme().is_dark() {
                            rgba(0xffffff09)
                        } else {
                            rgba(0x00000009)
                        })
                    })
                    .when(selected == Some(i), |r| r.bg(cx.theme().selection))
                    .when(selected != Some(i), |r| {
                        r.hover(|style| style.bg(cx.theme().button_hover))
                    })
                    .child(marker().when(option.kind == MediaKind::Muxed, |d| {
                        d.child(
                            svg()
                                .path(AppIcon::LinkVariant.path())
                                .size(px(14. * scale))
                                .text_color(cx.theme().foreground.opacity(0.72)),
                        )
                    }))
                    .children(columns.iter().enumerate().map(|(j, c)| {
                        div()
                            .flex_none()
                            .w(c.width)
                            .truncate()
                            .when(video && j + 1 == columns.len(), |d| d.text_right())
                            .when(video && j + 1 < columns.len(), |d| d.text_center())
                            .child((c.value)(option).to_owned())
                    }))
                    .on_click(move |event, _, cx| {
                        owner.update(cx, |s, cx| {
                            let option = &choices[i];
                            s.format_picker.selected_row = Some(i);
                            filters::apply_filters_from_option(
                                &mut s.format_picker.filters,
                                kind,
                                option,
                            );
                            if event.click_count() == 2 {
                                s.confirm_format_picker_selection(&option.id)
                            }
                            cx.notify()
                        })
                    })
            })
            .collect()
    })
    .track_scroll(&scroll.rows)
    .size_full();
    // The header sets intrinsic width for both axes. Only the rows scroll vertically.
    let vertical = scroll.rows.0.borrow().base_handle.clone();
    let viewport = row()
        .size_full()
        .id("format-table-viewport")
        .overflow_x_scroll()
        .lock_scroll_axis()
        .track_scroll(&scroll.horizontal)
        .child(
            col()
                .gap_0()
                .flex_none()
                .h_full()
                .min_w_full()
                .child(header)
                .child(
                    div()
                        .relative()
                        .flex_1()
                        .min_h_0()
                        .child(list)
                        .vertical_scrollbar(&vertical),
                ),
        );
    div()
        .relative()
        .size_full()
        .min_h_0()
        .overflow_hidden()
        .child(viewport)
        .horizontal_scrollbar(&scroll.horizontal)
        .id("format-table")
}
