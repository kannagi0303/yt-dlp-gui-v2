use super::single_mode::SingleModeView;
use super::single_mode::youtube_hashtag_base_url;
use crate::app::state::AppState;
pub(super) fn is_youtube_source(webpage_url: &str) -> bool {
    youtube_hashtag_base_url(webpage_url).is_some()
}
pub(super) fn format_single_info_date(value: &str) -> String {
    let value = value.trim();
    if value.len() == 8 && value.chars().all(|ch| ch.is_ascii_digit()) {
        return format!("{}-{}-{}", &value[0..4], &value[4..6], &value[6..8]);
    }
    if let Some(head) = value.get(..10) {
        if head.as_bytes().get(4) == Some(&b'-')
            && head.as_bytes().get(7) == Some(&b'-')
            && head
                .chars()
                .enumerate()
                .all(|(index, ch)| matches!(index, 4 | 7) || ch.is_ascii_digit())
        {
            return head.to_owned();
        }
    }
    value.to_owned()
}
pub(super) fn compact_count_text(value: &str) -> String {
    let value = value.trim();
    if value.is_empty() {
        return String::new();
    }
    let parseable = value
        .chars()
        .all(|ch| ch.is_ascii_digit() || matches!(ch, ',' | '_' | ' '));
    if !parseable {
        return value.to_owned();
    }
    let digits = value
        .chars()
        .filter(|ch| ch.is_ascii_digit())
        .collect::<String>();
    let Ok(count) = digits.parse::<u64>() else {
        return value.to_owned();
    };
    format_compact_count(count)
}
fn format_compact_count(count: u64) -> String {
    match count {
        1_000_000_000.. => compact_unit(count, 1_000_000_000, "B"),
        1_000_000.. => compact_unit(count, 1_000_000, "M"),
        1_000.. => compact_unit(count, 1_000, "K"),
        _ => count.to_string(),
    }
}
fn compact_unit(count: u64, unit: u64, suffix: &str) -> String {
    let value = count as f64 / unit as f64;
    if value >= 100.0 || (value.fract() * 10.0).round() == 0.0 {
        format!("{:.0}{suffix}", value)
    } else {
        format!("{:.1}{suffix}", value)
    }
}
pub(super) fn save_single_mode_thumbnail_as(state: &mut AppState, view: &SingleModeView) {
    let url = view.thumbnail_url.trim();
    if url.is_empty() {
        return;
    }

    let file_name = format!("{}.jpg", sanitize_thumbnail_file_stem(&view.title));
    let dialog = rfd::FileDialog::new()
        .add_filter("JPEG image", &["jpg", "jpeg"])
        .add_filter("PNG image", &["png"])
        .add_filter("WebP image", &["webp"])
        .add_filter("Original image", &["jpg", "jpeg", "png", "webp", "img"])
        .set_file_name(&file_name);

    if let Some(path) = dialog.save_file() {
        if let Err(error) = state.save_thumbnail_url_to_path(url, &path) {
            state.set_last_action_message(error);
        }
    }
}
fn sanitize_thumbnail_file_stem(title: &str) -> String {
    let mut value = title
        .trim()
        .chars()
        .map(|ch| match ch {
            '<' | '>' | ':' | '"' | '/' | '\\' | '|' | '?' | '*' => '_',
            ch if ch.is_control() => '_',
            ch => ch,
        })
        .collect::<String>();
    value = value.trim_matches(|ch| ch == ' ' || ch == '.').to_owned();
    if value.is_empty() {
        "thumbnail".to_owned()
    } else {
        value
    }
}
