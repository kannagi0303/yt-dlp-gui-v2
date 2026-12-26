use crate::{format_selector, standard_formats, youtube_sort};
use serde::{Deserialize, Serialize};

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PageFormat {
    pub(crate) id: String,
    pub(crate) kind: String,
    pub(crate) ext: String,
    pub(crate) resolution: String,
    pub(crate) filesize: Option<u64>,
    pub(crate) codec: String,
    pub(crate) audio_codec: String,
    pub(crate) fps: Option<f64>,
    pub(crate) bitrate: Option<f64>,
    pub(crate) sample_rate: Option<f64>,
    pub(crate) quality: String,
    pub(crate) quality_label: String,
    pub(crate) audio_quality: String,
    pub(crate) track_name: String,
    pub(crate) audio_default: bool,
    pub(crate) audio_channels: Option<f64>,
    pub(crate) approx_duration_ms: Option<f64>,
    pub(crate) duration_ms: Option<f64>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct Defaults {
    default_video: String,
    default_audio: String,
    default_output: String,
    video_is_muxed: bool,
    ordered_ids: Vec<String>,
}

pub fn solve(formats: Vec<PageFormat>, output: &mut Vec<u8>) -> Result<(), &'static str> {
    let ranking = youtube_sort::rank(&formats);
    let mut options = Vec::with_capacity(formats.len());
    for format in formats {
        let mut option = crate::picker::new_option(&format.id, &format.kind)?;
        option.ext = format.ext;
        option.resolution = format.resolution;
        option.filesize = format
            .filesize
            .map(standard_formats::human_size)
            .unwrap_or_default();
        options.push(option);
    }
    // Keep the recommendation independent of the GUI's presentation order.
    let (video, audio) = format_selector::select(&options, &ranking, format_selector::DEFAULT)
        .ok_or("No playable format pair")?;
    let default_video = video.id.clone();
    let default_audio = audio.id.clone();
    let video_is_muxed = video.is_muxed;
    options.sort_by(standard_formats::compare_display_options);
    let reply = Defaults {
        video_is_muxed,
        default_output: standard_formats::default_output(&options, &default_video, &default_audio),
        default_video,
        default_audio,
        ordered_ids: options.into_iter().map(|option| option.id).collect(),
    };
    serde_json::to_writer(output, &reply).map_err(|_| "Cannot encode format defaults")
}
