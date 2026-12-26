use crate::defaults;
use crate::download_container::default_download_container_extension;
use crate::format_solver::{
    self as solver, FilterField, FormatOption, FormatPickerFilters, FormatPickerKind, MediaKind,
};
use serde::{Deserialize, Serialize};

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Picker {
    audio: bool,
    formats: Vec<Candidate>,
    #[serde(default)]
    active: String,
    #[serde(default)]
    current_audio: String,
    #[serde(default)]
    current_video_ext: String,
    #[serde(default)]
    audio_exts: std::collections::BTreeMap<String, String>,
    #[serde(default)]
    audio_options: Vec<String>,
    #[serde(default)]
    filters: FormatPickerFilters,
}

#[derive(Deserialize)]
#[serde(tag = "action", rename_all = "camelCase")]
enum Request {
    Defaults {
        formats: Vec<defaults::PageFormat>,
    },
    Init(Picker),
    Filter {
        field: FilterField,
        value: String,
        #[serde(flatten)]
        picker: Picker,
    },
    Row {
        id: String,
        #[serde(flatten)]
        picker: Picker,
    },
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Candidate {
    id: String,
    kind: String,
    #[serde(default)]
    ext: String,
    #[serde(default)]
    resolution: String,
    #[serde(default)]
    dynamic_range: String,
    #[serde(default)]
    fps: String,
    #[serde(default)]
    codec: String,
    #[serde(default)]
    language: String,
    #[serde(default)]
    sample_rate: String,
}

pub(super) fn new_option(id: &str, kind: &str) -> Result<FormatOption, &'static str> {
    if id.trim().is_empty() {
        return Err("Missing format id");
    }
    let kind = match kind {
        "video" => MediaKind::Video,
        "audio" => MediaKind::Audio,
        "muxed" => MediaKind::Muxed,
        _ => return Err("Unknown format kind"),
    };
    Ok(FormatOption::new(id, "", kind))
}

impl Candidate {
    fn into_option(self) -> Result<FormatOption, &'static str> {
        let mut option = new_option(&self.id, &self.kind)?;
        option.ext = self.ext;
        option.resolution = self.resolution;
        option.dynamic_range = self.dynamic_range;
        option.fps = self.fps;
        option.codec = self.codec;
        option.language = self.language;
        option.sample_rate = self.sample_rate;
        Ok(option)
    }
}

#[derive(Serialize)]
struct Stage {
    field: FilterField,
    values: Vec<String>,
    compatible: Vec<String>,
    selected: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct Reply {
    filters: FormatPickerFilters,
    selected: String,
    matches: Vec<String>,
    stages: Vec<Stage>,
    audio: Option<String>,
    default_output: Option<String>,
}

pub fn solve(input: &[u8], output: &mut Vec<u8>) -> Result<(), &'static str> {
    let request: Request = serde_json::from_slice(input).map_err(|_| "Invalid format request")?;
    let (request, filter) = match request {
        Request::Defaults { formats } => return defaults::solve(formats, output),
        Request::Init(picker) => (picker, None),
        Request::Filter {
            field,
            value,
            picker,
        } => (picker, Some((field, value))),
        Request::Row { id, mut picker } => {
            picker.active = id;
            (picker, None)
        }
    };
    let kind = if request.audio {
        FormatPickerKind::Audio
    } else {
        FormatPickerKind::Video
    };
    let mut options = request
        .formats
        .into_iter()
        .map(Candidate::into_option)
        .collect::<Result<Vec<_>, _>>()?;
    let mut filters = request.filters;
    let index = if let Some((field, value)) = filter {
        solver::toggle_filter(&mut filters, field, value, kind, &options)
            .ok_or("No matching format")?
    } else {
        let index = options
            .iter()
            .position(|option| option.id == request.active)
            .unwrap_or(0);
        let option = options.get(index).ok_or("Missing format candidates")?;
        solver::apply_filters_from_option(&mut filters, kind, option);
        index
    };
    let selected = options[index].id.clone();
    let stages = solver::stages(&filters, kind, &options)
        .into_iter()
        .filter(|stage| !stage.values.is_empty())
        .map(|stage| Stage {
            field: stage.field,
            values: stage.values,
            compatible: stage.compatible_values,
            selected: stage.selected.unwrap_or_default(),
        })
        .collect();
    let matches = solver::filtered_rows(&options, &filters)
        .into_iter()
        .map(|index| options[index].id.clone())
        .collect();

    // Pure audio tracks affect video selection but never appear in its filters.
    let audio = if !request.audio {
        options.extend(
            request
                .audio_options
                .iter()
                .map(|id| FormatOption::new(id, "", MediaKind::Audio)),
        );
        solver::audio_for_video(&options, &selected, &request.current_audio)
    } else {
        None
    };
    let chosen = &options[index];
    let default_output = if request.audio {
        (!request.current_video_ext.is_empty()).then(|| {
            default_download_container_extension(
                None,
                false,
                &request.current_video_ext,
                &chosen.ext,
            )
        })
    } else {
        let audio_id = audio.as_ref().unwrap_or(&request.current_audio);
        let audio_ext = request.audio_exts.get(audio_id).map_or("", String::as_str);
        Some(default_download_container_extension(
            None,
            chosen.is_muxed,
            &chosen.ext,
            audio_ext,
        ))
    };
    let reply = Reply {
        filters,
        selected,
        matches,
        stages,
        audio,
        default_output,
    };
    serde_json::to_writer(output, &reply).map_err(|_| "Cannot encode format result")
}
