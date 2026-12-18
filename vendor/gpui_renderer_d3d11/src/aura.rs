//! Local v2 patch. Like Sunohozen's glass extension, a borderless GPUI
//! quad carries an ordered draw request. GPUI still owns clipping and depth.
use super::*;
use gpui::{Bounds, Pixels, Window, fill, hsla};
use std::{
    collections::BTreeMap,
    sync::{Mutex, atomic::AtomicU32},
};

const BRUSH: f32 = 0.296875;
const BORDER: f32 = 0.734375;
const AURA: f32 = 0.953125;
const ID_SCALE: f32 = 16777216.;
type Uniforms = [u8; 336];
static LAYERS: Mutex<BTreeMap<u32, Uniforms>> = Mutex::new(BTreeMap::new());

/// One persistent slot per window and layer. Never share a slot between
/// player and window draws, even if both use the same music snapshot.
#[derive(Clone)]
pub struct AuraLayer(Arc<Slot>);
struct Slot(u32);
impl Drop for Slot {
    fn drop(&mut self) {
        LAYERS.lock().unwrap().remove(&self.0);
    }
}

impl Default for AuraLayer {
    fn default() -> Self {
        static NEXT: AtomicU32 = AtomicU32::new(0);
        let mut slots = LAYERS.lock().unwrap();
        loop {
            let id = NEXT.fetch_add(1, Ordering::Relaxed) & 0xffffff;
            if let std::collections::btree_map::Entry::Vacant(entry) = slots.entry(id) {
                entry.insert([0; 336]);
                return Self(Arc::new(Slot(id)));
            }
        }
    }
}

impl AuraLayer {
    pub fn paint(&self, bounds: Bounds<Pixels>, uniforms: Uniforms, window: &mut Window) {
        let id = self.0.0;
        LAYERS.lock().unwrap().insert(id, uniforms);
        // Fractional alpha keeps this draw out of the opaque prepass.
        let mut packet = fill(bounds, hsla(BRUSH, AURA, id as f32 / ID_SCALE, 0.5));
        packet.border_color = hsla(BORDER, AURA, 0., 1.);
        window.paint_quad(packet);
    }
}

pub(super) struct Pipeline {
    fragment: ID3D11PixelShader,
    blend: ID3D11BlendState,
    uniforms: Option<ID3D11Buffer>,
}

impl Pipeline {
    pub(super) fn new(device: &ID3D11Device) -> Result<Self> {
        Ok(Self {
            fragment: create_fragment_shader(
                device,
                include_bytes!(concat!(env!("OUT_DIR"), "/aura.cso")),
            )?,
            blend: create_color_blend_state(device, D3D11_BLEND_ONE)?,
            uniforms: create_constant_buffer::<[u8; 352]>(device)?,
        })
    }
}

impl D3D11Renderer {
    pub(super) fn draw_with_aura(&mut self, quads: &[Quad], range: Range<usize>) -> Result<()> {
        let mut cursor = range.start;
        for index in range.clone() {
            let quad = &quads[index];
            if quad.border_color.h != BORDER || quad.border_color.s != AURA {
                continue;
            }
            let Some(color) = quad.background.as_solid() else {
                continue;
            };
            if color.h != BRUSH || color.s != AURA {
                continue;
            }
            self.draw_quads(cursor, index - cursor)?;
            cursor = index + 1;
            let id = (color.l * ID_SCALE).round() as u32;
            let data = LAYERS.lock().unwrap().get(&id).copied();
            if let Some(data) = data {
                self.draw_aura(index as u32, quad, color.a * 2., data)?;
            }
        }
        self.draw_quads(cursor, range.end - cursor)
    }

    fn draw_aura(&self, index: u32, quad: &Quad, opacity: f32, data: Uniforms) -> Result<()> {
        let ctx = &self
            .devices
            .as_ref()
            .context("devices missing")?
            .device_context;
        let pipeline = &self.pipelines.aura;
        let base = &self.pipelines.quad_pipeline;
        base.ensure_range(index, 1)?;
        update_batch_start(
            ctx,
            self.globals
                .batch_params_buffer
                .as_ref()
                .context("missing batch buffer")?,
            index,
        )?;
        let mut bytes = [0u8; 352];
        bytes[..336].copy_from_slice(&data);
        let bounds = quad.bounds;
        // Match GPUI's snapped device-pixel bounds, including a clipped viewport.
        bytes[..4].copy_from_slice(&bounds.size.width.0.to_le_bytes());
        bytes[4..8].copy_from_slice(&bounds.size.height.0.to_le_bytes());
        bytes[336..340].copy_from_slice(&bounds.origin.x.0.to_le_bytes());
        bytes[340..344].copy_from_slice(&bounds.origin.y.0.to_le_bytes());
        bytes[344..348].copy_from_slice(&opacity.to_le_bytes());
        update_buffer(
            ctx,
            pipeline
                .uniforms
                .as_ref()
                .context("missing Aura uniforms")?,
            &bytes,
        )?;
        set_pipeline_state(
            ctx,
            slice::from_ref(&base.instances.view),
            D3D_PRIMITIVE_TOPOLOGY_TRIANGLESTRIP,
            &base.vertex,
            &pipeline.fragment,
            &pipeline.blend,
            &base.depth_stencil_state,
        );
        // SAFETY: same validated instance range, quad vertex and depth state as
        // draw_quads. b2 is private to Aura and released after this draw.
        unsafe {
            ctx.PSSetConstantBuffers(2, Some(slice::from_ref(&pipeline.uniforms)));
            ctx.DrawInstanced(4, 1, 0, 0);
            ctx.PSSetConstantBuffers(2, Some(&[None]));
        }
        Ok(())
    }
}
