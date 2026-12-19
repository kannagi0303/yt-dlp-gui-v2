//! Full-width settings content. Keep the existing template order and scroll positions.
use super::super::{gpui_template, xaml_ui_nodes::TemplateNode};
use super::controls::{View, col, row, tracked_scroll};
use crate::app::state::AppState;
use gpui::{AnyElement, App, Div, ScrollHandle, prelude::*, px, relative};
use gpui_component::{
    ActiveTheme, Selectable,
    button::{Button, ButtonVariants},
    label::Label,
};
use gpui_vitra::controls::Toggle;

pub(super) fn page<T>(
    id: &'static str,
    handle: ScrollHandle,
    scale: f32,
    template: TemplateNode<T>,
    mut render: impl FnMut(T) -> AnyElement,
) -> AnyElement {
    // Sections can reuse a label key (e.g. chapters) for different settings.
    let mut section = 0usize;
    let content = gpui_template::scaled(template, scale, &mut |node| {
        section += 1;
        gpui::div()
            .id(("settings-section", section))
            .child(render(node))
            .into_any_element()
    })
    .flex_none()
    .w_full()
    .px(px(12. * scale))
    .py(px(6. * scale));
    tracked_scroll(id, handle, content).into_any_element()
}

pub(super) fn heading(v: &View, title: String, cx: &App) -> Div {
    col()
        .flex_none()
        .gap(px(5. * v.scale))
        .py(px(5. * v.scale))
        .child(
            Label::new(title)
                .id("heading")
                .text_size(px(15. * v.scale))
                .font_weight(gpui::FontWeight::SEMIBOLD)
                .border_b_1()
                .border_color(cx.theme().border)
                .pb(px(5. * v.scale)),
        )
}

pub(super) fn item(v: &View, key: &'static str, title: String) -> Div {
    row()
        .w_full()
        .flex_none()
        .min_h(px(v.height()))
        .gap(px(8. * v.scale))
        .child(
            gpui::div()
                .flex_none()
                .w(relative(0.24))
                .text_right()
                .child(
                    Label::new(title)
                        .id((gpui::ElementId::from("setting-label"), key))
                        .text_size(px(13. * v.scale)),
                ),
        )
}
pub(super) fn switch(
    v: &View,
    key: &'static str,
    label: String,
    checked: bool,
    set: fn(&mut AppState, bool),
) -> Toggle {
    let model = v.model.clone();
    Toggle::new(key)
        .label(label)
        .checked(checked)
        .on_change(move |value, _, cx| {
            model.update(cx, |s, cx| {
                set(s, value);
                cx.notify();
            })
        })
}
pub(super) fn toggle(
    v: &View,
    key: &'static str,
    label: String,
    checked: bool,
    set: fn(&mut AppState, bool),
    cx: &App,
) -> Div {
    v.setting(key, cx)
        .child(switch(v, key, label, checked, set))
}
pub(super) fn segments<T: Copy + PartialEq + 'static>(
    v: &View,
    key: &'static str,
    current: T,
    options: impl IntoIterator<Item = (T, String)>,
    set: fn(&mut AppState, T),
    cx: &App,
) -> Div {
    let controls = row().flex_1().flex_wrap().gap(px(4. * v.scale)).children(
        options.into_iter().enumerate().map(|(i, (value, label))| {
            let selected = current == value;
            let model = v.model.clone();
            Button::new((key, i))
                .compact()
                .ghost()
                .selected(selected)
                .when(selected, |b| b.bg(cx.theme().selection))
                .h(px(v.height()))
                .px(px(7. * v.scale))
                .py_0()
                .label(label)
                .on_click(move |_, _, cx| {
                    if !selected {
                        model.update(cx, |s, cx| {
                            set(s, value);
                            cx.notify();
                        })
                    }
                })
        }),
    );
    v.setting(key, cx).child(controls)
}
