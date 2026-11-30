use eframe::egui;
use crate::app::state::AppState;
use crate::infrastructure::download_workspace::DeliveryConflictDecision;

/// Use the standard dialog/layout widgets; no measured sibling offsets.
pub(super) fn render(ctx: &egui::Context, state: &mut AppState) {
    let Some((paths, can_replace)) = state.pending_delivery_conflict() else { return; };
    let mut decision = None;
    let mut open = true;
    egui::Window::new(state.ui_i18n_text_for_key("delivery_conflict.title"))
        .id(egui::Id::new("delivery-conflict-prompt"))
        .collapsible(false)
        .resizable(true)
        .anchor(egui::Align2::CENTER_CENTER, egui::Vec2::ZERO)
        .open(&mut open)
        .show(ctx, |ui| {
            ui.label(state.ui_i18n_text_for_key(if can_replace { "delivery_conflict.replace_body" } else { "delivery_conflict.body" }));
            egui::ScrollArea::vertical().max_height(180.0).show(ui, |ui| {
                for path in paths { ui.label(path.display().to_string()); }
            });
            ui.horizontal(|ui| {
                if ui.button(state.ui_i18n_text_for_key("delivery_conflict.keep_both")).clicked() {
                    decision = Some(DeliveryConflictDecision::KeepBoth);
                }
                if can_replace && ui.button(state.ui_i18n_text_for_key("delivery_conflict.replace")).clicked() {
                    decision = Some(DeliveryConflictDecision::Replace);
                }
                if ui.button(state.ui_i18n_text_for_key("options.cancel")).clicked() {
                    decision = Some(DeliveryConflictDecision::Cancel);
                }
            });
        });
    if !open { decision = Some(DeliveryConflictDecision::Cancel); }
    if let Some(decision) = decision { state.resolve_delivery_conflict(decision); }
}
