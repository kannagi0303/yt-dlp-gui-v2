use crate::app::ui::rell_host::{LayoutSpec, RellUi};

use super::{semantic_ui_metrics, xaml_rell_styles};
use crate::app::site_icon::{SiteIcon, site_icon_image};

/// Thumbnail image and branding share a layout-owned layer host.
pub(super) fn show_card_thumbnail(
    layout_ui: &mut RellUi,
    site_icon: Option<SiteIcon>,
    show: impl FnOnce(&mut eframe::egui::Ui),
) {
    layout_ui
        .style(item_thumbnail_column_style().overlay())
        .add(|layout_ui| {
            layout_ui
                .style(xaml_rell_styles::xaml_overlay_content_style())
                .ui(show);
            if let Some(icon) = site_icon {
                let size = semantic_ui_metrics::item_card_title_site_icon_size();
                let inset = semantic_ui_metrics::item_card_title_site_icon_to_text_gap();
                layout_ui.style(LayoutSpec::badge(size, inset)).ui(|ui| {
                    ui.add(site_icon_image(icon, size));
                });
            }
        });
}

/// Queue cards share their parent's tree. Theme padding participates in measurement.
pub(super) fn show_queue_card(
    layout_ui: &mut RellUi,
    id_salt: impl std::hash::Hash + std::fmt::Debug,
    show: impl FnOnce(&mut RellUi, bool),
) {
    let padding = eframe::egui::Frame::group(layout_ui.egui_ui().style()).inner_margin;
    let id = layout_ui.current_id().with(id_salt);
    layout_ui
        .id(id)
        .style(xaml_rell_styles::xaml_padded_style(
            item_card_root_style(),
            padding,
        ))
        .add_with_border(|layout_ui| {
            let hovered = layout_ui.egui_ui().rect_contains_pointer(layout_ui.rect());
            show(layout_ui, hovered);
        });
}

pub(super) fn item_card_root_style() -> LayoutSpec {
    xaml_rell_styles::xaml_horizontal_auto_stack_style(
        semantic_ui_metrics::item_card_column_gap(),
        egui_rell::VerticalAlignment::Top,
    )
}

pub(super) fn item_thumbnail_column_style() -> LayoutSpec {
    xaml_rell_styles::xaml_fixed_size_flex_cell_style(
        semantic_ui_metrics::item_card_thumbnail_width(),
        semantic_ui_metrics::item_card_thumbnail_height(),
    )
}

pub(super) fn item_detail_column_style() -> LayoutSpec {
    xaml_rell_styles::xaml_weighted_width_auto_height_vertical_stack_style(
        semantic_ui_metrics::item_card_detail_row_gap(),
    )
}
