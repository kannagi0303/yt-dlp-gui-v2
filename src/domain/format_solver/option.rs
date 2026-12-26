use serde::{Deserialize, Serialize};

#[derive(Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct FormatOption {
    pub id: String,
    pub label: String,
    pub kind: MediaKind,
    pub is_muxed: bool,
    pub resolution: String,
    pub dynamic_range: String,
    pub fps: String,
    pub ext: String,
    pub codec: String,
    pub sample_rate: String,
    pub language: String,
    pub filesize: String,
}

impl FormatOption {
    pub fn new(id: &str, label: &str, kind: MediaKind) -> Self {
        Self {
            id: id.to_owned(),
            label: label.to_owned(),
            kind,
            is_muxed: kind == MediaKind::Muxed,
            resolution: String::new(),
            dynamic_range: String::new(),
            fps: String::new(),
            ext: String::new(),
            codec: String::new(),
            sample_rate: String::new(),
            language: String::new(),
            filesize: String::new(),
        }
    }

    pub fn video(
        id: &str,
        label: &str,
        kind: MediaKind,
        resolution: &str,
        dynamic_range: &str,
        fps: &str,
        ext: &str,
        codec: &str,
        filesize: &str,
    ) -> Self {
        Self {
            id: id.to_owned(),
            label: label.to_owned(),
            kind,
            is_muxed: kind == MediaKind::Muxed,
            resolution: resolution.to_owned(),
            dynamic_range: dynamic_range.to_owned(),
            fps: fps.to_owned(),
            ext: ext.to_owned(),
            codec: codec.to_owned(),
            sample_rate: String::new(),
            language: String::new(),
            filesize: filesize.to_owned(),
        }
    }

    pub fn audio(
        id: &str,
        label: &str,
        kind: MediaKind,
        sample_rate: &str,
        ext: &str,
        codec: &str,
        filesize: &str,
    ) -> Self {
        Self {
            id: id.to_owned(),
            label: label.to_owned(),
            kind,
            is_muxed: kind == MediaKind::Muxed,
            resolution: String::new(),
            dynamic_range: String::new(),
            fps: String::new(),
            ext: ext.to_owned(),
            codec: codec.to_owned(),
            sample_rate: sample_rate.to_owned(),
            language: String::new(),
            filesize: filesize.to_owned(),
        }
    }

    pub fn with_language(mut self, language: &str) -> Self {
        self.language = language.to_owned();
        self
    }
}

#[derive(Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum MediaKind {
    Video,
    Audio,
    Muxed,
    Subtitle,
    Other,
}

impl MediaKind {
    pub fn label(self) -> &'static str {
        match self {
            Self::Video => "video",
            Self::Audio => "audio",
            Self::Muxed => "muxed",
            Self::Subtitle => "subtitle",
            Self::Other => "other",
        }
    }
}
