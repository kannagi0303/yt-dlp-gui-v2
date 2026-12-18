//! Requested next-launch API is distinct from the adapter actually created.

use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum WgpuApi {
    Dx12,
    Vulkan,
    OpenGl,
    #[default]
    #[serde(other)]
    Auto,
}

impl WgpuApi {
    pub fn label(self) -> &'static str {
        match self {
            Self::Auto => "Auto",
            Self::Dx12 => "DirectX 12",
            Self::Vulkan => "Vulkan",
            Self::OpenGl => "OpenGL",
        }
    }

}

#[cfg(feature = "desktop")]
#[derive(Clone, Debug)]
pub struct RuntimeRendererInfo {
    pub api: String,
    pub gpu: String,
    pub is_wgpu: bool,
}
