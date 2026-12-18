//! Matching property rows: missing values use a dash only when the other file
//! has the same property, keeping both comparison columns aligned.
use crate::app::state::DeliveryConflictPreview;

pub(super) fn comparison_property_rows(
    pair: &[DeliveryConflictPreview; 2],
    side: usize,
) -> Vec<String> {
    let current = &pair[side].properties;
    let other = &pair[1 - side].properties;
    let mut rows = Vec::new();
    push_row(&mut rows, current.dimensions, other.dimensions, |(w, h)| {
        format!("{w}×{h}")
    });
    push_row(
        &mut rows,
        current.frame_rate_milli,
        other.frame_rate_milli,
        |fps| {
            let value = format!("{}.{:03}", fps / 1000, fps % 1000);
            format!("{} fps", value.trim_end_matches('0').trim_end_matches('.'))
        },
    );
    push_row(
        &mut rows,
        current.duration_100ns,
        other.duration_100ns,
        |ticks| {
            let seconds = ticks / 10_000_000;
            format!(
                "{:02}:{:02}:{:02}",
                seconds / 3600,
                seconds / 60 % 60,
                seconds % 60
            )
        },
    );
    push_row(
        &mut rows,
        current.audio_bitrate,
        other.audio_bitrate,
        |bps| format!("{} kbps", bps / 1000),
    );
    push_row(
        &mut rows,
        current.audio_sample_rate,
        other.audio_sample_rate,
        |hz| format!("{hz} Hz"),
    );
    push_row(
        &mut rows,
        current.audio_channels,
        other.audio_channels,
        |ch| format!("{ch} ch"),
    );
    rows
}

fn push_row<T>(
    rows: &mut Vec<String>,
    current: Option<T>,
    other: Option<T>,
    format_value: impl FnOnce(T) -> String,
) {
    if current.is_some() || other.is_some() {
        rows.push(current.map(format_value).unwrap_or_else(|| "—".to_owned()));
    }
}
