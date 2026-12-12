//! The immediate-mode controls declare RELL branches and measure their intrinsic
//! content during a pass. The viewport submits all branches together. egui's
//! discard pass applies changed allocations before presenting the frame.
use eframe::egui::{self, Context, Id, Rect, Ui, UiBuilder, Vec2};
use egui_rell::{
    ElementLayoutContract, HorizontalAlignment, Insets,
    LayoutLength::{self, *},
    UiElement, VerticalAlignment, block, cols, rows,
    template::TemplateAxis,
};
use std::{collections::HashMap, sync::Arc};

#[derive(Clone, Copy, Debug, PartialEq)]
pub(super) struct LayoutSpec {
    pub layout: ElementLayoutContract,
    pub axis: TemplateAxis,
    pub padding: Insets,
    pub gap: f32,
    pub shrink: bool,
    pub scroll: bool,
    pub initial_offset: f32,
    pub reveal: bool,
    pub layered: bool,
    pub child_alignment: Option<VerticalAlignment>,
    pub align_content: Option<(HorizontalAlignment, VerticalAlignment, f32)>,
}
impl Default for LayoutSpec {
    fn default() -> Self {
        Self {
            layout: Default::default(),
            axis: TemplateAxis::Rows,
            padding: Default::default(),
            gap: 0.,
            shrink: false,
            scroll: false,
            initial_offset: 0.,
            reveal: false,
            layered: false,
            child_alignment: None,
            align_content: None,
        }
    }
}
impl LayoutSpec {
    pub fn new(w: LayoutLength, h: LayoutLength) -> Self {
        Self {
            layout: ElementLayoutContract::new(w, h),
            ..Default::default()
        }
    }
    pub fn columns(gap: f32) -> Self {
        Self {
            axis: TemplateAxis::Cols,
            gap,
            ..Default::default()
        }
    }
    pub fn overlay(mut self) -> Self {
        self.layered = true;
        self
    }
    pub fn badge(size: f32, inset: f32) -> Self {
        Self {
            padding: Insets {
                left: inset,
                top: inset,
                ..Default::default()
            },
            ..Self::new(Pixel(size + inset), Pixel(size + inset))
        }
    }
    fn wrap(self, node: Element) -> Element {
        let node = if self.reveal {
            node.scroll_into_view(egui::Align::Center)
        } else {
            node
        };
        let node = node.with_layout(self.layout).padding(self.padding);
        if self.shrink {
            node.shrink_to_fit()
        } else {
            node
        }
    }
    fn branch(
        self,
        id: Id,
        children: Vec<Element>,
        border: bool,
        ui: &Ui,
        previous: &Slots,
    ) -> Element {
        let mut node = if self.layered {
            let mut it = children.into_iter();
            UiElement::overlay(it.next().expect("overlay base"), it)
        } else {
            match self.axis {
                TemplateAxis::Rows => rows(children),
                TemplateAxis::Cols => cols(children),
            }
            .gap(self.gap)
        };
        if self.scroll {
            // RELL draws the rail inside the viewport. Reserve space on the
            // content only when it overflows, keeping the full empty-list width.
            let viewport = id.with("scroll-viewport");
            let content = id.with("scroll-content");
            if let (Some(view), Some(body)) = (previous.get(&viewport), previous.get(&content))
                && body.rect.height() > view.rect.height()
            {
                let scroll = ui.spacing().scroll;
                node = node.padding(Insets {
                    right: scroll.bar_width + scroll.bar_inner_margin,
                    ..Default::default()
                });
            }
            node = UiElement::vertical_scroll(id, node.decorate(Role(content, Vec2::ZERO)))
                .initial_scroll_offset(self.initial_offset)
                .decorate(Role(viewport, Vec2::ZERO));
            let ctx = ui.ctx();
            let scope = key(ctx);
            ctx.data_mut(|data| {
                data.get_temp_mut_or_default::<Pass>(scope)
                    .scroll_ids
                    .push(id)
            });
        }
        if border {
            node = node.decorate(Role(id, Vec2::ZERO));
        }
        self.wrap(node)
    }
}

#[derive(Clone, Copy)]
pub(super) struct Role(pub Id, pub Vec2);
type Element = UiElement<Role>;
#[derive(Clone, Copy, PartialEq)]
pub(super) struct Bounds {
    pub rect: Rect,
    pub clip: Rect,
}
type Slots = HashMap<Id, Bounds>;
#[derive(Clone, Default)]
struct Pass {
    slots: Arc<Slots>,
    title: Option<Element>,
    page: Option<Element>,
    dialogs: Vec<Element>,
    scroll_ids: Vec<Id>,
}

fn key(ctx: &Context) -> Id {
    Id::unique(("v2-rell", ctx.viewport_id()))
}
fn slots(ctx: &Context) -> Arc<Slots> {
    let id = key(ctx);
    ctx.data_mut(|d| d.get_temp_mut_or_default::<Pass>(id).slots.clone())
}

pub(super) const CONTENT_MARGIN: egui::Margin = egui::Margin {
    left: 8,
    right: 8,
    top: 4,
    bottom: 6,
};
enum Surface {
    Title,
    Page,
    Dialog,
}
/// A movable native dialog supplies its origin. Its controls still use the viewport tree.
fn submit_dialog(ctx: &Context, rect: Rect, node: Element) {
    let id = key(ctx);
    let origin = ctx.content_rect().min;
    let padding = Insets {
        left: (rect.left() - origin.x).max(0.),
        top: (rect.top() - origin.y).max(0.),
        ..Default::default()
    };
    let layer = rows([node])
        .padding(padding)
        .width(Pixel(rect.width() + padding.left));
    ctx.data_mut(|d| d.get_temp_mut_or_default::<Pass>(id).dialogs.push(layer));
}
pub(super) fn finish(ui: &mut Ui) {
    let ctx = ui.ctx().clone();
    let id = key(&ctx);
    let pass = ctx.data_mut(|d| std::mem::take(d.get_temp_mut_or_default::<Pass>(id)));
    let margin = CONTENT_MARGIN;
    let content = rows(pass.page).height(Star(1.)).padding(Insets {
        top: margin.top.into(),
        left: margin.left.into(),
        right: margin.right.into(),
        bottom: margin.bottom.into(),
    });
    let base = rows(pass.title.into_iter().chain([content]))
        .gap(ui.spacing().item_spacing.y)
        .height(Star(1.));
    let root = if pass.dialogs.is_empty() {
        base
    } else {
        UiElement::overlay(base, pass.dialogs)
    };
    let mut next = Slots::with_capacity(pass.slots.len());
    let mut host = ui.new_child(
        UiBuilder::new()
            .max_rect(ctx.content_rect())
            .layout(egui::Layout::top_down(egui::Align::Min)),
    );
    egui_rell::show(
        &mut host,
        &root,
        |role, _| role.1,
        |role, slot| {
            next.insert(
                role.0,
                Bounds {
                    rect: slot.rect(),
                    clip: slot.painter().clip_rect(),
                },
            );
        },
    )
    .expect("one RELL layout per viewport with unique scroll IDs");
    if next != *pass.slots {
        // Wheel and thumb movements translate existing slots every frame.
        // Present those updates on the next repaint, without a second layout pass.
        let scrolling = pass.scroll_ids.iter().any(|id| {
            let content = id.with("scroll-content");
            let view = id.with("scroll-viewport");
            let offset = |slots: &Slots| -> Option<f32> {
                Some(slots.get(&view)?.rect.top() - slots.get(&content)?.rect.top())
            };
            matches!((offset(&pass.slots),offset(&next)),(Some(a),Some(b)) if a!=b)
        });
        if !scrolling {
            ctx.request_discard("RELL allocation changed");
        }
        ctx.request_repaint();
    }
    ctx.data_mut(|d| d.get_temp_mut_or_default::<Pass>(id).slots = Arc::new(next));
}

pub(super) struct Region<'a> {
    ui: &'a mut Ui,
    id: Id,
    width: f32,
    height: Option<f32>,
    style: LayoutSpec,
    surface: Surface,
}
pub(super) fn region(ui: &mut Ui, id: Id) -> Region<'_> {
    Region {
        width: ui.available_width(),
        height: None,
        id,
        ui,
        style: Default::default(),
        surface: Surface::Page,
    }
}
impl Region<'_> {
    pub fn titlebar(mut self) -> Self {
        self.surface = Surface::Title;
        self
    }
    pub fn dialog(mut self) -> Self {
        self.surface = Surface::Dialog;
        self
    }
    pub fn reserve_width(mut self, width: f32) -> Self {
        self.width = width;
        self
    }
    pub fn reserve_height(mut self, height: f32) -> Self {
        self.height = Some(height);
        self
    }
    pub fn style(mut self, s: LayoutSpec) -> Self {
        self.style = s;
        self
    }
    pub fn show(self, build: impl FnOnce(&mut RellUi)) {
        let previous = slots(self.ui.ctx());
        let start = self.ui.available_rect_before_wrap().min;
        let height = self
            .height
            .or_else(|| previous.get(&self.id).map(|b| b.rect.height()))
            .unwrap_or_default();
        let rect = Rect::from_min_size(start, egui::vec2(self.width, height));
        let mut tree = RellUi {
            ui: self.ui,
            id: self.id,
            rect,
            children: vec![],
            previous,
            align: self.style.child_alignment,
        };
        build(&mut tree);
        let mut node = self
            .style
            .branch(self.id, tree.children, false, tree.ui, &tree.previous);
        if self.height.is_none() {
            node = node.decorate(Role(self.id, Vec2::ZERO));
        }
        let ctx = self.ui.ctx();
        let scope = key(ctx);
        match self.surface {
            Surface::Dialog => submit_dialog(ctx, rect, node),
            Surface::Title => {
                ctx.data_mut(|d| d.get_temp_mut_or_default::<Pass>(scope).title = Some(node))
            }
            Surface::Page => ctx.data_mut(|d| {
                d.get_temp_mut_or_default::<Pass>(scope).page = Some(node.height(Star(1.)))
            }),
        }
        self.ui.advance_cursor_after_rect(rect);
    }
}
pub(super) struct RellUi<'a> {
    ui: &'a mut Ui,
    id: Id,
    rect: Rect,
    children: Vec<Element>,
    previous: Arc<Slots>,
    align: Option<VerticalAlignment>,
}
impl<'a> RellUi<'a> {
    pub fn rect(&self) -> Rect {
        self.rect
    }
    pub fn egui_ui(&self) -> &Ui {
        self.ui
    }
    pub fn current_id(&self) -> Id {
        self.id
    }
    pub fn style(&mut self, s: LayoutSpec) -> Child<'_, 'a> {
        let id = self.id.with(self.children.len());
        self.id(id).style(s)
    }
    pub fn id(&mut self, id: Id) -> Child<'_, 'a> {
        Child {
            parent: self,
            id,
            s: Default::default(),
        }
    }
}
pub(super) struct Child<'b, 'a> {
    parent: &'b mut RellUi<'a>,
    id: Id,
    s: LayoutSpec,
}
impl Child<'_, '_> {
    pub fn style(mut self, mut s: LayoutSpec) -> Self {
        if let Some(align) = self.parent.align
            && s.layout.vertical_alignment == VerticalAlignment::Stretch
        {
            s.layout.vertical_alignment = align;
        }
        self.s = s;
        self
    }
    pub fn add(self, build: impl FnOnce(&mut RellUi)) {
        self.group(false, build)
    }
    pub fn add_with_border(self, build: impl FnOnce(&mut RellUi)) {
        self.group(true, build)
    }
    fn group(self, border: bool, build: impl FnOnce(&mut RellUi)) {
        let Self { parent, id, mut s } = self;
        let mut rect = parent.rect;
        if border {
            let stroke = parent.ui.style().noninteractive().bg_stroke.width;
            s.padding.left += stroke;
            s.padding.right += stroke;
            s.padding.top += stroke;
            s.padding.bottom += stroke;
            rect = Rect::NOTHING;
            if let Some(b) = parent.previous.get(&id) {
                rect = b.rect;
                let frame = parent.ui.style().noninteractive();
                parent.ui.painter_at(b.clip).rect(
                    rect,
                    frame.corner_radius,
                    egui::Color32::TRANSPARENT,
                    frame.bg_stroke,
                    egui::StrokeKind::Inside,
                );
            }
        }
        let mut child = RellUi {
            ui: parent.ui,
            id,
            rect,
            children: vec![],
            previous: parent.previous.clone(),
            align: s.child_alignment,
        };
        build(&mut child);
        parent
            .children
            .push(s.branch(id, child.children, border, child.ui, &child.previous));
    }
    pub fn ui(self, paint: impl FnOnce(&mut Ui)) {
        let Self { parent, id, s } = self;
        let cached = parent.previous.get(&id);
        let mut rect = parent.ui.available_rect_before_wrap();
        if let Pixel(w) = s.layout.width {
            rect.set_width(w);
        }
        if let Pixel(h) = s.layout.height {
            rect.set_height(h);
        }
        let mut builder = UiBuilder::new()
            .scope_id(id)
            .layout(egui::Layout::top_down(egui::Align::Min));
        if let Some(b) = cached {
            rect = b.rect;
        } else {
            builder = builder.invisible();
        }
        let mut leaf = parent.ui.new_child(builder.max_rect(rect));
        if let Some(b) = cached {
            leaf.shrink_clip_rect(b.clip);
        }
        paint(&mut leaf);
        let mut measured = leaf.min_size();
        let mut node = if let Some((h, v, width)) = s.align_content {
            if width > 0.0 {
                measured.x = width;
            }
            let h = if h == HorizontalAlignment::Left {
                HorizontalAlignment::Stretch
            } else {
                h
            };
            block(Role(id, measured)).content_alignment(h, v)
        } else {
            block(Role(id, measured))
        };
        node = s.wrap(node);
        parent.children.push(node);
    }
}
