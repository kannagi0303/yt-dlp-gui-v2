//! Glass progress for fields, queue cards and media tracks.
use super::super::material;
use gpui::{
    App, Background, ElementId, Pixels, Rgba, Window, div, linear_color_stop, linear_gradient,
    prelude::*, px, relative, rgb, rgba,
};
use gpui_base::{Progress as BaseProgress, ProgressIndicator};
use gpui_component::ActiveTheme;

fn wash(top: Rgba, bottom: Rgba) -> Background {
    linear_gradient(
        180.,
        linear_color_stop(top, 0.),
        linear_color_stop(bottom, 1.),
    )
}

// Sliders retain their own hit area, ranges and thumb. Only the track material
// changes. Preserve the alpha of buffered and selected ranges.
pub fn rail(glass: bool, light: Rgba) -> Background {
    if glass {
        wash(rgba(0xf1f6ff4a), rgba(0xd7e2ed22))
    } else {
        light.into()
    }
}

pub fn segment(glass: bool, color: Rgba) -> Background {
    if glass {
        wash(color.blend(rgba(0xffffff52)), color.opacity(0.78))
    } else {
        color.into()
    }
}

#[derive(IntoElement)]
pub struct Progress {
    id: ElementId,
    fraction: f32,
    radius: Pixels,
}

impl Progress {
    /// Transfer and post-process values are percentages, including values below 1%.
    pub fn percent(id: impl Into<ElementId>, percent: f32) -> Option<Self> {
        Self::ratio(id, percent / 100.)
    }

    /// Music download and cache state already supplies a fraction.
    pub fn ratio(id: impl Into<ElementId>, fraction: f32) -> Option<Self> {
        (fraction.is_finite() && fraction > 0.).then(|| Self {
            id: id.into(),
            fraction: fraction.min(1.),
            radius: px(0.),
        })
    }

    pub fn rounded(mut self, radius: Pixels) -> Self {
        self.radius = radius;
        self
    }
}

impl RenderOnce for Progress {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let theme = cx.theme();
        // Tint the host's frost. Keep the rim and text separate from the fill.
        let (top, bottom, edge) = if theme.is_dark() {
            let ice = rgb(0x76bdff);
            let tint = theme.selection.to_rgb().blend(ice.opacity(0.42));
            (tint.opacity(0.58), tint.opacity(0.25), ice.opacity(0.62))
        } else {
            let blue = rgb(0x005ce6);
            let tint = theme.selection.to_rgb().blend(blue.opacity(0.35));
            (tint.opacity(0.22), tint.opacity(0.42), blue.opacity(0.46))
        };
        // Clip the tint to the exact fraction. A narrow sliver still follows
        // the card's left corners, even when it is narrower than their diameter.
        let tint = div()
            .size_full()
            .min_w(self.radius * 2.)
            .rounded(self.radius)
            .bg(if material::glass_enabled(cx) {
                wash(top, bottom)
            } else {
                edge.opacity(0.45).into()
            })
            .when(self.fraction < 1., |d| {
                d.border_r(px(material::BUTTON_STROKE)).border_color(edge)
            });
        let fill = ProgressIndicator::new()
            .absolute()
            .top_0()
            .left_0()
            .h_full()
            .w(relative(self.fraction))
            .overflow_hidden()
            .child(tint);
        BaseProgress::new(self.id)
            .value(self.fraction * 100.)
            .absolute()
            .inset_0()
            .child(fill)
    }
}
