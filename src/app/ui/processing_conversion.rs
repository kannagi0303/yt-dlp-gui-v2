use crate::app::state::AppState;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum ConversionNode {
    Video,
    Audio,
    Container,
    Subtitle,
}
pub(super) fn conversion_nodes() -> [ConversionNode; 4] {
    [
        ConversionNode::Video,
        ConversionNode::Audio,
        ConversionNode::Container,
        ConversionNode::Subtitle,
    ]
}
pub(super) fn conversion_label(state: &AppState, node: ConversionNode) -> String {
    let key = match node {
        ConversionNode::Video => "processing.video",
        ConversionNode::Audio => "processing.audio",
        ConversionNode::Container => "processing.container",
        ConversionNode::Subtitle => "processing.subtitle",
    };
    state.ui_i18n_text_for_key(key).to_string()
}
