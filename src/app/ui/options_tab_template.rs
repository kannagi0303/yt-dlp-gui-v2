use super::xaml_ui_nodes::*;
type OptionsRootTemplate = TemplateNode<OptionsRootNode>;
#[derive(Clone, Copy)]
pub(super) enum OptionsRootNode {
    Language,
    BrowserIntegration,
    Behavior,
    FormatList,
    Tabs,
    Playlist,
    FileAction,
    Cache,
    Window,
}
pub(super) fn options_root_template() -> OptionsRootTemplate {
    auto_block_rows([
        OptionsRootNode::Language,
        OptionsRootNode::BrowserIntegration,
        OptionsRootNode::Behavior,
        OptionsRootNode::FormatList,
        OptionsRootNode::Tabs,
        OptionsRootNode::Playlist,
        OptionsRootNode::FileAction,
        OptionsRootNode::Cache,
        OptionsRootNode::Window,
    ])
}
