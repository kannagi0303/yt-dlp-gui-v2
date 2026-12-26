pub(crate) mod audio_queue_snapshot;
mod download_container;
mod download_range;
pub(crate) mod format_solver;
mod gallery;
mod gallery_download_range;
pub use gallery_download_range::GalleryDownloadRange;
#[cfg(feature = "desktop")]
pub use gallery_download_range::parse_gallery_date;
mod gallery_metadata;
mod gallery_source_scope;
mod models;
pub(crate) mod standard_formats;
mod persistent_item_id;
pub use persistent_item_id::PersistentItemId;
pub(crate) mod queue_preview;
pub(crate) mod queue_reanalysis;
pub(crate) mod queue_snapshot;

pub use download_container::{DownloadContainerPreference, default_download_container_extension};
#[cfg(feature = "desktop")]
pub use download_container::{codecs_support_mp4_container, codecs_support_webm_container};
pub use download_range::{DownloadRangeSelection, DownloadTimeRange};
#[cfg(feature = "desktop")]
pub use download_range::format_download_range_timestamp;
pub use gallery::{
    GalleryAnalysis, GalleryDownloadArtifact, GalleryMediaItem, GalleryPost, GalleryQueuedUrl,
};
pub use gallery_metadata::{GalleryCanonicalIdentifier, GalleryCanonicalMetadata};
pub(crate) use gallery_source_scope::{GallerySourceScope, gallery_source_scope};
pub use models::{
    DownloadSelection, GalleryQueueItem, MediaKind, MetadataState, QueueBackend, QueueItem,
    QueueItemId, QueueItemViewKind, SubtitleOption, SubtitleSource, VideoMetadata, WorkflowKind,
    WorkflowRunId, WorkflowState,
};
#[cfg(feature = "desktop")]
pub use models::{
    ChapterOption, CompactMusicState, CompletedSelection, CookiePolicy, DownloadOptions,
    FormatOption, QualityPreset, ToolKind, WorkflowRun,
};
