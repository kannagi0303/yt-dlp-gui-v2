use crate::app::state::AppState;
use crate::infrastructure::ComponentOwnership;
use crate::infrastructure::{
    ComponentUpdateEntry, ComponentUpdateStatus, DependencyTool, ManagedComponentId,
};
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};
pub(super) fn about_component_ids() -> Vec<ManagedComponentId> {
    vec![
        ManagedComponentId::YtDlp,
        ManagedComponentId::Deno,
        ManagedComponentId::Ffmpeg,
        ManagedComponentId::GalleryDl,
        ManagedComponentId::Aria2c,
    ]
}
pub(super) fn about_header_status_text(state: &AppState, id: ManagedComponentId) -> Option<String> {
    // The app header has no status badge; its version uses the same title row
    // as dependency Items. Action/status messages belong to the footer.
    let tool = id.as_dependency_tool()?;
    match about_availability_badge(tool, state.dependency_tool_is_installed(tool))? {
        AboutAvailabilityBadge::Ready => Some(
            state
                .ui_i18n_text_for_key("about.availability.ready")
                .to_owned(),
        ),
        AboutAvailabilityBadge::Required => {
            Some(state.ui_i18n_text_for_key("about.required").to_owned())
        }
    }
}
pub(super) fn component_project_url(id: ManagedComponentId) -> &'static str {
    match id {
        ManagedComponentId::App => "https://github.com/kannagi0303/yt-dlp-gui-v2",
        ManagedComponentId::YtDlp => "https://github.com/yt-dlp/yt-dlp",
        ManagedComponentId::Deno => "https://github.com/denoland/deno",
        ManagedComponentId::Ffmpeg => "https://ffmpeg.org/",
        ManagedComponentId::GalleryDl => "https://codeberg.org/mikf/gallery-dl",
        ManagedComponentId::Aria2c => "https://github.com/aria2/aria2",
    }
}
pub(super) fn about_display_path(stored: &str, app_root: &Path) -> String {
    if stored.trim().is_empty() {
        return String::new();
    }
    let selected = PathBuf::from(stored.trim());
    let absolute = if selected.is_absolute() {
        selected
    } else {
        app_root.join(selected)
    };
    let absolute = absolute.canonicalize().unwrap_or(absolute);
    let root = app_root
        .canonicalize()
        .unwrap_or_else(|_| app_root.to_path_buf());
    if let Ok(relative) = absolute.strip_prefix(&root) {
        format!(".\\{}", relative.display().to_string().replace('/', "\\"))
    } else {
        absolute.display().to_string()
    }
}
pub(super) fn choose_dependency_tool_path(state: &mut AppState, tool: DependencyTool) {
    let current = state.dependency_tool_path(tool).trim().to_owned();
    let mut dialog = rfd::FileDialog::new()
        .add_filter(
            state.ui_i18n_text_for_key("options.filter_executable"),
            &["exe"],
        )
        .set_title(format!(
            "{} {} {}",
            state.ui_i18n_text_for_key("options.choose"),
            tool.label(),
            state.ui_i18n_text_for_key("options.executable")
        ));
    if !current.is_empty() {
        let current_path = PathBuf::from(&current);
        if let Some(parent) = current_path.parent().filter(|path| path.is_dir()) {
            dialog = dialog.set_directory(parent);
        }
    }
    if let Some(path) = dialog.set_file_name(tool.executable_name()).pick_file() {
        match tool {
            DependencyTool::YtDlp => state.set_yt_dlp_path(path.display().to_string()),
            DependencyTool::GalleryDl => state.set_gallery_dl_path(path.display().to_string()),
            DependencyTool::Ffmpeg => state.set_ffmpeg_path(path.display().to_string()),
            DependencyTool::Aria2c => state.set_aria2c_path(path.display().to_string()),
            DependencyTool::Deno => state.set_deno_path(path.display().to_string()),
        }
    }
}
pub(super) fn selected_entry_for_id(
    state: &AppState,
    id: ManagedComponentId,
) -> ComponentUpdateEntry {
    state
        .component_update_snapshot
        .entry(id)
        .cloned()
        .unwrap_or_else(|| ComponentUpdateEntry::new(id))
}
pub(super) fn component_display_name(id: ManagedComponentId) -> &'static str {
    match id {
        ManagedComponentId::App => "yt-dlp-gui",
        ManagedComponentId::YtDlp => "yt-dlp",
        ManagedComponentId::GalleryDl => "gallery-dl",
        ManagedComponentId::Deno => "Deno",
        ManagedComponentId::Ffmpeg => "FFmpeg",
        ManagedComponentId::Aria2c => "Aria2",
    }
}
fn display_component_version(id: ManagedComponentId, version: &str) -> Option<String> {
    let version = version.trim();
    if version.is_empty() || version == "-" {
        return None;
    }

    if let Some(date) = dotted_date_from_yyyymmdd_tail(version) {
        return Some(date);
    }
    if let Some(date) = dotted_date_from_iso8601_prefix(version) {
        return Some(date);
    }

    let normalized = version
        .strip_prefix('v')
        .or_else(|| version.strip_prefix("release-"))
        .unwrap_or(version)
        .trim();

    if id == ManagedComponentId::Ffmpeg && normalized.eq_ignore_ascii_case("latest") {
        return None;
    }

    Some(normalized.to_owned())
}
fn dotted_date_from_iso8601_prefix(value: &str) -> Option<String> {
    let bytes = value.as_bytes();
    if bytes.len() < 10 {
        return None;
    }
    if bytes[0..4].iter().all(u8::is_ascii_digit)
        && bytes[4] == b'-'
        && bytes[5..7].iter().all(u8::is_ascii_digit)
        && bytes[7] == b'-'
        && bytes[8..10].iter().all(u8::is_ascii_digit)
    {
        return Some(format!(
            "{}.{}.{}",
            &value[0..4],
            &value[5..7],
            &value[8..10]
        ));
    }
    None
}
fn dotted_date_from_yyyymmdd_tail(value: &str) -> Option<String> {
    let bytes = value.as_bytes();
    if bytes.len() < 8 {
        return None;
    }
    for start in (0..=bytes.len() - 8).rev() {
        let end = start + 8;
        if !bytes[start..end].iter().all(u8::is_ascii_digit) {
            continue;
        }
        if start > 0 && bytes[start - 1].is_ascii_digit() {
            continue;
        }
        if end < bytes.len() && bytes[end].is_ascii_digit() {
            continue;
        }
        let date = &value[start..end];
        return Some(format!("{}.{}.{}", &date[0..4], &date[4..6], &date[6..8]));
    }
    None
}
fn should_show_latest_version(entry: &ComponentUpdateEntry) -> bool {
    matches!(
        entry.status,
        ComponentUpdateStatus::UpdateAvailable
            | ComponentUpdateStatus::Missing
            | ComponentUpdateStatus::PendingRestart
            | ComponentUpdateStatus::Downloading
            | ComponentUpdateStatus::Staged
            | ComponentUpdateStatus::Applying
            | ComponentUpdateStatus::Failed
    ) || (entry.id == ManagedComponentId::App && entry.local_version.is_none())
}
pub(super) fn should_show_update_button(entry: &ComponentUpdateEntry) -> bool {
    matches!(
        entry.status,
        ComponentUpdateStatus::UpdateAvailable | ComponentUpdateStatus::Missing
    ) && matches!(
        entry.ownership,
        ComponentOwnership::ManagedPortable | ComponentOwnership::Missing
    )
}
fn shows_component_action_button(entry: &ComponentUpdateEntry) -> bool {
    (entry.id == ManagedComponentId::App && entry.status == ComponentUpdateStatus::PendingRestart)
        || should_show_update_button(entry)
}
pub(super) fn action_label<'a>(state: &'a AppState, entry: &ComponentUpdateEntry) -> &'a str {
    if entry.status == ComponentUpdateStatus::Missing {
        state.ui_i18n_text_for_key("about.install")
    } else {
        state.ui_i18n_text_for_key("about.update")
    }
}
pub(super) fn last_check_line(state: &AppState) -> String {
    if state.component_update_snapshot.running {
        return state.ui_i18n_text_for_key("about.running").to_owned();
    }
    if let Some(time) = state.component_update_snapshot.checked_at_unix {
        format!(
            "{} {}",
            state.ui_i18n_text_for_key("about.last_check"),
            format_last_check_value(state, time)
        )
    } else {
        state.ui_i18n_text_for_key("about.never_checked").to_owned()
    }
}
fn format_last_check_value(state: &AppState, checked_at_unix: u64) -> String {
    let now = now_unix_seconds().unwrap_or(checked_at_unix);
    let age = now.saturating_sub(checked_at_unix);
    let minute = 60;
    let hour = 60 * minute;
    let day = 24 * hour;

    if age < hour {
        let minutes = (age / minute).max(1).to_string();
        return state.ui_i18n_text_with_replacements(
            "about.relative.minutes",
            &[("{count}", minutes.as_str())],
        );
    }
    if age < day {
        let hours = (age / hour).max(1);
        return if hours == 1 {
            state.ui_i18n_text_for_key("about.relative.hour").to_owned()
        } else {
            let hours = hours.to_string();
            state.ui_i18n_text_with_replacements(
                "about.relative.hours",
                &[("{count}", hours.as_str())],
            )
        };
    }
    if age < 7 * day {
        let days = (age / day).max(1);
        return if days == 1 {
            state.ui_i18n_text_for_key("about.relative.day").to_owned()
        } else {
            let days = days.to_string();
            state.ui_i18n_text_with_replacements(
                "about.relative.days",
                &[("{count}", days.as_str())],
            )
        };
    }

    format_unix_date_utc(checked_at_unix)
}
fn now_unix_seconds() -> Option<u64> {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .ok()
        .map(|duration| duration.as_secs())
}
fn format_unix_date_utc(unix_seconds: u64) -> String {
    let days = (unix_seconds / 86_400) as i64;
    let (year, month, day) = civil_from_days_utc(days);
    format!("{year:04}-{month:02}-{day:02}")
}
fn civil_from_days_utc(days_since_unix_epoch: i64) -> (i32, u32, u32) {
    // Howard Hinnant civil calendar conversion. Kept local to avoid adding a
    // date/time dependency for one compact relative timestamp in the About page.
    let z = days_since_unix_epoch + 719_468;
    let era = if z >= 0 { z } else { z - 146_096 } / 146_097;
    let doe = z - era * 146_097;
    let yoe = (doe - doe / 1_460 + doe / 36_524 - doe / 146_096) / 365;
    let y = yoe + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let d = doy - (153 * mp + 2) / 5 + 1;
    let m = mp + if mp < 10 { 3 } else { -9 };
    let year = y + if m <= 2 { 1 } else { 0 };
    (year as i32, m as u32, d as u32)
}
pub(super) fn status_text(state: &AppState, entry: &ComponentUpdateEntry) -> String {
    match entry.status {
        ComponentUpdateStatus::Unknown => state
            .ui_i18n_text_for_key("about.status.unknown")
            .to_owned(),
        ComponentUpdateStatus::Checking => state
            .ui_i18n_text_for_key("about.status.checking")
            .to_owned(),
        ComponentUpdateStatus::UpToDate => state
            .ui_i18n_text_for_key("about.status.up_to_date")
            .to_owned(),
        ComponentUpdateStatus::UpdateAvailable => state
            .ui_i18n_text_for_key("about.status.update_available")
            .to_owned(),
        ComponentUpdateStatus::Missing => state
            .ui_i18n_text_for_key("about.status.missing")
            .to_owned(),
        ComponentUpdateStatus::Downloading => entry
            .progress
            .map(|percent| {
                let percent = percent.to_string();
                state.ui_i18n_text_with_replacements(
                    "about.status.downloading_percent",
                    &[("{percent}", percent.as_str())],
                )
            })
            .unwrap_or_else(|| {
                state
                    .ui_i18n_text_for_key("about.status.downloading")
                    .to_owned()
            }),
        ComponentUpdateStatus::Staged => {
            state.ui_i18n_text_for_key("about.status.staged").to_owned()
        }
        ComponentUpdateStatus::PendingRestart => state
            .ui_i18n_text_for_key("about.status.pending_restart")
            .to_owned(),
        ComponentUpdateStatus::Applying if !entry.message.trim().is_empty() => {
            state.localize_message(&entry.message)
        }
        ComponentUpdateStatus::Applying => state
            .ui_i18n_text_for_key("about.status.applying")
            .to_owned(),
        ComponentUpdateStatus::Installed => state
            .ui_i18n_text_for_key("about.status.installed")
            .to_owned(),
        ComponentUpdateStatus::Skipped => state
            .ui_i18n_text_for_key("about.status.skipped")
            .to_owned(),
        ComponentUpdateStatus::Failed => {
            state.ui_i18n_text_for_key("about.status.failed").to_owned()
        }
    }
}
/// An absent optional dependency deliberately has no badge (and no status cell).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum AboutAvailabilityBadge {
    Ready,
    Required,
}

fn about_availability_badge(
    tool: DependencyTool,
    installed: bool,
) -> Option<AboutAvailabilityBadge> {
    if installed {
        Some(AboutAvailabilityBadge::Ready)
    } else if matches!(
        tool,
        DependencyTool::YtDlp | DependencyTool::Deno | DependencyTool::Ffmpeg
    ) {
        Some(AboutAvailabilityBadge::Required)
    } else {
        None
    }
}

pub(super) fn version(
    state: &AppState,
    entry: &ComponentUpdateEntry,
    wake: &smol::channel::Sender<()>,
) -> String {
    let id = entry.id;
    let version = if let Some(tool) = id.as_dependency_tool() {
        if !state.dependency_tool_is_installed(tool) {
            None
        } else {
            super::about_tool_version::selected_version(
                wake,
                tool,
                state.dependency_tool_path(tool),
                &state.tool_paths.effective_cache_root(),
            )
            .and_then(|value| display_component_version(id, &value))
        }
    } else {
        entry
            .local_version
            .as_deref()
            .and_then(|version| display_component_version(id, version))
    };
    let current = version.unwrap_or_else(|| "-".to_owned());
    let latest = if let Some(tool) = id.as_dependency_tool() {
        state
            .dependency_tool_is_installed(tool)
            .then(|| {
                entry
                    .latest_version
                    .as_deref()
                    .and_then(|raw| display_component_version(id, raw))
            })
            .flatten()
    } else {
        entry
            .latest_version
            .as_deref()
            .and_then(|raw| display_component_version(id, raw))
    };
    // The update worker can describe the managed binary even when the user
    // selected an external executable. Never hide an external version arrow
    // solely because the managed copy is marked UpToDate/Installed.
    let managed_is_current = id.as_dependency_tool().is_some_and(|tool| {
        state.dependency_tool_uses_managed_path(tool)
            && matches!(
                entry.status,
                ComponentUpdateStatus::Installed | ComponentUpdateStatus::UpToDate
            )
    });
    let show_newer = latest.as_ref().is_some_and(|latest| {
        current != "-"
            && current != *latest
            && !managed_is_current
            && (id != ManagedComponentId::App || entry.app_has_newer_checked_release())
    });
    if show_newer {
        format!("{current} → {}", latest.unwrap())
    } else {
        current
    }
}
pub(super) fn footer(state: &AppState) -> String {
    let text = if state.component_update_snapshot.running {
        state.localize_message(&state.component_update_snapshot.message)
    } else if !state.last_action.trim().is_empty() {
        state.localize_message(&state.last_action)
    } else {
        last_check_line(state)
    };
    text
}
