//! Product-level Settings controls backed by the XAML UiElement row contract.
//!
//! Each row is a real auto-height Rell flex row. The page shares label-column
//! width and spacing, while every row derives its height from its own rendered
//! label and content cells.

use crate::app::ui::rell_host::RellUi;
use eframe::egui::{self, Align, Layout, Ui};

use super::common::settings_rell_section;
use super::semantic_ui_metrics;
use super::xaml_layout_contracts::{
    HorizontalAlignment, LayoutLength, LayoutSize, UiElement, VerticalAlignment,
};
use super::xaml_rell_styles::{XamlAutoHeightRowLayout, XamlRellElement};

pub(super) struct SettingsSelectOption<T> {
    pub(super) value: T,
    pub(super) label: String,
}

#[derive(Clone, Copy)]
pub(super) struct SettingsFormLayout {
    row: XamlAutoHeightRowLayout,
    label_width: f32,
    vertical_gap: f32,
}

impl SettingsFormLayout {
    pub(super) fn resolve(ui: &Ui, label_width: f32) -> Self {
        let column_gap = ui.spacing().item_spacing.x;
        Self {
            row: XamlAutoHeightRowLayout::new().with_column_gap(column_gap),
            label_width: label_width.max(0.0),
            vertical_gap:
                semantic_ui_metrics::settings_form_row_vertical_spacing_from_current_text_metrics(
                    ui,
                ),
        }
    }
}

impl<T> SettingsSelectOption<T> {
    pub(super) fn new(value: T, label: impl Into<String>) -> Self {
        Self {
            value,
            label: label.into(),
        }
    }
}

pub(super) fn settings_section(
    layout_ui: &mut RellUi,
    title: &str,
    add_contents: impl FnOnce(&mut RellUi),
) {
    settings_rell_section(layout_ui, title, add_contents);
}

pub(super) fn settings_flexible_form_row(
    layout_ui: &mut RellUi,
    layout: SettingsFormLayout,
    label: &str,
    add_contents: impl FnOnce(&mut Ui),
) {
    let row = layout.row;
    XamlRellElement::fixed_height_spacer(layout.vertical_gap).show_empty(layout_ui);
    row.show(layout_ui, |layout_ui| {
        let label_element = UiElement::label(LayoutSize::ZERO)
            .with_height(LayoutLength::Auto)
            .with_content_alignment(HorizontalAlignment::Right, VerticalAlignment::Center);
        row.fixed_width_element_cell(label_element, layout.label_width)
            .show(layout_ui, |ui| {
                ui.add(egui::Label::new(label).extend());
            });

        let content_element = UiElement::auto_content_panel()
            .with_content_alignment(HorizontalAlignment::Left, VerticalAlignment::Center);
        row.star_width_element_cell(content_element)
            .show(layout_ui, |ui| {
                // Keep native widgets in reading order within the RELL cell.
                ui.allocate_ui_with_layout(
                    egui::vec2(ui.available_width(), 0.0),
                    Layout::left_to_right(Align::Center),
                    add_contents,
                );
            });
    });
    XamlRellElement::fixed_height_spacer(layout.vertical_gap).show_empty(layout_ui);
}

pub(super) fn settings_toggle_row(
    layout_ui: &mut RellUi,
    layout: SettingsFormLayout,
    label: &str,
    current: bool,
    control_label: &str,
) -> Option<bool> {
    let mut next = current;
    let mut changed = false;
    settings_flexible_form_row(layout_ui, layout, label, |ui| {
        changed = ui.checkbox(&mut next, control_label).changed();
    });
    changed.then_some(next)
}

pub(super) fn settings_select_row<T: Clone + Eq>(
    layout_ui: &mut RellUi,
    layout: SettingsFormLayout,
    label: &str,
    id_salt: &'static str,
    current: T,
    selected_text: &str,
    options: &[SettingsSelectOption<T>],
) -> Option<T> {
    let mut selected = None;
    settings_flexible_form_row(layout_ui, layout, label, |ui| {
        egui::ComboBox::from_id_salt(id_salt)
            .wrap()
            .selected_text(selected_text)
            .show_ui(ui, |ui| {
                for option in options {
                    if ui
                        .selectable_label(current == option.value, option.label.as_str())
                        .clicked()
                    {
                        selected = Some(option.value.clone());
                    }
                }
            });
    });
    selected.filter(|value| *value != current)
}

pub(super) fn settings_navigation_row(
    layout_ui: &mut RellUi,
    layout: SettingsFormLayout,
    label: &str,
    button_label: &str,
) -> bool {
    let mut clicked = false;
    settings_flexible_form_row(layout_ui, layout, label, |ui| {
        clicked = ui.button(format!("{button_label}  ›")).clicked();
    });
    clicked
}
