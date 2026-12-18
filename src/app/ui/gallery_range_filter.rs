use super::gallery_range_text;
use crate::app::state::{AppState, GalleryRangeSection};
use crate::domain::GalleryDownloadRange;
#[derive(Clone, Copy, PartialEq, Eq)]
pub(super) enum Choice {
    Category(Option<GalleryRangeSection>),
    Preset(u32),
    Custom,
    Unlimited,
}
pub(super) fn is_selected(
    state: &AppState,
    choice: Choice,
    section: Option<GalleryRangeSection>,
) -> bool {
    let draft = &state.gallery_range_picker;
    match choice {
        Choice::Category(value) => value == section,
        Choice::Custom => draft.custom_selected,
        Choice::Unlimited => matches!(draft.selected, Some(GalleryDownloadRange::All)),
        Choice::Preset(n) => {
            !draft.custom_selected
                && match &draft.selected {
                    Some(GalleryDownloadRange::Posts { count }) => *count == n,
                    Some(GalleryDownloadRange::Recent { days, .. }) => *days == n,
                    _ => false,
                }
        }
    }
}
pub(super) fn select_choice(
    state: &mut AppState,
    choice: Choice,
    section: Option<GalleryRangeSection>,
) {
    let draft = &mut state.gallery_range_picker;
    match choice {
        Choice::Category(value) if value != section => {
            draft.section = value;
            draft.custom_selected = false;
            draft.custom.clear();
            draft.error = None;
            draft.selected = value.is_none().then_some(GalleryDownloadRange::All);
        }
        Choice::Preset(n) => {
            draft.selected = Some(if section == Some(GalleryRangeSection::Time) {
                GalleryDownloadRange::Recent {
                    days: n,
                    since: None,
                    until: None,
                }
            } else {
                GalleryDownloadRange::Posts { count: n }
            });
            draft.custom_selected = false;
            draft.error = None;
        }
        Choice::Custom if !draft.custom_selected => {
            draft.custom_selected = true;
            draft.custom.clear();
            draft.selected = None;
            draft.error = None;
        }
        Choice::Unlimited => draft.selected = Some(GalleryDownloadRange::All),
        _ => {}
    }
}
pub(super) fn presets(state: &AppState) -> Vec<(Choice, String)> {
    let section = state.gallery_range_picker.section;
    let choices = match section {
        Some(GalleryRangeSection::Time) => [1, 7, 30]
            .into_iter()
            .map(|days| {
                (
                    Choice::Preset(days),
                    gallery_range_text::summary(
                        &GalleryDownloadRange::Recent {
                            days,
                            since: None,
                            until: None,
                        },
                        state.language(),
                    ),
                )
            })
            .chain([(
                Choice::Custom,
                crate::i18n::text(state.language(), "gallery.range.custom").to_owned(),
            )])
            .collect(),
        Some(GalleryRangeSection::Posts) => [10, 50, 100]
            .into_iter()
            .map(|count| {
                (
                    Choice::Preset(count),
                    gallery_range_text::summary(
                        &GalleryDownloadRange::Posts { count },
                        state.language(),
                    ),
                )
            })
            .chain([(
                Choice::Custom,
                crate::i18n::text(state.language(), "gallery.range.custom").to_owned(),
            )])
            .collect(),
        None => vec![(
            Choice::Unlimited,
            crate::i18n::text(state.language(), "item.all").to_owned(),
        )],
    };
    choices
}
pub(super) fn validate_custom(state: &mut AppState) {
    let section = state.gallery_range_picker.section;
    let value = state.gallery_range_picker.custom.trim().to_owned();
    let result = if section == Some(GalleryRangeSection::Time) {
        crate::domain::parse_gallery_date(&value)
            .map(|_| GalleryDownloadRange::Since { date: value })
            .map_err(|_| {
                crate::i18n::text(state.language(), "gallery.range.invalid_date").to_owned()
            })
    } else {
        value
            .parse::<u32>()
            .ok()
            .filter(|n| *n > 0)
            .map(|count| GalleryDownloadRange::Posts { count })
            .ok_or_else(|| crate::i18n::text(state.language(), "gallery.range.invalid").to_owned())
    };
    match result {
        Ok(range) => {
            state.gallery_range_picker.selected = Some(range);
            state.gallery_range_picker.error = None;
        }
        Err(error) => {
            state.gallery_range_picker.selected = None;
            state.gallery_range_picker.error = Some(error);
        }
    }
}
