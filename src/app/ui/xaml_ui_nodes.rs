//! Page content and sizing, consumed by gpui_template's flex layout.
#[derive(Copy, Clone, PartialEq, Eq)]
pub(super) enum TemplateAxis {
    Rows,
    Cols,
}
pub(super) enum TemplateNode<T> {
    Rows(Vec<TemplateChild<T>>),
    Cols(Vec<TemplateChild<T>>),
    Block(T),
}
pub(super) enum TemplateChild<T> {
    Auto(TemplateNode<T>),
    Gap(f32),
    FixedPx { child: TemplateNode<T>, px: f32 },
    Star { child: TemplateNode<T>, weight: f32 },
}
pub(super) fn rows<T>(items: impl IntoIterator<Item = TemplateChild<T>>) -> TemplateNode<T> {
    TemplateNode::Rows(items.into_iter().collect())
}
pub(super) fn cols<T>(items: impl IntoIterator<Item = TemplateChild<T>>) -> TemplateNode<T> {
    TemplateNode::Cols(items.into_iter().collect())
}
pub(super) fn auto_block_rows<T>(items: impl IntoIterator<Item = T>) -> TemplateNode<T> {
    rows(items.into_iter().map(|i| auto(block(i))))
}
pub(super) fn block<T>(item: T) -> TemplateNode<T> {
    TemplateNode::Block(item)
}
pub(super) fn auto<T>(child: TemplateNode<T>) -> TemplateChild<T> {
    TemplateChild::Auto(child)
}
pub(super) fn gap<T>(px: f32) -> TemplateChild<T> {
    TemplateChild::Gap(px)
}
pub(super) fn fixed_px<T>(px: f32, child: TemplateNode<T>) -> TemplateChild<T> {
    TemplateChild::FixedPx { child, px }
}
pub(super) fn star<T>(weight: f32, child: TemplateNode<T>) -> TemplateChild<T> {
    TemplateChild::Star { child, weight }
}
pub(super) fn fill<T>(child: TemplateNode<T>) -> TemplateChild<T> {
    star(1., child)
}
