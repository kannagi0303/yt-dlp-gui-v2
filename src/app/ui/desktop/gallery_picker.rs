use super::super::{gallery_range_filter as gallery, gallery_range_text, material};
use super::{
    controls::*,
    pickers::{action, divider, tab_button},
};
use crate::app::state::GalleryRangeSection as Range;
use gpui::{AnyElement, App, Window, div, prelude::*, px};
use gpui_component::{ActiveTheme, Selectable};
pub(super) fn gallery(
    v: &View,
    fields: &mut Fields,
    window: &mut Window,
    cx: &mut App,
) -> AnyElement {
    let s = v.model.read(cx);
    let picker = &s.gallery_range_picker;
    let section = picker.section;
    let selected = picker
        .selected
        .as_ref()
        .map(|r| gallery_range_text::summary(r, &s.languages.current()));
    let enabled =
        selected.is_some() && (section != Some(Range::Posts) || s.gallery_post_range_available());
    let mut help = vec![
        v.t("gallery.range.title", cx),
        v.t("gallery.range.help_steps", cx),
    ];
    if !s.gallery_post_range_available() {
        help.push(v.t("gallery.range.help_multiple", cx))
    }
    help.extend([
        v.t("gallery.range.help_order", cx),
        v.t("gallery.range.help_time", cx),
    ]);
    let dark = cx.theme().is_dark();
    let glass = crate::app::ui::material::glass_enabled(cx);
    let header = row()
        .flex_wrap()
        .flex_none()
        .gap(px(8. * v.scale))
        .child(action(
            v.button("gallery-back", v.t("action.back", cx), true, |s| {
                s.gallery_range_picker = Default::default()
            }),
            true,
            glass,
        ))
        .child(tab_button(
            v.button(
                "gallery-filter",
                v.t("picker.mode.filter", cx),
                true,
                |_| {},
            )
            .tooltip(v.t("gallery.range.title", cx)),
            true,
            cx,
        ))
        .child(
            div()
                .flex_1()
                .truncate()
                .text_right()
                .text_color(cx.theme().muted_foreground)
                .children(selected),
        )
        .child(action(
            v.button("gallery-help", v.t("gallery.range.help", cx), true, |_| {})
                .tooltip(help.join("\n")),
            true,
            glass,
        ))
        .child(action(
            v.button("gallery-ok", v.t("action.confirm", cx), enabled, |s| {
                if let Some(range) = s.gallery_range_picker.selected.clone() {
                    s.apply_gallery_range(range)
                }
            }),
            enabled,
            glass,
        ));
    let anchors: super::format_filters::Anchors =
        std::rc::Rc::new(std::cell::RefCell::new(vec![None; 3]));
    let stage = |label: String, index: usize, selected: Option<usize>| {
        let points = anchors.clone();
        col()
            .flex_1()
            .gap(px(6. * v.scale))
            .items_center()
            .on_children_prepainted(move |bounds, _, _| {
                // The first child is the heading.
                points.borrow_mut()[index] = selected.and_then(|i| bounds.get(i + 1).copied());
            })
            .child(
                div()
                    .text_center()
                    .font_weight(gpui::FontWeight::SEMIBOLD)
                    .child(label),
            )
    };
    let categories = [
        (Some(Range::Time), "gallery.range.time"),
        (Some(Range::Posts), "gallery.range.posts"),
        (None, "item.all"),
    ];
    let mut method = stage(
        v.t("gallery.range.method", cx),
        0,
        categories
            .iter()
            .position(|(category, _)| *category == section),
    );
    for (category, key) in categories {
        let choice = gallery::Choice::Category(category);
        method = method.child(
            v.button(
                key,
                v.t(key, cx),
                category != Some(Range::Posts) || s.gallery_post_range_available(),
                move |s| gallery::select_choice(s, choice, section),
            )
            .w_full()
            .selected(gallery::is_selected(s, choice, section))
            .when(gallery::is_selected(s, choice, section), |b| {
                b.bg(cx.theme().selection)
            }),
        )
    }
    let choices = gallery::presets(s);
    let mut presets = stage(
        v.t("advance.download_range", cx),
        1,
        choices
            .iter()
            .position(|(choice, _)| gallery::is_selected(s, *choice, section)),
    );
    for (i, (choice, label)) in choices.into_iter().enumerate() {
        presets = presets.child(
            v.button(format!("range-{i}"), label, true, move |s| {
                gallery::select_choice(s, choice, section)
            })
            .w_full()
            .selected(gallery::is_selected(s, choice, section))
            .when(gallery::is_selected(s, choice, section), |b| {
                b.bg(cx.theme().selection)
            }),
        )
    }
    let mut body = row()
        .relative()
        .gap(px(16. * v.scale))
        .items_start()
        .flex_none()
        .w_full()
        .child(method)
        .child(presets);
    if picker.custom_selected {
        let value = picker.custom.clone();
        let error = picker.error.map(|id| v.t(id, cx));
        body = body.child(
            stage(
                v.t(
                    if section == Some(Range::Time) {
                        "gallery.range.date"
                    } else {
                        "gallery.range.count"
                    },
                    cx,
                ),
                2,
                Some(0),
            )
            .child(
                div()
                    .w_full()
                    .h(px(v.height()))
                    .child(material::field_surface(
                        fields.input(
                            v,
                            if section == Some(Range::Time) {
                                "range-date"
                            } else {
                                "range-count"
                            },
                            &value,
                            &if section == Some(Range::Time) {
                                "YYYY-MM-DD".to_owned()
                            } else {
                                v.t("gallery.range.positive", cx)
                            },
                            Some(|s, x| {
                                s.gallery_range_picker.custom = x;
                                gallery::validate_custom(s)
                            }),
                            window,
                            cx,
                        ),
                        glass,
                    )),
            )
            .children(error),
        )
    }
    col()
        .size_full()
        .child(header)
        .child(divider(cx))
        .child(div().flex_1().min_h_0().child(tracked_scroll(
            "gallery-range",
            fields.gallery.clone(),
            super::format_filters::with_links(body, anchors, v.scale, dark),
        )))
        .into_any_element()
}
