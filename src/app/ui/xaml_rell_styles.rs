//! Control metrics and page styles expressed as RELL contracts.
use super::xaml_layout_contracts::RowMeasurements as _;
use super::xaml_layout_contracts::{
    HorizontalAlignment, LayoutLength, LayoutSize, MeasuredUiElement, SingleLineControlRowContract,
    UiElement, VerticalAlignment,
};
use super::xaml_ui_nodes::{TemplateAxis, TemplateSizing};
use crate::app::ui::rell_host::{LayoutSpec, RellUi};
use eframe::egui::Ui;
use egui_rell::{ElementLayoutContract, Insets, LayoutLength::*};

#[derive(Debug, Clone, Copy, PartialEq)]
pub(super) enum XamlRellElementRole {
    VerticalRoot,
    FixedHeightBlock,
    GrowBlock,
    FixedHeightRow { column_gap: f32 },
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub(super) struct XamlRellElement {
    element: UiElement,
    role: XamlRellElementRole,
}

impl XamlRellElement {
    pub(super) fn vertical_root(height: f32) -> Self {
        Self {
            element: UiElement::vertical_root(height),
            role: XamlRellElementRole::VerticalRoot,
        }
    }

    pub(super) fn fixed_height_block(height: f32) -> Self {
        Self {
            element: UiElement::fixed_height_row(height),
            role: XamlRellElementRole::FixedHeightBlock,
        }
    }

    pub(super) fn fixed_height_spacer(height: f32) -> Self {
        Self {
            element: UiElement::fixed_height_spacer(height),
            role: XamlRellElementRole::FixedHeightBlock,
        }
    }

    pub(super) fn grow_block() -> Self {
        Self {
            element: UiElement::fill_content_presenter(),
            role: XamlRellElementRole::GrowBlock,
        }
    }

    pub(super) fn fixed_height_row(row: SingleLineControlRowContract, column_gap: f32) -> Self {
        Self {
            element: UiElement::fixed_height_row(row.height),
            role: XamlRellElementRole::FixedHeightRow {
                column_gap: column_gap.max(0.0),
            },
        }
    }

    pub(super) fn style(self) -> LayoutSpec {
        match self.role {
            XamlRellElementRole::VerticalRoot => self.element.rell_vertical_root_style(),
            XamlRellElementRole::FixedHeightBlock => self.element.rell_fixed_height_block_style(),
            XamlRellElementRole::GrowBlock => self.element.rell_grow_block_style(),
            XamlRellElementRole::FixedHeightRow { column_gap } => {
                self.element.rell_fixed_height_row_style(column_gap)
            }
        }
    }

    pub(super) fn show_empty(self, layout_ui: &mut RellUi) {
        layout_ui.style(self.style()).ui(|_| {});
    }

    pub(super) fn show_branch(
        self,
        layout_ui: &mut RellUi,
        add_contents: impl FnOnce(&mut RellUi),
    ) {
        layout_ui.style(self.style()).add(add_contents);
    }

    pub(super) fn show_ui(self, layout_ui: &mut RellUi, add_contents: impl FnOnce(&mut Ui)) {
        layout_ui.style(self.style()).ui(add_contents);
    }

    pub(super) fn show_fill_ui(self, layout_ui: &mut RellUi, add_contents: impl FnOnce(&mut Ui)) {
        self.show_ui(layout_ui, |ui| {
            show_fill_content_presenter(ui, add_contents)
        });
    }
}

pub(super) trait UiElementRellExt {
    fn rell_vertical_root_style(self) -> LayoutSpec;
    fn rell_fixed_height_block_style(self) -> LayoutSpec;
    fn rell_grow_block_style(self) -> LayoutSpec;
    fn rell_fixed_height_row_style(self, gap: f32) -> LayoutSpec;
}

impl UiElementRellExt for UiElement {
    fn rell_vertical_root_style(self) -> LayoutSpec {
        xaml_vertical_root_style(ui_element_pixel_height(self))
    }

    fn rell_fixed_height_block_style(self) -> LayoutSpec {
        xaml_fixed_height_block_style(ui_element_pixel_height(self))
    }

    fn rell_grow_block_style(self) -> LayoutSpec {
        xaml_grow_block_style()
    }

    fn rell_fixed_height_row_style(self, gap: f32) -> LayoutSpec {
        xaml_fixed_height_row_style(
            SingleLineControlRowContract::new(ui_element_pixel_height(self)),
            gap,
        )
    }
}

fn ui_element_pixel_height(element: UiElement) -> f32 {
    match element.layout.height {
        LayoutLength::Pixel(height) => height.max(0.0),
        _ => element.intrinsic_size.height.max(0.0),
    }
}

pub(super) fn show_fill_content_presenter(ui: &mut Ui, add_contents: impl FnOnce(&mut Ui)) {
    ui.set_width(ui.available_width());
    ui.set_height(ui.available_height());
    add_contents(ui);
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub(super) enum XamlSingleLineRowCellWidth {
    Auto,
    Fixed(f32),
    Star { min_width: f32, weight: f32 },
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub(super) struct XamlSingleLineRowCell {
    row_layout: XamlSingleLineRowLayout,
    element: UiElement,
    width: XamlSingleLineRowCellWidth,
}

impl XamlSingleLineRowCell {
    pub(super) fn auto(row_layout: XamlSingleLineRowLayout, element: UiElement) -> Self {
        Self {
            row_layout,
            element,
            width: XamlSingleLineRowCellWidth::Auto,
        }
    }

    pub(super) fn fixed_width(
        row_layout: XamlSingleLineRowLayout,
        element: UiElement,
        width: f32,
    ) -> Self {
        Self {
            row_layout,
            element,
            width: XamlSingleLineRowCellWidth::Fixed(width.max(0.0)),
        }
    }

    pub(super) fn star(
        row_layout: XamlSingleLineRowLayout,
        element: UiElement,
        min_width: f32,
        weight: f32,
    ) -> Self {
        Self {
            row_layout,
            element,
            width: XamlSingleLineRowCellWidth::Star {
                min_width: min_width.max(0.0),
                weight: weight.max(0.0),
            },
        }
    }

    pub(super) fn style(self) -> LayoutSpec {
        match self.width {
            XamlSingleLineRowCellWidth::Auto => self.row_layout.auto_width_cell(self.element).1,
            XamlSingleLineRowCellWidth::Fixed(width) => {
                self.row_layout.fixed_width_cell_style(width)
            }
            XamlSingleLineRowCellWidth::Star { min_width, weight } => {
                self.row_layout.star_width_cell_style(min_width, weight)
            }
        }
    }

    pub(super) fn measured_size_for_available_width(self, available_width: f32) -> LayoutSize {
        match self.width {
            XamlSingleLineRowCellWidth::Auto => {
                self.row_layout
                    .measure_auto_width_element(self.element)
                    .size
            }
            XamlSingleLineRowCellWidth::Fixed(width) => {
                self.row_layout
                    .row()
                    .measure_fixed_width_element(self.element, width)
                    .size
            }
            XamlSingleLineRowCellWidth::Star { .. } => {
                self.row_layout
                    .measure_stretch_width_element(self.element, available_width)
                    .size
            }
        }
    }

    pub(super) fn measured_size_for_ui(self, ui: &Ui) -> LayoutSize {
        self.measured_size_for_available_width(ui.available_width())
    }

    pub(super) fn show(self, layout_ui: &mut RellUi, add_contents: impl FnOnce(&mut Ui)) {
        layout_ui
            .style(cell_style(self.style(), self.element))
            .ui(add_contents);
    }
}

// Both fixed and auto-height rows use the element's declared alignment.
fn cell_style(mut style: LayoutSpec, element: UiElement) -> LayoutSpec {
    style.align_content = Some((
        element.horizontal_content_alignment,
        element.vertical_content_alignment,
        element.intrinsic_size.width,
    ));
    style
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub(super) struct XamlSingleLineRowLayout {
    row: SingleLineControlRowContract,
    column_gap: f32,
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub(super) struct XamlAutoHeightRowLayout {
    column_gap: f32,
}

impl XamlAutoHeightRowLayout {
    pub(super) fn new() -> Self {
        Self { column_gap: 0.0 }
    }

    pub(super) fn with_column_gap(mut self, column_gap: f32) -> Self {
        self.column_gap = column_gap.max(0.0);
        self
    }

    pub(super) fn show(self, layout_ui: &mut RellUi, add_contents: impl FnOnce(&mut RellUi)) {
        layout_ui
            .style(xaml_auto_height_row_style(self.column_gap))
            .add(add_contents);
    }

    pub(super) fn fixed_width_element_cell(
        self,
        element: UiElement,
        width: f32,
    ) -> XamlAutoHeightRowCell {
        XamlAutoHeightRowCell {
            style: cell_style(
                xaml_fixed_width_auto_height_element_cell_style(element, width),
                element,
            ),
        }
    }

    pub(super) fn star_width_element_cell(self, element: UiElement) -> XamlAutoHeightRowCell {
        XamlAutoHeightRowCell {
            style: cell_style(
                xaml_star_width_auto_height_element_cell_style(element),
                element,
            ),
        }
    }
}

#[derive(Debug, Clone, PartialEq)]
pub(super) struct XamlAutoHeightRowCell {
    style: LayoutSpec,
}

impl XamlAutoHeightRowCell {
    pub(super) fn show(self, layout_ui: &mut RellUi, add_contents: impl FnOnce(&mut Ui)) {
        layout_ui.style(self.style).ui(add_contents);
    }
}

impl XamlSingleLineRowLayout {
    pub(super) fn new(row: SingleLineControlRowContract) -> Self {
        Self {
            row,
            column_gap: 0.0,
        }
    }

    pub(super) fn with_column_gap(mut self, column_gap: f32) -> Self {
        self.column_gap = column_gap.max(0.0);
        self
    }

    pub(super) fn row(self) -> SingleLineControlRowContract {
        self.row
    }

    pub(super) fn height(self) -> f32 {
        self.row.height
    }

    pub(super) fn element(self) -> XamlRellElement {
        XamlRellElement::fixed_height_row(self.row, self.column_gap)
    }

    pub(super) fn style(self) -> LayoutSpec {
        self.element().style()
    }

    pub(super) fn show(self, layout_ui: &mut RellUi, add_contents: impl FnOnce(&mut RellUi)) {
        self.element().show_branch(layout_ui, add_contents);
    }

    pub(super) fn auto_width_cell(self, element: UiElement) -> (MeasuredUiElement, LayoutSpec) {
        xaml_auto_width_cell_style(self.row, element)
    }

    pub(super) fn shrinkable_auto_width_cell(
        self,
        element: UiElement,
    ) -> (MeasuredUiElement, LayoutSpec) {
        xaml_shrinkable_auto_width_cell_style(self.row, element)
    }

    pub(super) fn fixed_width_cell_style(self, width: f32) -> LayoutSpec {
        xaml_fixed_width_cell_style(self.row, width)
    }

    pub(super) fn star_width_cell_style(self, min_width: f32, star: f32) -> LayoutSpec {
        xaml_star_width_cell_style(self.row, min_width, star)
    }

    pub(super) fn star_width_text_box_cell_style(self) -> LayoutSpec {
        xaml_star_width_text_box_cell_style(self.row)
    }

    pub(super) fn flex_spacer_cell_style(self) -> LayoutSpec {
        xaml_flex_spacer_cell_style(self.row)
    }

    pub(super) fn auto_width_element_cell(self, element: UiElement) -> XamlSingleLineRowCell {
        XamlSingleLineRowCell::auto(self, element)
    }

    pub(super) fn fixed_width_element_cell(
        self,
        element: UiElement,
        width: f32,
    ) -> XamlSingleLineRowCell {
        XamlSingleLineRowCell::fixed_width(self, element, width)
    }

    pub(super) fn star_width_element_cell(
        self,
        element: UiElement,
        min_width: f32,
        weight: f32,
    ) -> XamlSingleLineRowCell {
        XamlSingleLineRowCell::star(self, element, min_width, weight)
    }

    pub(super) fn star_width_text_box_cell(self) -> XamlSingleLineRowCell {
        self.star_width_element_cell(UiElement::single_line_text_input(self.row), 0.0, 1.0)
    }

    pub(super) fn star_width_stretch_cell(self) -> XamlSingleLineRowCell {
        self.star_width_element_cell(
            UiElement::stretch_width_stretch_height(LayoutSize::new(0.0, self.row.height)),
            0.0,
            1.0,
        )
    }

    pub(super) fn fixed_width_stretch_cell(self, width: f32) -> XamlSingleLineRowCell {
        self.fixed_width_element_cell(
            UiElement::fixed_width_stretch_height(width, self.row),
            width,
        )
    }

    pub(super) fn show_fixed_width_cell(
        self,
        layout_ui: &mut RellUi,
        width: f32,
        add_contents: impl FnOnce(&mut Ui),
    ) {
        layout_ui
            .style(self.fixed_width_cell_style(width))
            .ui(add_contents);
    }

    pub(super) fn show_star_width_text_box_cell(
        self,
        layout_ui: &mut RellUi,
        add_contents: impl FnOnce(&mut Ui),
    ) {
        layout_ui
            .style(self.star_width_text_box_cell_style())
            .ui(add_contents);
    }

    pub(super) fn measure_auto_width_element(self, element: UiElement) -> MeasuredUiElement {
        self.row.measure_auto_width_element(element)
    }

    pub(super) fn measure_stretch_width_element(
        self,
        element: UiElement,
        available_width: f32,
    ) -> MeasuredUiElement {
        self.row
            .measure_stretch_width_element(element, available_width)
    }

    pub(super) fn measure_spacer(self, width: f32) -> super::xaml_layout_contracts::LayoutSize {
        self.row.measure_spacer(width)
    }
}

pub(super) fn xaml_auto_width_cell_style(
    row: SingleLineControlRowContract,
    element: UiElement,
) -> (MeasuredUiElement, LayoutSpec) {
    let measured = row.measure_auto_width_element(element);
    (measured, xaml_measured_fixed_width_cell_style(measured))
}

pub(super) fn xaml_shrinkable_auto_width_cell_style(
    row: SingleLineControlRowContract,
    element: UiElement,
) -> (MeasuredUiElement, LayoutSpec) {
    let measured = row.measure_auto_width_element(element);
    (
        measured,
        xaml_measured_shrinkable_width_cell_style(measured),
    )
}

pub(super) fn xaml_fixed_width_cell_style(
    row: SingleLineControlRowContract,
    width: f32,
) -> LayoutSpec {
    let fixed_element = UiElement::fixed_width_stretch_height(width, row);
    let measured = row.measure_fixed_width_element(fixed_element, width);
    xaml_measured_fixed_width_cell_style(measured)
}

pub(super) fn xaml_star_width_text_box_cell_style(row: SingleLineControlRowContract) -> LayoutSpec {
    xaml_star_width_cell_style(row, 0.0, 1.0)
}

pub(super) fn xaml_horizontal_auto_stack_style(gap: f32, align: VerticalAlignment) -> LayoutSpec {
    LayoutSpec {
        child_alignment: Some(align),
        ..LayoutSpec::columns(gap)
    }
}
pub(super) fn xaml_weighted_width_auto_height_vertical_stack_style(gap: f32) -> LayoutSpec {
    LayoutSpec {
        gap,
        ..LayoutSpec::new(Star(1.), Auto)
    }
}
pub(super) fn xaml_vertical_grow_root_style() -> LayoutSpec {
    LayoutSpec::new(Star(1.), Star(1.))
}
pub(super) fn xaml_template_root_style(axis: TemplateAxis) -> LayoutSpec {
    LayoutSpec {
        axis,
        ..xaml_vertical_grow_root_style()
    }
}
pub(super) fn xaml_template_auto_root_style(axis: TemplateAxis) -> LayoutSpec {
    LayoutSpec {
        axis,
        ..LayoutSpec::default()
    }
}
pub(super) fn xaml_template_child_style(
    parent: TemplateAxis,
    sizing: TemplateSizing,
    axis: Option<TemplateAxis>,
) -> LayoutSpec {
    let mut spec = xaml_template_auto_root_style(axis.unwrap_or(TemplateAxis::Rows));
    let (size, min, max) = match parent {
        TemplateAxis::Cols => (
            &mut spec.layout.width,
            &mut spec.layout.min_width,
            &mut spec.layout.max_width,
        ),
        TemplateAxis::Rows => (
            &mut spec.layout.height,
            &mut spec.layout.min_height,
            &mut spec.layout.max_height,
        ),
    };
    match sizing {
        TemplateSizing::Auto => {}
        TemplateSizing::Star(weight) => *size = Star(weight),
        TemplateSizing::FixedPx(px) => *size = Pixel(px),
        TemplateSizing::ClampPx {
            min: lo,
            ideal,
            max: hi,
        } => {
            *size = Pixel(ideal);
            *min = lo;
            *max = hi;
            spec.shrink = true
        }
    }
    spec
}
pub(super) fn xaml_template_gap_style(axis: TemplateAxis, size: f32) -> LayoutSpec {
    xaml_template_child_style(axis, TemplateSizing::FixedPx(size), None)
}
pub(super) fn xaml_overlay_host_style() -> LayoutSpec {
    xaml_vertical_grow_root_style().overlay()
}
pub(super) fn xaml_overlay_content_style() -> LayoutSpec {
    xaml_vertical_grow_root_style()
}
pub(super) fn xaml_bottom_overlay_style(h: f32) -> LayoutSpec {
    LayoutSpec {
        layout: ElementLayoutContract::new(Auto, Pixel(h))
            .with_alignment(HorizontalAlignment::Stretch, VerticalAlignment::Bottom),
        ..Default::default()
    }
}
pub(super) fn xaml_fixed_height_vertical_stack_style(h: f32, gap: f32) -> LayoutSpec {
    LayoutSpec {
        gap,
        ..LayoutSpec::new(Auto, Pixel(h))
    }
}
pub(super) fn xaml_shrinkable_fixed_height_block_style(h: f32) -> LayoutSpec {
    LayoutSpec {
        shrink: true,
        ..xaml_fixed_height_block_style(h)
    }
}
pub(super) fn xaml_vertical_root_style(h: f32) -> LayoutSpec {
    LayoutSpec::new(Auto, Pixel(h))
}
pub(super) fn xaml_vertical_auto_root_style() -> LayoutSpec {
    LayoutSpec::default()
}
pub(super) fn xaml_vertical_auto_section_style() -> LayoutSpec {
    LayoutSpec::default()
}
pub(super) fn xaml_auto_height_block_style() -> LayoutSpec {
    LayoutSpec::default()
}
pub(super) fn xaml_fixed_height_block_style(h: f32) -> LayoutSpec {
    LayoutSpec::new(Auto, Pixel(h))
}
pub(super) fn xaml_grow_block_style() -> LayoutSpec {
    xaml_vertical_grow_root_style()
}
pub(super) fn xaml_padded_style(mut style: LayoutSpec, p: eframe::egui::Margin) -> LayoutSpec {
    style.padding = Insets {
        left: p.left.into(),
        right: p.right.into(),
        top: p.top.into(),
        bottom: p.bottom.into(),
    };
    style
}
pub(super) fn xaml_fixed_size_flex_cell_style(w: f32, h: f32) -> LayoutSpec {
    LayoutSpec::new(Pixel(w), Pixel(h))
}
pub(super) fn xaml_centered_fixed_size_cell_style(w: f32, h: f32) -> LayoutSpec {
    let mut s = xaml_fixed_size_flex_cell_style(w, h);
    s.layout.horizontal_alignment = HorizontalAlignment::Center;
    s.layout.vertical_alignment = VerticalAlignment::Center;
    s
}
pub(super) fn xaml_fixed_width_stretch_height_flex_cell_style(w: f32) -> LayoutSpec {
    LayoutSpec::new(Pixel(w), Star(1.))
}
pub(super) fn xaml_weighted_width_stretch_height_cell_style(weight: f32) -> LayoutSpec {
    LayoutSpec::new(Star(weight), Star(1.))
}
pub(super) fn xaml_fixed_width_stretch_height_gap_style(w: f32) -> LayoutSpec {
    xaml_fixed_width_stretch_height_flex_cell_style(w)
}
pub(super) fn xaml_auto_height_row_style(gap: f32) -> LayoutSpec {
    xaml_horizontal_auto_stack_style(gap, VerticalAlignment::Center)
}
pub(super) fn xaml_fixed_width_auto_height_element_cell_style(
    element: UiElement,
    w: f32,
) -> LayoutSpec {
    let l = element.layout;
    LayoutSpec {
        layout: ElementLayoutContract::new(Pixel(w.max(l.min_width)), Auto)
            .with_min_size(l.min_width, l.min_height),
        ..Default::default()
    }
}
pub(super) fn xaml_star_width_auto_height_element_cell_style(element: UiElement) -> LayoutSpec {
    let l = element.layout;
    LayoutSpec {
        layout: ElementLayoutContract::new(Star(1.), Auto).with_min_size(l.min_width, l.min_height),
        ..Default::default()
    }
}
pub(super) fn xaml_fixed_height_row_style(
    row: SingleLineControlRowContract,
    gap: f32,
) -> LayoutSpec {
    LayoutSpec {
        layout: ElementLayoutContract::new(Auto, Pixel(row.height)),
        ..LayoutSpec::columns(gap)
    }
}
fn xaml_measured_fixed_width_cell_style(m: MeasuredUiElement) -> LayoutSpec {
    LayoutSpec::new(Pixel(m.size.width), Pixel(m.size.height))
}
fn xaml_measured_shrinkable_width_cell_style(m: MeasuredUiElement) -> LayoutSpec {
    LayoutSpec {
        shrink: true,
        ..xaml_measured_fixed_width_cell_style(m)
    }
}
pub(super) fn xaml_star_width_cell_style(
    row: SingleLineControlRowContract,
    min: f32,
    weight: f32,
) -> LayoutSpec {
    LayoutSpec {
        layout: ElementLayoutContract::new(Star(weight), Auto).with_min_size(min, row.height),
        ..Default::default()
    }
}
pub(super) fn xaml_flex_spacer_cell_style(row: SingleLineControlRowContract) -> LayoutSpec {
    xaml_star_width_cell_style(row, 0., 1.)
}
