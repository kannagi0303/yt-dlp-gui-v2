use super::xaml_ui_nodes::*;
use super::{semantic_ui_metrics, xaml_ui_nodes};
use crate::app::state::AppMode;
pub(super) fn main_rows<T>(
    mode: AppMode,
    input: T,
    content: T,
    output: T,
) -> xaml_ui_nodes::TemplateNode<T> {
    let section_spacing = match mode {
        AppMode::Origin | AppMode::Standard => semantic_ui_metrics::CLASSIC_GAP,
        AppMode::Audio => semantic_ui_metrics::main_section_vertical_spacing(),
    };
    let bottom_trailing_spacing = semantic_ui_metrics::main_bottom_trailing_vertical_spacing();

    let mut root_rows = vec![
        auto(block(input)),
        gap(section_spacing),
        fill(block(content)),
        gap(section_spacing),
        auto(block(output)),
    ];
    if bottom_trailing_spacing > 0.0 {
        root_rows.push(gap(bottom_trailing_spacing));
    }
    rows(root_rows)
}
