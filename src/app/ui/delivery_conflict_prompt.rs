//! Secondary page for actual delivery conflicts. The displayed source/target
//! snapshots are informational; the delivery worker still verifies originals.
use eframe::egui::{self, Ui};
use crate::app::state::{AppState, DeliveryConflictPreview, DELIVERY_THUMBNAIL_POINTS};
use crate::app::widgets::icon::{AppIcon, icon_image, standard_icon_color};
use crate::app::widgets::url_input::accent_blue_for_ui;
use crate::infrastructure::download_progress_format::format_progress_bytes;
use crate::infrastructure::download_workspace::{DeliveryConflictDecision, DeliveryConflictFile};
use super::delivery_conflict_properties::comparison_property_rows;
use super::file_display_time::format_unix_time_utc;
use super::xaml_template_renderer::{show_full_height_page_template, show_template_ui_block, show_vertical_scroll_template};
use super::xaml_ui_nodes::{TemplateNode, auto, block, cols, fill, fixed_px, gap, rows};

#[derive(Clone, Copy)]
enum Node {
    Header, Separator, Content, Name(usize), FileLabel(usize), Thumbnail(usize, usize),
    FileInfo(usize, usize), Modified(usize, usize), Arrow, Rename, Replace, Cancel,
}

fn file_body(index: usize, side: usize, spacing: f32) -> TemplateNode<Node> {
    cols([
        fixed_px(DELIVERY_THUMBNAIL_POINTS, rows([fixed_px(DELIVERY_THUMBNAIL_POINTS, block(Node::Thumbnail(index, side)))])),
        gap(spacing),
        fill(block(Node::FileInfo(index, side))),
    ])
}

pub(super) fn render(ui: &mut Ui, state: &mut AppState) {
    state.start_delivery_conflict_preview(ui.ctx());
    let Some((pairs, can_replace)) = state.pending_delivery_conflict() else { return; };
    let Some((previews, waiting_for_preview_release)) = state.pending_delivery_conflict_previews() else { return; };
    let spacing = ui.spacing().item_spacing;
    let row = super::semantic_ui_metrics::xaml_format_picker_header_row_contract_from_current_control_metrics(ui);
    let mut decision = None;
    let mut comparison = Vec::new();
    for index in 0..pairs.len() {
        comparison.push(auto(block(Node::Name(index))));
        comparison.push(auto(cols([
            fill(block(Node::FileLabel(0))), gap(28.0), fill(block(Node::FileLabel(1))),
        ])));
        comparison.push(auto(cols([
            fill(file_body(index, 0, spacing.x)),
            fixed_px(28.0, rows([fixed_px(DELIVERY_THUMBNAIL_POINTS, block(Node::Arrow))])),
            fill(file_body(index, 1, spacing.x)),
        ])));
        comparison.push(auto(cols([
            fill(block(Node::Modified(index, 0))), gap(28.0), fill(block(Node::Modified(index, 1))),
        ])));
        comparison.push(gap(spacing.y));
        comparison.push(auto(block(Node::Separator)));
    }
    show_full_height_page_template(ui, "delivery-conflict-page", rows([
        auto(block(Node::Header)),
        auto(block(Node::Separator)),
        fill(block(Node::Content)),
        auto(block(Node::Separator)),
        fixed_px(row.height, cols([
            fill(block(Node::Rename)), gap(spacing.x),
            fill(block(Node::Replace)), gap(spacing.x),
            fill(block(Node::Cancel)),
        ])),
    ]), &mut |slot, node, tui| match node {
        Node::Content => show_vertical_scroll_template(slot, tui, rows(comparison.clone()), &mut |slot, node, tui| {
            show_template_ui_block(slot, tui, |ui| match node {
                Node::Name(index) => {
                    let path = &pairs[index].destination.path;
                    ui.add(egui::Label::new(egui::RichText::new(path.file_name().unwrap_or(path.as_os_str()).to_string_lossy()).color(accent_blue_for_ui(ui)).strong()).truncate())
                        .on_hover_text(path.display().to_string());
                }
                Node::FileLabel(side) => {
                    let label = state.ui_i18n_text_for_key(if side == 0 { "delivery_conflict.source" } else { "delivery_conflict.destination" });
                    ui.add(egui::Label::new(egui::RichText::new(label).strong()).truncate()).on_hover_text(label);
                }
                Node::Thumbnail(index, side) => render_thumbnail(ui, previews.get(index).and_then(|p| p.get(side))),
                Node::FileInfo(index, side) => {
                    let file = if side == 0 { &pairs[index].source } else { &pairs[index].destination };
                    render_file_info(ui, file, previews.get(index), side);
                }
                Node::Modified(index, side) => {
                    let file = if side == 0 { &pairs[index].source } else { &pairs[index].destination };
                    let modified = file.modified_unix.map(format_unix_time_utc).unwrap_or_else(|| "—".to_owned());
                    ui.add(egui::Label::new(egui::RichText::new(modified.as_str()).small()).truncate()).on_hover_text(modified);
                }
                Node::Arrow => { ui.centered_and_justified(|ui| { ui.add(icon_image(AppIcon::ArrowRight, 24.0, standard_icon_color(ui))); }); }
                Node::Separator => { ui.separator(); }
                _ => unreachable!(),
            });
        }),
        _ => show_template_ui_block(slot, tui, |ui| match node {
            Node::Header => {
                let key = if waiting_for_preview_release { "delivery_conflict.preview_release" } else { "delivery_conflict.title" };
                ui.label(egui::RichText::new(state.ui_i18n_text_for_key(key)).strong());
            }
            Node::Separator => { ui.separator(); }
            Node::Rename | Node::Replace | Node::Cancel => {
                let (key, action, enabled) = match node {
                    Node::Rename => ("delivery_conflict.keep_both", DeliveryConflictDecision::KeepBoth, !waiting_for_preview_release),
                    Node::Replace => ("delivery_conflict.replace", DeliveryConflictDecision::Replace, can_replace && !waiting_for_preview_release),
                    Node::Cancel => ("options.cancel", DeliveryConflictDecision::Cancel, true),
                    _ => unreachable!(),
                };
                ui.centered_and_justified(|ui| {
                    if ui.add_enabled(enabled, egui::Button::new(state.ui_i18n_text_for_key(key))).clicked() { decision = Some(action); }
                });
            }
            _ => unreachable!(),
        }),
    });
    if let Some(decision) = decision {
        state.resolve_delivery_conflict(decision);
        ui.ctx().request_repaint();
    }
}

fn render_thumbnail(ui: &mut Ui, preview: Option<&DeliveryConflictPreview>) {
    ui.centered_and_justified(|ui| {
        if let Some(texture) = preview.and_then(|file| file.texture.as_ref()) {
            ui.add(egui::Image::new((texture.id(), texture.size_vec2()))
                .fit_to_exact_size(egui::Vec2::splat(DELIVERY_THUMBNAIL_POINTS))
                .maintain_aspect_ratio(true));
        } else {
            // While loading, or if Shell has no bitmap/icon, reserve the same slot.
            ui.add(icon_image(AppIcon::Package, 32.0, standard_icon_color(ui)));
        }
    });
}

fn render_file_info(ui: &mut Ui, file: &DeliveryConflictFile, pair: Option<&[DeliveryConflictPreview; 2]>, side: usize) {
    let size = file.size.map(|size| format_progress_bytes(size as f64)).unwrap_or_else(|| "—".to_owned());
    ui.add(egui::Label::new(size.as_str()).truncate()).on_hover_text(size);
    if let Some(pair) = pair {
        for text in comparison_property_rows(pair, side) {
            ui.add(egui::Label::new(egui::RichText::new(text.as_str()).small()).truncate()).on_hover_text(text);
        }
    }
}
