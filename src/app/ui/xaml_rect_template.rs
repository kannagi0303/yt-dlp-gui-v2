//! Small paint-only strips share RELL sizing with page templates.
use eframe::egui::{self, Ui};
use egui_rell::{
    LayoutLength::*,
    split_strip,
    template::{TemplateAxis, TemplateChild, TemplateNode},
};

pub(super) fn show_rect_template<Content>(
    rect: egui::Rect,
    template: TemplateNode<Content>,
    auto_main_size: &mut impl FnMut(&Content, TemplateAxis, f32) -> f32,
    show_block: &mut impl FnMut(Content, egui::Rect),
) {
    let (axis, children, cross) = match template {
        TemplateNode::Block(role) => return show_block(role, rect),
        TemplateNode::Rows(nodes) => (TemplateAxis::Rows, nodes, rect.width()),
        TemplateNode::Cols(nodes) => (TemplateAxis::Cols, nodes, rect.height()),
    };
    let mut parts = Vec::with_capacity(children.len());
    let mut roles = Vec::with_capacity(children.len());
    for item in children {
        let (role, size) = match item {
            TemplateChild::Auto(TemplateNode::Block(role)) => {
                let measured = auto_main_size(&role, axis, cross);
                (Some(role), (Auto, measured))
            }
            TemplateChild::Star {
                weight,
                child: TemplateNode::Block(role),
            } => (Some(role), (Star(weight), 0.)),
            TemplateChild::FixedPx {
                px,
                child: TemplateNode::Block(role),
            } => (Some(role), (Pixel(px), 0.)),
            TemplateChild::Gap(px) => (None, (Pixel(px), 0.)),
            _ => unreachable!("paint strips only support flat Auto, Pixel and Star parts"),
        };
        roles.push(role);
        parts.push(size);
    }
    for (role, slot) in roles.into_iter().zip(split_strip(rect, axis, &parts)) {
        if let Some(role) = role
            && slot.is_positive()
        {
            show_block(role, slot);
        }
    }
}
pub(super) fn show_ui_at_rect<R>(
    ui: &mut Ui,
    rect: egui::Rect,
    add_contents: impl FnOnce(&mut Ui) -> R,
) -> R {
    ui.scope_builder(egui::UiBuilder::new().max_rect(rect), |ui| {
        ui.set_width(rect.width());
        ui.set_height(rect.height());
        add_contents(ui)
    })
    .inner
}
