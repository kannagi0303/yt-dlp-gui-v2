//! UI wording belongs here; the domain range holds only intent and validation.
use crate::domain::GalleryDownloadRange;
use crate::i18n::Messages;

pub(super) fn summary(range: &GalleryDownloadRange, language: &Messages) -> String {
    match range {
        GalleryDownloadRange::Posts { count } => {
            language.format("gallery.range.latest", &[("count", &count.to_string())])
        }
        GalleryDownloadRange::Recent { days: 1, .. } => {
            language.text("gallery.range.recent24h").to_owned()
        }
        GalleryDownloadRange::Recent { days, .. } => {
            language.format("gallery.range.days", &[("days", &days.to_string())])
        }
        GalleryDownloadRange::Since { date } => {
            language.format("gallery.range.since", &[("date", date)])
        }
        GalleryDownloadRange::All => language.text("item.all").to_owned(),
    }
}
