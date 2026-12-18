//! Consume the existing page templates as GPUI flex containers. The page still
//! decides which controls exist, their order and the actions each one invokes.
use super::xaml_ui_nodes::{TemplateAxis, TemplateChild, TemplateNode};
use gpui::{AnyElement, Div, IntoElement, ParentElement, Styled, div, px};

pub(super) fn render<T>(node: TemplateNode<T>, leaf: &mut impl FnMut(T) -> AnyElement) -> Div {
    scaled(node, 1., leaf)
}
pub(super) fn scaled<T>(
    node: TemplateNode<T>,
    scale: f32,
    leaf: &mut impl FnMut(T) -> AnyElement,
) -> Div {
    match node {
        TemplateNode::Block(role) => div().flex().flex_col().child(leaf(role)),
        TemplateNode::Rows(children) => stack(TemplateAxis::Rows, children, scale, leaf),
        TemplateNode::Cols(children) => stack(TemplateAxis::Cols, children, scale, leaf),
    }
}

fn stack<T>(
    axis: TemplateAxis,
    children: Vec<TemplateChild<T>>,
    scale: f32,
    leaf: &mut impl FnMut(T) -> AnyElement,
) -> Div {
    let vertical = axis == TemplateAxis::Rows;
    let root = if vertical {
        div().flex().flex_col()
    } else {
        div().flex().flex_row()
    };
    root.children(children.into_iter().map(|slot| {
        let fixed = |child: Div, length: f32| {
            let child = child.flex_none();
            if vertical {
                child.h(px(length * scale))
            } else {
                child.w(px(length * scale))
            }
        };
        match slot {
            TemplateChild::Auto(child) => scaled(child, scale, leaf).flex_none(),
            TemplateChild::Gap(length) => fixed(div(), length),
            TemplateChild::FixedPx { child, px } => fixed(scaled(child, scale, leaf), px),
            TemplateChild::Star { child, weight } => {
                let mut item = scaled(child, scale, leaf).flex_1().min_w_0().min_h_0();
                item.style().flex_grow = Some(weight);
                item
            }
        }
        .into_any_element()
    }))
}

// Dev's auto text columns yield space before the fixed transport buttons.
pub(super) fn player_columns<T: Copy>(
    node: TemplateNode<T>,
    preferred: impl Fn(T) -> Option<f32>,
    leaf: &mut impl FnMut(T) -> AnyElement,
) -> Div {
    let TemplateNode::Cols(slots) = node else {
        unreachable!()
    };
    div()
        .flex()
        .w_full()
        .min_w_0()
        .items_center()
        .children(slots.into_iter().map(|slot| match slot {
            TemplateChild::Auto(TemplateNode::Block(role)) => {
                let cell = div().child(leaf(role));
                if let Some(width) = preferred(role) {
                    cell.w(px(width)).min_w_0()
                } else {
                    cell.flex_none()
                }
            }
            TemplateChild::Star { child, .. } => render(child, leaf).flex_1().min_w_0(),
            TemplateChild::Gap(gap) => div().flex_none().w(px(gap)),
            _ => unreachable!(),
        }))
}
