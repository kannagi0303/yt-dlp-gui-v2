use crate::app::state::{
    AppState, MusicDownloadFormat, MusicDownloadMode, MusicDownloadSaveMode,
    MusicOriginalPreference,
};
pub(super) fn music_download_save_mode_label(
    state: &AppState,
    mode: MusicDownloadSaveMode,
) -> String {
    match mode {
        MusicDownloadSaveMode::FullAudio => {
            state.ui_i18n_text_for_key("options.music_download_full_audio")
        }
        MusicDownloadSaveMode::SplitChapters => {
            state.ui_i18n_text_for_key("options.music_download_split_chapters")
        }
    }
}
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum MusicDownloadPromptOption {
    OriginalBest,
    Unified(MusicDownloadFormat),
}
impl MusicDownloadPromptOption {
    pub(super) const ALL: [Self; 6] = [
        Self::OriginalBest,
        Self::Unified(MusicDownloadFormat::Opus),
        Self::Unified(MusicDownloadFormat::M4aAac),
        Self::Unified(MusicDownloadFormat::Mp3),
        Self::Unified(MusicDownloadFormat::Flac),
        Self::Unified(MusicDownloadFormat::Wav),
    ];

    pub(super) fn label(self, state: &AppState) -> String {
        match self {
            Self::OriginalBest => {
                state.ui_i18n_text_for_key("options.music_download_preference_best")
            }
            Self::Unified(format) => format.label().to_owned(),
        }
    }

    pub(super) fn selected(choice: crate::app::state::MusicDownloadChoice) -> Self {
        match choice.mode {
            MusicDownloadMode::Original => Self::OriginalBest,
            MusicDownloadMode::Unified => Self::Unified(choice.unified_format),
        }
    }

    pub(super) fn apply(self, state: &mut AppState) {
        match self {
            Self::OriginalBest => {
                state.set_music_download_prompt_mode(MusicDownloadMode::Original);
                state.set_music_download_original_preference(MusicOriginalPreference::Auto);
            }
            Self::Unified(format) => {
                state.set_music_download_prompt_mode(MusicDownloadMode::Unified);
                state.set_music_download_unified_format(format);
            }
        }
    }
}
