//! Download-conversion selection policy shared by desktop and browser settings.
use super::config::{AudioPolicy, ContainerPolicy, SubtitlePolicy, TranscodeIntentSettings, VideoCodecPolicy};
use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "field", content = "value", rename_all = "snake_case")]
pub(crate) enum ConversionChoice {
    Video(VideoCodecPolicy),
    Audio(AudioPolicy),
    Container(ContainerPolicy),
    Subtitle(SubtitlePolicy),
}

impl ConversionChoice {
    pub(crate) const VIDEO: [Self; 4] = [Self::Video(VideoCodecPolicy::Auto), Self::Video(VideoCodecPolicy::H264), Self::Video(VideoCodecPolicy::Hevc), Self::Video(VideoCodecPolicy::Av1)];
    pub(crate) const AUDIO: [Self; 4] = [Self::Audio(AudioPolicy::Auto), Self::Audio(AudioPolicy::Aac), Self::Audio(AudioPolicy::Opus), Self::Audio(AudioPolicy::Flac)];
    pub(crate) const CONTAINER: [Self; 4] = [Self::Container(ContainerPolicy::Auto), Self::Container(ContainerPolicy::Mp4), Self::Container(ContainerPolicy::Mkv), Self::Container(ContainerPolicy::Mov)];
    pub(crate) const SUBTITLE: [Self; 3] = [Self::Subtitle(SubtitlePolicy::Preserve), Self::Subtitle(SubtitlePolicy::Embed), Self::Subtitle(SubtitlePolicy::Burn)];

    pub(crate) fn is_selected(self, settings: &TranscodeIntentSettings) -> bool {
        match self {
            Self::Video(value) => settings.video_codec_policy == value,
            Self::Audio(value) => settings.audio_policy == value,
            Self::Container(value) => settings.container_policy == value,
            Self::Subtitle(value) => settings.subtitle_policy == value,
        }
    }

    pub(crate) fn is_compatible(self, settings: &TranscodeIntentSettings) -> bool {
        match self {
            Self::Video(value) => value_is_currently_compatible(settings, ConversionField::Video, value),
            Self::Audio(value) => value_is_currently_compatible(settings, ConversionField::Audio, value),
            Self::Container(value) => value_is_currently_compatible(settings, ConversionField::Container, value),
            Self::Subtitle(_) => true,
        }
    }

    /// Resolve the click against the displayed selection, including deselection.
    /// The browser sends this explicit choice, not a toggle against unknown newer state.
    pub(crate) fn clicked_value(self, settings: &TranscodeIntentSettings) -> Self {
        if !self.is_selected(settings) { return self; }
        match self {
            Self::Video(_) => Self::Video(VideoCodecPolicy::Auto),
            Self::Audio(_) => Self::Audio(AudioPolicy::Auto),
            Self::Container(_) => Self::Container(ContainerPolicy::Auto),
            Self::Subtitle(_) => Self::Subtitle(SubtitlePolicy::Preserve),
        }
    }

    /// Apply a forced choice to the latest settings, resolving dependent fields atomically.
    pub(crate) fn apply(self, settings: &mut TranscodeIntentSettings) {
        match self {
            Self::Video(value) => force_video_choice(settings, value),
            Self::Audio(value) => force_audio_choice(settings, value),
            Self::Container(value) => force_container_choice(settings, value),
            Self::Subtitle(value) => settings.subtitle_policy = value,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum ConversionField {
    Video,
    Audio,
    Container,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
struct ConversionCombination {
    video: VideoCodecPolicy,
    audio: AudioPolicy,
    container: ContainerPolicy,
}

impl ConversionCombination {
    fn from_settings(settings: &TranscodeIntentSettings) -> Self {
        Self {
            video: settings.video_codec_policy,
            audio: settings.audio_policy,
            container: settings.container_policy,
        }
    }

    fn apply_to(self, settings: &mut TranscodeIntentSettings) {
        settings.video_codec_policy = self.video;
        settings.audio_policy = self.audio;
        settings.container_policy = self.container;
    }

    fn is_allowed(self) -> bool {
        container_allowed_for_codecs(self.container, self.video, self.audio)
    }
}

trait ConversionChoiceValue: Copy + Eq {
    fn apply_to(self, combination: &mut ConversionCombination, field: ConversionField);
    fn matches_field(self, combination: ConversionCombination, field: ConversionField) -> bool;
}

impl ConversionChoiceValue for VideoCodecPolicy {
    fn apply_to(self, combination: &mut ConversionCombination, field: ConversionField) {
        if field == ConversionField::Video {
            combination.video = self;
        }
    }

    fn matches_field(self, combination: ConversionCombination, field: ConversionField) -> bool {
        field == ConversionField::Video && combination.video == self
    }
}

impl ConversionChoiceValue for AudioPolicy {
    fn apply_to(self, combination: &mut ConversionCombination, field: ConversionField) {
        if field == ConversionField::Audio {
            combination.audio = self;
        }
    }

    fn matches_field(self, combination: ConversionCombination, field: ConversionField) -> bool {
        field == ConversionField::Audio && combination.audio == self
    }
}

impl ConversionChoiceValue for ContainerPolicy {
    fn apply_to(self, combination: &mut ConversionCombination, field: ConversionField) {
        if field == ConversionField::Container {
            combination.container = self;
        }
    }

    fn matches_field(self, combination: ConversionCombination, field: ConversionField) -> bool {
        field == ConversionField::Container && combination.container == self
    }
}

fn value_is_currently_compatible<T>(
    settings: &TranscodeIntentSettings,
    field: ConversionField,
    value: T,
) -> bool
where
    T: ConversionChoiceValue,
{
    let mut combination = ConversionCombination::from_settings(settings);
    value.apply_to(&mut combination, field);
    combination.is_allowed()
}

fn force_video_choice(settings: &mut TranscodeIntentSettings, value: VideoCodecPolicy) {
    force_conversion_choice(settings, ConversionField::Video, value);
}

fn force_audio_choice(settings: &mut TranscodeIntentSettings, value: AudioPolicy) {
    force_conversion_choice(settings, ConversionField::Audio, value);
}

fn force_container_choice(settings: &mut TranscodeIntentSettings, value: ContainerPolicy) {
    force_conversion_choice(settings, ConversionField::Container, value);
}

fn force_conversion_choice<T>(
    settings: &mut TranscodeIntentSettings,
    field: ConversionField,
    value: T,
) where
    T: ConversionChoiceValue,
{
    let previous = ConversionCombination::from_settings(settings);
    let mut direct = previous;
    value.apply_to(&mut direct, field);
    if direct.is_allowed() {
        direct.apply_to(settings);
        return;
    }

    let Some(best) = conversion_combinations()
        .into_iter()
        .filter(|combination| value.matches_field(*combination, field))
        .max_by_key(|combination| conversion_choice_score(previous, *combination, field))
    else {
        direct.apply_to(settings);
        return;
    };

    best.apply_to(settings);
}

fn conversion_combinations() -> Vec<ConversionCombination> {
    const VIDEOS: [VideoCodecPolicy; 4] = [
        VideoCodecPolicy::Auto,
        VideoCodecPolicy::H264,
        VideoCodecPolicy::Hevc,
        VideoCodecPolicy::Av1,
    ];
    const AUDIOS: [AudioPolicy; 4] = [
        AudioPolicy::Auto,
        AudioPolicy::Aac,
        AudioPolicy::Opus,
        AudioPolicy::Flac,
    ];
    const CONTAINERS: [ContainerPolicy; 4] = [
        ContainerPolicy::Auto,
        ContainerPolicy::Mp4,
        ContainerPolicy::Mkv,
        ContainerPolicy::Mov,
    ];

    let mut combinations = Vec::new();
    for video in VIDEOS {
        for audio in AUDIOS {
            for container in CONTAINERS {
                let combination = ConversionCombination {
                    video,
                    audio,
                    container,
                };
                if combination.is_allowed() {
                    combinations.push(combination);
                }
            }
        }
    }
    combinations
}

fn conversion_choice_score(
    previous: ConversionCombination,
    candidate: ConversionCombination,
    forced_field: ConversionField,
) -> i64 {
    let mut score = 0;
    if forced_field != ConversionField::Video {
        score += score_video_choice(previous.video, candidate.video);
    }
    if forced_field != ConversionField::Audio {
        score += score_audio_choice(previous.audio, candidate.audio);
    }
    if forced_field != ConversionField::Container {
        score += score_container_choice(previous.container, candidate.container);
    }
    score
}

fn score_video_choice(previous: VideoCodecPolicy, candidate: VideoCodecPolicy) -> i64 {
    if previous == candidate {
        return 10_000;
    }
    match candidate {
        VideoCodecPolicy::H264 => 700,
        VideoCodecPolicy::Hevc => 650,
        VideoCodecPolicy::Av1 => 550,
        VideoCodecPolicy::Auto => 200,
    }
}

fn score_audio_choice(previous: AudioPolicy, candidate: AudioPolicy) -> i64 {
    if previous == candidate {
        return 10_000;
    }
    match candidate {
        AudioPolicy::Aac => 700,
        AudioPolicy::Opus => 600,
        AudioPolicy::Flac => 500,
        AudioPolicy::Auto => 200,
    }
}

fn score_container_choice(previous: ContainerPolicy, candidate: ContainerPolicy) -> i64 {
    if previous == candidate {
        return 10_000;
    }
    match candidate {
        ContainerPolicy::Mkv => 700,
        ContainerPolicy::Mp4 => 650,
        ContainerPolicy::Mov => 600,
        ContainerPolicy::Auto => 200,
    }
}

fn container_allowed_for_codecs(
    container: ContainerPolicy,
    video: VideoCodecPolicy,
    audio: AudioPolicy,
) -> bool {
    video_allowed_for_container(video, container) && audio_allowed_for_container(audio, container)
}

fn video_allowed_for_container(video: VideoCodecPolicy, container: ContainerPolicy) -> bool {
    match container {
        ContainerPolicy::Auto | ContainerPolicy::Mkv => true,
        ContainerPolicy::Mp4 => matches!(
            video,
            VideoCodecPolicy::Auto
                | VideoCodecPolicy::H264
                | VideoCodecPolicy::Hevc
                | VideoCodecPolicy::Av1
        ),
        ContainerPolicy::Mov => matches!(
            video,
            VideoCodecPolicy::Auto | VideoCodecPolicy::H264 | VideoCodecPolicy::Hevc
        ),
    }
}

fn audio_allowed_for_container(audio: AudioPolicy, container: ContainerPolicy) -> bool {
    match container {
        ContainerPolicy::Auto | ContainerPolicy::Mkv => true,
        ContainerPolicy::Mp4 | ContainerPolicy::Mov => {
            matches!(audio, AudioPolicy::Auto | AudioPolicy::Aac)
        }
    }
}
