use super::xaml_ui_nodes::*;
use super::{single_mode::SingleModeLayoutMetrics, xaml_ui_nodes};
const LEFT_COLUMN_STAR: f32 = 5.0;
const RIGHT_COLUMN_STAR: f32 = 3.0;
use super::semantic_ui_metrics::CLASSIC_GAP;
pub(super) type SingleModeTemplate = xaml_ui_nodes::TemplateNode<SingleModeNode>;

pub(super) fn right_column_width_for_layout_width(layout_width: f32) -> f32 {
    let content_width = (layout_width - CLASSIC_GAP).max(0.0);
    let total_star = LEFT_COLUMN_STAR + RIGHT_COLUMN_STAR;
    if total_star <= 0.0 {
        return 0.0;
    }
    content_width * RIGHT_COLUMN_STAR / total_star
}

#[derive(Clone, Copy)]
pub(super) enum SingleModeNode {
    TitleField,
    DescriptionField,
    FormatRows,
    Thumbnail,
    DownloadThumbnailCheckbox,
    RightInfo,
}

pub(super) fn build_single_mode_template(metrics: &SingleModeLayoutMetrics) -> SingleModeTemplate {
    use SingleModeNode::*;

    // Gallery uses the existing format-area slot for range/status and output folder.
    // Its Download/Stop action remains in the Classic bottom controls.
    let gallery_media = metrics.gallery_media;
    let mut left = vec![
        fixed_px(metrics.title_height, block(TitleField)),
        gap(CLASSIC_GAP),
        fill(block(DescriptionField)),
    ];
    if metrics.format_area_height > 0.0 {
        left.extend([
            gap(CLASSIC_GAP),
            fixed_px(metrics.format_area_height, block(FormatRows)),
        ]);
    }
    let mut right = vec![fixed_px(metrics.right_thumbnail_height, block(Thumbnail))];
    if !gallery_media {
        right.extend([
            gap(CLASSIC_GAP),
            fixed_px(
                metrics.right_checkbox_height,
                block(DownloadThumbnailCheckbox),
            ),
        ]);
    }
    right.extend([gap(CLASSIC_GAP), fill(block(RightInfo))]);
    cols([
        star(LEFT_COLUMN_STAR, rows(left)),
        gap(CLASSIC_GAP),
        star(RIGHT_COLUMN_STAR, rows(right)),
    ])
}
