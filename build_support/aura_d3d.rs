//! Windows GPUI renderer build hook. Only adapt the GLSL entry point and
//! coordinate space. The same Dev effect body is compiled by aura_shader.rs.
use naga::back::hlsl;
use std::{path::Path, process::Command};

pub fn compile(out: &Path, fxc: &Path) {
    const SOURCE: &str = "../../src/app/ui/main_tab_music_aura_fragment.glsl";
    println!("cargo:rerun-if-changed={SOURCE}");
    println!("cargo:rerun-if-changed=../../build_support/aura_d3d.rs");
    let original = std::fs::read_to_string(SOURCE).expect("read Dev Aura");
    let (_, rest) = original.split_once("uniform vec3 u_size_radius;").unwrap();
    let (uniforms, body) = rest.split_once("const float PI").unwrap();
    let uniforms = uniforms.replace("uniform ", "");
    let source = format!(
        "#version 450
layout(location=0) out vec4 out_color;
layout(set=0,binding=2,std140) uniform Aura {{
vec3 u_size_radius;
{uniforms}
vec4 surface;
}};
vec2 v_uv;
#define main aura_main
const float PI{body}
#undef main
void main() {{
    v_uv = (gl_FragCoord.xy - surface.xy) / u_size_radius.xy;
    v_uv.y = 1.0 - v_uv.y;
    aura_main();
    out_color *= surface.z;
}}"
    );
    let module = naga::front::glsl::Frontend::default()
        .parse(
            &naga::front::glsl::Options::from(naga::ShaderStage::Fragment),
            &source,
        )
        .expect("parse Aura GLSL");
    let info = naga::valid::Validator::new(
        naga::valid::ValidationFlags::all(),
        naga::valid::Capabilities::all(),
    )
    .validate(&module)
    .expect("validate Aura shader");
    let (_, block) = module
        .global_variables
        .iter()
        .find(|(_, v)| v.space == naga::AddressSpace::Uniform)
        .unwrap();
    let naga::TypeInner::Struct { members, span } = &module.types[block.ty].inner else {
        panic!("missing Aura uniforms")
    };
    assert_eq!(*span, 352);
    assert_eq!(members.len(), 22);
    for (index, member) in members.iter().enumerate() {
        assert_eq!(member.offset, index as u32 * 16);
    }
    let options = hlsl::Options {
        shader_model: hlsl::ShaderModel::V5_0,
        ..Default::default()
    };
    let mut code = String::new();
    let reflection = hlsl::Writer::new(&mut code, &options, &Default::default())
        .write(&module, &info, None)
        .expect("convert Aura to HLSL");
    let entry = reflection.entry_point_names[0]
        .as_ref()
        .expect("Aura fragment entry");
    let path = out.join("aura.hlsl");
    std::fs::write(&path, code).unwrap();
    let result = Command::new(fxc)
        .args(["/nologo", "/T", "ps_4_1", "/E", entry, "/O3", "/Fo"])
        .arg(out.join("aura.cso"))
        .arg(path)
        .output()
        .expect("compile Aura with Windows SDK");
    assert!(
        result.status.success(),
        "Aura shader compilation failed: {}",
        String::from_utf8_lossy(&result.stderr)
    );
}
