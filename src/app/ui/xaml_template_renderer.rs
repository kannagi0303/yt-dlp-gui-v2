//! Resolve application page roles into a single RELL viewport tree.
use crate::app::ui::rell_host::{LayoutSpec, RellUi, region};
use eframe::egui::Ui;

use super::xaml_rell_styles;
use super::xaml_ui_nodes::{TemplateAxis, TemplateChild, TemplateNode, TemplateSizing};

#[derive(Clone)]
pub(super) enum TemplateBlockSlot {
    Root,
    Child {
        axis: TemplateAxis,
        sizing: TemplateSizing,
        style: LayoutSpec,
    },
}

#[derive(Debug, Clone, Copy)]
pub(super) struct TemplatePageFrame {
    available_width: f32,
    available_height: f32,
}

impl TemplatePageFrame {
    pub(super) fn resolve(ui: &Ui) -> Self {
        Self {
            available_width: ui.available_width(),
            available_height: ui.available_height(),
        }
    }

    pub(super) fn show_vertical(
        self,
        ui: &mut Ui,
        id_salt: &'static str,
        add_contents: impl FnOnce(&mut RellUi),
    ) {
        region(ui, ui.scope_id().with(id_salt))
            .reserve_width(self.available_width)
            .reserve_height(self.available_height)
            .style(xaml_rell_styles::XamlRellElement::vertical_root(self.available_height).style())
            .show(add_contents);
    }
}

pub(super) fn show_full_height_page_template<Content>(
    ui: &mut Ui,
    id_salt: &'static str,
    template: TemplateNode<Content>,
    show_block: &mut impl FnMut(TemplateBlockSlot, Content, &mut RellUi),
) {
    TemplatePageFrame::resolve(ui).show_vertical(ui, id_salt, |layout_ui| {
        show_template(template, layout_ui, show_block);
    });
}

pub(super) fn show_template<Content>(
    template: TemplateNode<Content>,
    layout_ui: &mut RellUi,
    show_block: &mut impl FnMut(TemplateBlockSlot, Content, &mut RellUi),
) {
    show_template_with_root_style(
        template,
        layout_ui,
        show_block,
        xaml_rell_styles::xaml_template_root_style,
    );
}

pub(super) fn show_auto_height_template<Content>(
    template: TemplateNode<Content>,
    layout_ui: &mut RellUi,
    show_block: &mut impl FnMut(TemplateBlockSlot, Content, &mut RellUi),
) {
    show_template_with_root_style(
        template,
        layout_ui,
        show_block,
        xaml_rell_styles::xaml_template_auto_root_style,
    );
}

pub(super) fn show_auto_height_branch_template<Content>(
    template: TemplateNode<Content>,
    layout_ui: &mut RellUi,
    show_content: &mut impl FnMut(Content, &mut RellUi),
) {
    let mut show_block = |slot, content, layout_ui: &mut RellUi| {
        show_template_branch_block(slot, layout_ui, |layout_ui| {
            show_content(content, layout_ui)
        });
    };
    show_auto_height_template(template, layout_ui, &mut show_block);
}

pub(super) fn show_template_ui_block(
    slot: TemplateBlockSlot,
    layout_ui: &mut RellUi,
    add_contents: impl FnOnce(&mut Ui),
) {
    match slot {
        TemplateBlockSlot::Root => layout_ui
            .style(xaml_rell_styles::xaml_template_auto_root_style(
                TemplateAxis::Rows,
            ))
            .ui(add_contents),
        TemplateBlockSlot::Child { style, .. } => layout_ui.style(style).ui(add_contents),
    }
}

pub(super) fn show_template_branch_block(
    slot: TemplateBlockSlot,
    layout_ui: &mut RellUi,
    add_contents: impl FnOnce(&mut RellUi),
) {
    match slot {
        TemplateBlockSlot::Root => add_contents(layout_ui),
        TemplateBlockSlot::Child { style, .. } => layout_ui.style(style).add(add_contents),
    }
}

/// A scroll viewport in the existing tree; never mounts a separate RELL root.
pub(super) fn show_vertical_scroll_template<Content>(
    slot: TemplateBlockSlot,
    layout_ui: &mut RellUi,
    template: TemplateNode<Content>,
    show_block: &mut impl FnMut(TemplateBlockSlot, Content, &mut RellUi),
) {
    let mut style = match slot {
        TemplateBlockSlot::Child { style, .. } => style,
        TemplateBlockSlot::Root => xaml_rell_styles::xaml_vertical_grow_root_style(),
    };
    style.scroll = true;
    layout_ui.style(style).add(|layout_ui| {
        show_template_with_root_style(template, layout_ui, show_block, |axis| {
            let content = xaml_rell_styles::xaml_template_auto_root_style(axis);
            content
        });
    });
}

fn show_template_with_root_style<Content>(
    template: TemplateNode<Content>,
    layout_ui: &mut RellUi,
    show_block: &mut impl FnMut(TemplateBlockSlot, Content, &mut RellUi),
    root_style: impl Fn(TemplateAxis) -> LayoutSpec,
) {
    match template {
        TemplateNode::Rows(children) => {
            layout_ui
                .style(root_style(TemplateAxis::Rows))
                .add(|layout_ui| {
                    show_template_children(TemplateAxis::Rows, children, layout_ui, show_block)
                });
        }
        TemplateNode::Cols(children) => {
            layout_ui
                .style(root_style(TemplateAxis::Cols))
                .add(|layout_ui| {
                    show_template_children(TemplateAxis::Cols, children, layout_ui, show_block)
                });
        }
        TemplateNode::Block(content) => show_block(TemplateBlockSlot::Root, content, layout_ui),
    }
}

fn show_template_children<Content>(
    axis: TemplateAxis,
    children: Vec<TemplateChild<Content>>,
    layout_ui: &mut RellUi,
    show_block: &mut impl FnMut(TemplateBlockSlot, Content, &mut RellUi),
) {
    for child in children {
        match child {
            TemplateChild::Auto(node) => {
                show_template_child(axis, TemplateSizing::Auto, node, layout_ui, show_block);
            }
            TemplateChild::Star { weight, child } => {
                show_template_child(
                    axis,
                    TemplateSizing::Star(weight),
                    child,
                    layout_ui,
                    show_block,
                );
            }
            TemplateChild::FixedPx { px, child } => {
                show_template_child(
                    axis,
                    TemplateSizing::FixedPx(px),
                    child,
                    layout_ui,
                    show_block,
                );
            }
            TemplateChild::ClampPx {
                min,
                ideal,
                max,
                child,
            } => {
                show_template_child(
                    axis,
                    TemplateSizing::ClampPx { min, ideal, max },
                    child,
                    layout_ui,
                    show_block,
                );
            }
            TemplateChild::Gap(size) => {
                layout_ui
                    .style(xaml_rell_styles::xaml_template_gap_style(axis, size))
                    .ui(|_| {});
            }
        }
    }
}

fn show_template_child<Content>(
    axis: TemplateAxis,
    sizing: TemplateSizing,
    child: TemplateNode<Content>,
    layout_ui: &mut RellUi,
    show_block: &mut impl FnMut(TemplateBlockSlot, Content, &mut RellUi),
) {
    let style = xaml_rell_styles::xaml_template_child_style(axis, sizing, child.axis());
    match child {
        TemplateNode::Rows(children) => {
            layout_ui.style(style).add(|layout_ui| {
                show_template_children(TemplateAxis::Rows, children, layout_ui, show_block)
            });
        }
        TemplateNode::Cols(children) => {
            layout_ui.style(style).add(|layout_ui| {
                show_template_children(TemplateAxis::Cols, children, layout_ui, show_block)
            });
        }
        TemplateNode::Block(content) => show_block(
            TemplateBlockSlot::Child {
                axis,
                sizing,
                style,
            },
            content,
            layout_ui,
        ),
    }
}
