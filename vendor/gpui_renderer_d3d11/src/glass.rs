//! SunoLibrary extension for GPUI 0.3.0. Only the D3D11 backend knows the
//! paint packet layout. No private GPUI types or memory offsets are accessed.
use super::*;
use gpui::{Bounds, Pixels, Window, fill, hsla};
use windows::Win32::Graphics::Direct3D11::*;

#[derive(Clone, Copy)]
#[repr(u8)]
pub enum Glass {
    Card = 1,
    Control,
    Inset,
    Play,
    Player,
    Popup,
    Panel,
    Primary,
    Title,
    Field,
    CardFrost,
}

const BRUSH: f32 = 0.296875;
const BORDER: f32 = 0.734375;
const LIGHT_BORDER: f32 = 0.75;
const LIGHT_FLAG: u32 = 1 << 24;
impl Glass {
    pub fn light_popover_color() -> gpui::Hsla {
        hsla(0.59375, 0.234375, 0.953125, 178. / 255.)
    }

    pub fn popover_color() -> gpui::Hsla {
        hsla(0.59375, 0.234375, 0.08984375, 178. / 255.)
    }

    pub fn paint(self, bounds: Bounds<Pixels>, radius: f32, window: &mut Window) {
        self.paint_themed(bounds, radius, window, false);
    }

    pub fn paint_themed(
        self,
        bounds: Bounds<Pixels>,
        radius: f32,
        window: &mut Window,
        light: bool,
    ) {
        // A borderless rectangular PaintQuad stays a single ordered command.
        // Rounded GPUI fills are otherwise split into strips before batching.
        let pos = window.mouse_position() - bounds.origin;
        let coord = |v: Pixels, extent: Pixels| {
            ((f32::from(v) + 32.) / (f32::from(extent) + 64.)).clamp(0., 1.)
        };
        let mut packet = fill(
            bounds,
            hsla(
                BRUSH,
                coord(pos.x, bounds.size.width),
                coord(pos.y, bounds.size.height),
                window.scale_factor() / 16.,
            ),
        );
        packet.border_color = hsla(
            if light { LIGHT_BORDER } else { BORDER },
            self as u8 as f32 / 16.,
            radius / 256.,
            1.,
        );
        window.paint_quad(packet);
    }
}

impl From<u32> for BatchParams {
    fn from(start_index: u32) -> Self {
        Self {
            start_index,
            ..Default::default()
        }
    }
}

#[derive(Clone, Copy, PartialEq)]
enum Layer {
    Content,
    Controls,
    Player,
    Popup,
}

struct Surface {
    index: usize,
    layer: Layer,
    params: BatchParams,
    reuse_popup: bool,
}
pub(super) struct Frame {
    pub(super) first: usize,
    surfaces: Vec<Surface>,
    target_desc: std::cell::OnceCell<D3D11_TEXTURE2D_DESC>,
}

impl Frame {
    pub(super) fn new(quads: &[Quad]) -> Self {
        let mut surfaces = Vec::new();
        let mut controls = Vec::new();
        let mut dpi = 1.;
        let mut popup = None;
        let popover = Glass::popover_color();
        let day = Glass::light_popover_color();
        for (index, q) in quads.iter().enumerate() {
            let Some(color) = q.background.as_solid() else {
                continue;
            };
            let (kind, radius, layer) = if (q.border_color.h == BORDER
                || q.border_color.h == LIGHT_BORDER)
                && color.h == BRUSH
                && (1.0..=Glass::CardFrost as u8 as f32).contains(&(q.border_color.s * 16.))
            {
                dpi = (color.a * 16. / q.border_color.a.max(0.00001)).clamp(0.25, 16.);
                let kind = (q.border_color.s * 16.).round() as u32;
                let layer = match kind {
                    1 | 7 | 9 => Layer::Content,
                    5 => Layer::Player,
                    6 => Layer::Popup,
                    _ => Layer::Controls,
                };
                if kind == Glass::Control as u32 || kind == Glass::Primary as u32 {
                    controls.push(index);
                }
                let flags = if q.border_color.h == LIGHT_BORDER {
                    LIGHT_FLAG
                } else {
                    0
                };
                (kind | flags, q.border_color.l * 256., layer)
            } else if color.h == popover.h
                && color.s == popover.s
                && (color.l == popover.l || color.l == day.l)
            {
                let flags = if color.l == day.l { LIGHT_FLAG } else { 0 };
                // GPUI clears the radius on the rectangular interior. The
                // masked edge strips retain the radius used by its shadow ring.
                (
                    Glass::Popup as u32 | flags,
                    q.corner_radii.top_left.0 / dpi,
                    Layer::Popup,
                )
            } else {
                continue;
            };
            let reuse_popup = layer == Layer::Popup && popup == Some(q.bounds);
            if layer == Layer::Popup {
                popup = Some(q.bounds);
            }
            surfaces.push(Surface {
                index,
                layer,
                reuse_popup,
                params: BatchParams {
                    start_index: index as u32,
                    _padding: [kind, radius.to_bits(), dpi.to_bits()],
                },
            });
        }
        // GPUI can submit the interior before the rounded strips. Resolve the
        // radius once per popup snapshot, without scanning frames with no menus.
        if popup.is_some() {
            for group in surfaces.chunk_by_mut(|a, b| a.layer == Layer::Popup && b.reuse_popup) {
                if group.len() < 2 {
                    continue;
                }
                if let Some(radius) = group.iter().map(|s| s.params._padding[1]).find(|r| *r != 0) {
                    for surface in group {
                        surface.params._padding[1] = radius;
                    }
                }
            }
        }
        // Evaluate both directions from the same layout, never a recursive
        // framebuffer read. One byte of reflected light per horizontal edge.
        for surface in &mut surfaces {
            if surface.layer != Layer::Controls {
                continue;
            }
            let [kind, _, scale] = surface.params._padding;
            let kind = kind & 255;
            if kind != Glass::Control as u32 && kind != Glass::Primary as u32 {
                continue;
            }
            let rect = quads[surface.index].bounds;
            let mut left = 0u32;
            let mut right = 0u32;
            for &other in &controls {
                let peer = quads[other].bounds;
                if peer.top() >= rect.bottom() || peer.bottom() <= rect.top() {
                    continue;
                }
                let strength = |gap: f32| {
                    ((1. - gap / (24. * f32::from_bits(scale)))
                        .clamp(0., 1.)
                        .powi(2)
                        * 255.) as u32
                };
                if peer.right() <= rect.left() {
                    left = left.max(strength(rect.left().0 - peer.right().0));
                }
                if peer.left() >= rect.right() {
                    right = right.max(strength(peer.left().0 - rect.right().0));
                }
            }
            surface.params._padding[0] |= (left << 8) | (right << 16);
        }
        Self {
            first: surfaces.first().map_or(quads.len(), |s| s.index),
            surfaces,
            target_desc: Default::default(),
        }
    }
}

#[derive(Default)]
pub(super) struct Textures {
    scratch: Option<Snapshot>,
    player: Option<Snapshot>,
    title: Option<Snapshot>,
    popup: Option<Snapshot>,
}
struct Snapshot {
    texture: ID3D11Texture2D,
    srv: Option<ID3D11ShaderResourceView>,
    width: u32,
    height: u32,
}

impl D3D11Renderer {
    pub(super) fn draw_with_glass(
        &mut self,
        quads: &[Quad],
        range: std::ops::Range<usize>,
        frame: &Frame,
    ) -> Result<()> {
        let mut first = range.start;
        let start = frame.surfaces.partition_point(|s| s.index < range.start);
        for surface in &frame.surfaces[start..] {
            let index = surface.index;
            if index >= range.end {
                break;
            }
            self.draw_with_aura(quads, first..index)?;
            first = index + 1;
            // Sample at the surface's own draw position. For the player this
            // includes the queue below it, before its local Aura and controls.
            self.draw_glass(&quads[index], surface, frame)?;
        }
        self.draw_with_aura(quads, first..range.end)
    }

    fn draw_glass(&mut self, q: &Quad, surface: &Surface, frame: &Frame) -> Result<()> {
        let devices = self.devices.as_ref().context("devices missing")?;
        let ctx = &devices.device_context;
        let res = self.resources.as_mut().context("resources missing")?;
        let target = res.render_target.as_ref().context("target missing")?;
        let kind = (surface.params._padding[0] & 255) as u8;
        let blur = matches!(kind, 5 | 6 | 9);
        let slot = match kind {
            5 => &mut res.glass.player,
            6 => &mut res.glass.popup,
            9 => &mut res.glass.title,
            _ => &mut res.glass.scratch,
        };
        // SAFETY: all resources are owned by this renderer and immediate
        // context. Source box is clipped to the swap chain and destination
        // is at least that large. The SRV is unbound by draw_range_with_texture.
        let mut desc = *frame.target_desc.get_or_init(|| {
            let mut desc = D3D11_TEXTURE2D_DESC::default();
            unsafe { target.GetDesc(&mut desc) };
            desc
        });
        let clip = if blur {
            q.bounds
        } else {
            q.bounds.intersect(&q.content_mask.bounds)
        };
        let region = D3D11_BOX {
            left: clip.left().0.floor().max(0.) as u32,
            top: clip.top().0.floor().max(0.) as u32,
            right: (clip.right().0.ceil() as u32).min(desc.Width),
            bottom: (clip.bottom().0.ceil() as u32).min(desc.Height),
            front: 0,
            back: 1,
        };
        if region.right <= region.left || region.bottom <= region.top {
            return Ok(());
        }
        let width = region.right - region.left;
        let height = region.bottom - region.top;
        if slot.as_ref().is_none_or(|s| {
            if blur {
                (s.width, s.height) != (width, height)
            } else {
                s.width < width || s.height < height
            }
        }) {
            desc.Width = if blur {
                width
            } else {
                width.max(slot.as_ref().map_or(0, |s| s.width))
            };
            desc.Height = if blur {
                height
            } else {
                height.max(slot.as_ref().map_or(0, |s| s.height))
            };
            // glass_fragment samples LOD 0..5. Avoid generating smaller levels.
            desc.MipLevels = if blur {
                1 + width.max(height).ilog2().min(5)
            } else {
                1
            };
            desc.BindFlags = (D3D11_BIND_SHADER_RESOURCE.0 | D3D11_BIND_RENDER_TARGET.0) as u32;
            desc.MiscFlags = if blur {
                D3D11_RESOURCE_MISC_GENERATE_MIPS.0 as u32
            } else {
                0
            };
            let mut output = None;
            let mut srv = None;
            unsafe {
                devices
                    .device
                    .CreateTexture2D(&desc, None, Some(&mut output))?;
            }
            let texture = output.context("glass texture missing")?;
            unsafe {
                devices
                    .device
                    .CreateShaderResourceView(&texture, None, Some(&mut srv))?;
            }
            *slot = Some(Snapshot {
                texture,
                srv,
                width: desc.Width,
                height: desc.Height,
            });
        }
        let snap = slot.as_ref().context("glass texture missing")?;
        if !surface.reuse_popup {
            unsafe {
                ctx.CopySubresourceRegion(&snap.texture, 0, 0, 0, 0, target, 0, Some(&region));
                if blur {
                    ctx.GenerateMips(snap.srv.as_ref().context("glass SRV missing")?)
                }
            }
        }
        self.pipelines.quad_pipeline.draw_range_with_texture(
            ctx,
            slice::from_ref(&snap.srv),
            self.globals
                .batch_params_buffer
                .as_ref()
                .context("batch params missing")?,
            slice::from_ref(&self.globals.sampler),
            surface.params,
            1,
        )
    }
}
