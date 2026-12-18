use super::super::{format_picker_filters as filters, material, semantic_ui_metrics as metrics};
use super::controls::{View, col, row};
use crate::{app::state::FormatPickerKind, domain::FormatOption};
use gpui::{
    App, Bounds, Div, FontWeight, PathBuilder, Pixels, canvas, div, point, prelude::*, px, rgba,
};
use gpui_component::{ActiveTheme, Selectable};
use std::{cell::RefCell, rc::Rc};

pub(super) type Anchors = Rc<RefCell<Vec<Option<Bounds<Pixels>>>>>;
pub(super) fn chain(
    v: &View,
    kind: FormatPickerKind,
    options: &[FormatOption],
    window: &gpui::Window,
    cx: &App,
) -> Div {
    let state = v.model.read(cx);
    let stages = filters::stages(state, kind, options)
        .into_iter()
        .filter(|stage| !stage.values.is_empty())
        .collect::<Vec<_>>();
    let choice = state
        .format_picker
        .selected_row
        .and_then(|i| options.get(i));
    let scale = v.scale;
    let unit = |n: f32| px(n * scale);
    let anchors = Rc::new(RefCell::new(vec![None; stages.len()]));
    let mut chain = row()
        .relative()
        .items_start()
        .w_full()
        .flex_none()
        .gap(unit(8.));
    let dark = cx.theme().is_dark();
    for (i, stage) in stages.into_iter().enumerate() {
        let active = filters::selected_filter_value(choice, &stage);
        let selected_index = stage.values.iter().position(|value| {
            Some(value) == stage.selected.as_ref() && Some(value) == active.as_ref()
        });
        let width = super::format_table::measured_width(
            window,
            scale,
            stage.values.iter().map(String::as_str),
            18.,
            metrics::STANDARD_ICON_TEXT_BUTTON_WIDTH_MINIMUM,
            220.,
        );
        let anchor = anchors.clone();
        let mut values = col()
            .flex_none()
            .gap(unit(6.))
            .w(width)
            .max_w_full()
            .on_children_prepainted(move |bounds, _, _| {
                anchor.borrow_mut()[i] = selected_index.and_then(|j| bounds.get(j).copied());
            });
        let field = stage.field;
        for (j, value) in stage.values.into_iter().enumerate() {
            let selected = stage.selected.as_ref() == Some(&value);
            let compatible = stage.compatible_values.contains(&value);
            let button = v
                .button(format!("filter-{i}-{j}"), "", true, {
                    let value = value.clone();
                    move |s| {
                        let options = s.format_picker_options(kind);
                        let p = &mut s.format_picker;
                        p.selected_row = if selected {
                            filters::set_filter_value(&mut p.filters, field, None);
                            filters::selected_row_for_filters(&options, &p.filters)
                        } else {
                            filters::force_pick_filter_value(
                                &mut p.filters,
                                field,
                                value.clone(),
                                kind,
                                &options,
                            )
                        };
                    }
                })
                .accessibility_label(value.clone())
                .w_full()
                .h(px(v.height()))
                .flex_none()
                .px(unit(5.))
                .rounded(px(material::BUTTON_RADIUS))
                .selected(selected)
                .when(selected, |b| {
                    b.bg(cx.theme().selection)
                        .border_color(cx.theme().selection)
                })
                .when(!selected && !compatible, |b| {
                    b.bg(if dark {
                        rgba(0x000000fa)
                    } else {
                        rgba(0x00000018)
                    })
                    .text_color(if dark {
                        rgba(0x969696ff)
                    } else {
                        rgba(0x686868ff)
                    })
                    .border_color(if dark {
                        rgba(0xffffff1a)
                    } else {
                        rgba(0x00000030)
                    })
                })
                .child(div().min_w_0().truncate().text_center().child(value));
            values = values.child(button);
        }
        chain = chain.child(
            col()
                .flex_1()
                .min_w_0()
                .items_center()
                .gap(unit(8.))
                .child(
                    div()
                        .w_full()
                        .truncate()
                        .text_center()
                        .font_weight(FontWeight::SEMIBOLD)
                        .child(stage.label),
                )
                .child(values),
        );
    }
    with_links(chain, anchors, scale, dark)
}
pub(super) fn with_links(chain: Div, anchors: Anchors, scale: f32, dark: bool) -> Div {
    // The line follows the final GPUI layout, including scrolling. It has no
    // hit area and never participates in sizing or positioning the controls.
    let color = if dark {
        rgba(0x50badfff)
    } else {
        rgba(0x177298ff)
    }
    .into();
    chain.child(
        canvas(
            |_, _, _| (),
            move |_, _, window, _| {
                for pair in anchors.borrow().windows(2) {
                    if let [Some(a), Some(b)] = pair {
                        connect(*a, *b, scale, color, window);
                    }
                }
            },
        )
        .absolute()
        .inset_0(),
    )
}

fn connect(
    left: Bounds<Pixels>,
    right: Bounds<Pixels>,
    scale: f32,
    color: gpui::Hsla,
    window: &mut gpui::Window,
) {
    let start = point(left.right(), left.center().y);
    let end = point(right.left(), right.center().y);
    if start.x >= end.x {
        return;
    }
    let mut path = PathBuilder::stroke(px(2. * scale));
    path.move_to(start);
    let dy = f32::from(end.y - start.y);
    if dy.abs() >= 1. {
        let mid = (start.x + end.x) * 0.5;
        let r = px((dy.abs() * 0.25)
            .clamp(8. * scale, 14. * scale)
            .min(dy.abs() * 0.5))
        .min((end.x - start.x) * 0.5);
        let turn = r * dy.signum();
        path.line_to(point(mid - r, start.y));
        path.curve_to(point(mid, start.y + turn), point(mid, start.y));
        path.line_to(point(mid, end.y - turn));
        path.curve_to(point(mid + r, end.y), point(mid, end.y));
    }
    path.line_to(end);
    if let Ok(path) = path.build() {
        window.paint_path(path, color);
    }
}
