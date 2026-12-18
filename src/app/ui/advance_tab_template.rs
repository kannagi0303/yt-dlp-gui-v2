use super::xaml_ui_nodes::*;
type AdvanceRootTemplate = TemplateNode<AdvanceRootNode>;
#[derive(Clone, Copy)]
pub(super) enum AdvanceRootNode {
    ConfigSource,
    Network,
    PostProcessing,
    DownloadProcessing,
    Aria2,
}
pub(super) fn advance_root_template() -> AdvanceRootTemplate {
    auto_block_rows([
        AdvanceRootNode::ConfigSource,
        AdvanceRootNode::Network,
        AdvanceRootNode::PostProcessing,
        AdvanceRootNode::DownloadProcessing,
        AdvanceRootNode::Aria2,
    ])
}
