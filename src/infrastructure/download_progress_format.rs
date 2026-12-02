//! Shared display formatting for yt-dlp progress in GUI and Native Host.
pub(crate) fn normalize_progress_bytes(value: &str) -> Option<String> {
    let value = value.trim();
    if value.is_empty() || matches!(value, "NA" | "N/A") {
        return None;
    }
    let bytes = value.parse::<f64>().ok()?;
    (bytes.is_finite() && bytes >= 0.0).then(|| format_progress_bytes(bytes))
}

pub(crate) fn normalize_progress_speed(value: &str) -> Option<String> {
    let value = value.trim();
    if value.is_empty() || matches!(value, "NA" | "N/A") {
        return None;
    }
    if let Ok(bytes) = value.parse::<f64>() {
        return (bytes.is_finite() && bytes >= 0.0).then(|| format!("{}/s", format_progress_bytes(bytes)));
    }
    Some(value.to_owned())
}

pub(crate) fn format_progress_bytes(bytes: f64) -> String {
    if !bytes.is_finite() || bytes < 0.0 {
        return String::new();
    }
    const UNITS: [&str; 5] = ["B", "KiB", "MiB", "GiB", "TiB"];
    let mut value = bytes;
    let mut unit = UNITS[0];
    for next_unit in UNITS.iter().skip(1) {
        if value < 1024.0 {
            break;
        }
        value /= 1024.0;
        unit = next_unit;
    }
    if unit == "B" {
        format!("{} {unit}", value.round() as u64)
    } else if value >= 100.0 {
        format!("{value:.0} {unit}")
    } else if value >= 10.0 {
        format!("{value:.1} {unit}")
    } else {
        format!("{value:.2} {unit}")
    }
}

