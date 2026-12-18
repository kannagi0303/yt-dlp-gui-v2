use super::xaml_ui_nodes::*;
use crate::app::state::AppState;
pub(super) enum QueueNode {
    Toolbar,
    Pool(Box<TemplateNode<QueueNode>>),
    Item { index: usize, id: u64 },
    Empty,
}
pub(super) fn queue_template(
    state: &AppState,
    spacing: f32,
    bottom_safe_area: f32,
) -> TemplateNode<QueueNode> {
    let mut items = Vec::new();
    if state.queue_items.is_empty() {
        items.push(auto(block(QueueNode::Empty)));
    } else {
        for (index, item) in state.queue_items.iter().enumerate() {
            items.push(auto(block(QueueNode::Item { index, id: item.id })));
            items.push(gap(spacing));
        }
    }
    items.push(gap(bottom_safe_area.max(0.0)));
    let template = rows(vec![
        auto(block(QueueNode::Toolbar)),
        gap(spacing),
        fill(block(QueueNode::Pool(Box::new(rows(items))))),
    ]);
    template
}
