use std::collections::VecDeque;
use std::fs;
use std::path::{Path, PathBuf};

const PORTABLE_TOOL_SEARCH_MAX_DEPTH: usize = 4;
const PORTABLE_TOOL_SEARCH_SKIPPED_DIRS: &[&str] = &[
    ".git",
    "cache",
    "data",
    "download",
    "downloads",
    "node_modules",
    "target",
];

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum DependencyTool {
    YtDlp,
    GalleryDl,
    Ffmpeg,
    Aria2c,
    Deno,
}

impl DependencyTool {
    pub fn label(self) -> &'static str {
        match self {
            Self::YtDlp => "yt-dlp",
            Self::GalleryDl => "gallery-dl",
            Self::Ffmpeg => "FFmpeg",
            Self::Aria2c => "Aria2",
            Self::Deno => "Deno",
        }
    }

    pub fn executable_name(self) -> &'static str {
        match self {
            Self::YtDlp => "yt-dlp.exe",
            Self::GalleryDl => "gallery-dl.exe",
            Self::Ffmpeg => "ffmpeg.exe",
            Self::Aria2c => "aria2c.exe",
            Self::Deno => "deno.exe",
        }
    }

    pub fn default_portable_path(self) -> &'static str {
        match self {
            Self::YtDlp => ".\\tools\\yt-dlp\\yt-dlp.exe",
            Self::GalleryDl => ".\\tools\\gallery-dl\\gallery-dl.exe",
            Self::Ffmpeg => ".\\tools\\ffmpeg\\ffmpeg.exe",
            Self::Aria2c => ".\\tools\\aria2c\\aria2c.exe",
            Self::Deno => ".\\tools\\deno\\deno.exe",
        }
    }

    pub fn install_dir_name(self) -> &'static str {
        match self {
            Self::YtDlp => "yt-dlp",
            Self::GalleryDl => "gallery-dl",
            Self::Ffmpeg => "ffmpeg",
            Self::Aria2c => "aria2c",
            Self::Deno => "deno",
        }
    }
}

pub fn dependency_tool_exists(path: &str) -> bool {
    resolve_support_path(path).is_file()
}

pub fn dependency_tool_is_available(tool: DependencyTool, path: &str) -> bool {
    match tool {
        DependencyTool::Ffmpeg => {
            dependency_tool_exists(path) && ffprobe_companion_path(path).is_file()
        }
        _ => dependency_tool_exists(path),
    }
}

pub fn ffprobe_companion_path(ffmpeg_path: &str) -> PathBuf {
    let resolved_ffmpeg = if ffmpeg_path.trim().is_empty() {
        resolve_support_path(DependencyTool::Ffmpeg.default_portable_path())
    } else {
        resolve_support_path(ffmpeg_path)
    };

    resolved_ffmpeg
        .parent()
        .map(|parent| parent.join("ffprobe.exe"))
        .unwrap_or_else(|| resolve_support_path(".\\tools\\ffmpeg\\ffprobe.exe"))
}

pub fn detect_dependency_tool(tool: DependencyTool) -> Option<PathBuf> {
    let managed = resolve_support_path(tool.default_portable_path());
    if dependency_tool_candidate_is_available(tool, &managed) {
        return Some(managed);
    }
    find_dependency_tool_in_base_dirs(tool, &portable_tool_search_base_dirs())
        .or_else(|| find_dependency_tool_in_system_path(tool))
}

/// Compare the selected executable against this tool's exact managed target.
/// A second copy elsewhere under tools/ is still external, not v2-managed.
pub fn dependency_tool_path_is_managed(tool: DependencyTool, configured: &str) -> bool {
    if configured.trim().is_empty() {
        return false;
    }
    let Ok(selected) = super::runtime_paths::resolve_application_path(Path::new(configured.trim())) else {
        return false;
    };
    let default = resolve_support_path(tool.default_portable_path());
    let selected = selected.canonicalize().unwrap_or(selected);
    let default = default.canonicalize().unwrap_or(default);
    if cfg!(windows) {
        selected
            .to_string_lossy()
            .eq_ignore_ascii_case(&default.to_string_lossy())
    } else {
        selected == default
    }
}

fn portable_tool_search_base_dirs() -> Vec<PathBuf> {
    let mut dirs = Vec::new();
    if let Some(executable_dir) = std::env::current_exe()
        .ok()
        .and_then(|path| path.parent().map(Path::to_path_buf))
    {
        dirs.push(executable_dir);
    }
    let portable_root = portable_root_dir();
    if !dirs.iter().any(|dir| dir == &portable_root) {
        dirs.push(portable_root);
    }
    dirs
}

fn find_dependency_tool_in_base_dirs(
    tool: DependencyTool,
    base_dirs: &[PathBuf],
) -> Option<PathBuf> {
    for base_dir in base_dirs {
        if let Some(path) = find_dependency_tool_under_base(tool, base_dir) {
            return Some(path);
        }
    }
    None
}

fn find_dependency_tool_under_base(tool: DependencyTool, base_dir: &Path) -> Option<PathBuf> {
    if !base_dir.is_dir() {
        return None;
    }

    if let Some(path) = find_dependency_tool_directly_in(tool, base_dir) {
        return Some(path);
    }

    let mut queue = VecDeque::new();
    queue.push_back((base_dir.to_path_buf(), 0_usize));
    while let Some((dir, depth)) = queue.pop_front() {
        if depth >= PORTABLE_TOOL_SEARCH_MAX_DEPTH {
            continue;
        }

        let mut child_dirs = fs::read_dir(&dir)
            .ok()
            .into_iter()
            .flat_map(|entries| entries.flatten())
            .filter_map(|entry| {
                let file_type = entry.file_type().ok()?;
                if !file_type.is_dir() || file_type.is_symlink() {
                    return None;
                }
                let name = entry.file_name().to_string_lossy().to_ascii_lowercase();
                if PORTABLE_TOOL_SEARCH_SKIPPED_DIRS.contains(&name.as_str()) {
                    return None;
                }
                Some(entry.path())
            })
            .collect::<Vec<_>>();
        child_dirs.sort();

        for child_dir in child_dirs {
            if let Some(path) = find_dependency_tool_directly_in(tool, &child_dir) {
                return Some(path);
            }
            queue.push_back((child_dir, depth + 1));
        }
    }
    None
}

fn find_dependency_tool_directly_in(tool: DependencyTool, dir: &Path) -> Option<PathBuf> {
    for name in system_path_executable_candidates(tool) {
        let candidate = dir.join(name);
        if dependency_tool_candidate_is_available(tool, &candidate) {
            return Some(candidate);
        }
    }
    None
}

fn dependency_tool_candidate_is_available(tool: DependencyTool, candidate: &Path) -> bool {
    candidate.is_file()
        && (tool != DependencyTool::Ffmpeg || ffprobe_for_ffmpeg_path(candidate).is_file())
}

fn find_dependency_tool_in_system_path(tool: DependencyTool) -> Option<PathBuf> {
    let path_value = std::env::var_os("PATH")?;
    for dir in std::env::split_paths(&path_value) {
        for name in system_path_executable_candidates(tool) {
            let candidate = dir.join(name);
            if dependency_tool_candidate_is_available(tool, &candidate) {
                return Some(candidate);
            }
        }
    }
    None
}

fn system_path_executable_candidates(tool: DependencyTool) -> &'static [&'static str] {
    match tool {
        DependencyTool::YtDlp => &[
            "yt-dlp.exe",
            "yt-dlp",
            "yt-dlp.cmd",
            "yt-dlp.bat",
            "ytdl-patched.exe",
            "ytdl-patched",
            "ytdl-patched.cmd",
            "ytdl-patched.bat",
        ],
        DependencyTool::GalleryDl => &["gallery-dl.exe", "gallery-dl"],
        DependencyTool::Ffmpeg => &["ffmpeg.exe", "ffmpeg"],
        DependencyTool::Aria2c => &["aria2c.exe", "aria2c"],
        DependencyTool::Deno => &["deno.exe", "deno", "deno.cmd", "deno.bat"],
    }
}

fn ffprobe_for_ffmpeg_path(ffmpeg_path: &Path) -> PathBuf {
    let file_name = if cfg!(target_os = "windows") {
        "ffprobe.exe"
    } else {
        "ffprobe"
    };
    ffmpeg_path
        .parent()
        .map(|parent| parent.join(file_name))
        .unwrap_or_else(|| PathBuf::from(file_name))
}

pub(crate) fn portable_root_dir() -> PathBuf {
    super::runtime_paths::application_root()
}

pub(crate) fn resolve_support_path(path: &str) -> PathBuf {
    let trimmed = path.trim();
    if trimmed.is_empty() {
        return portable_root_dir();
    }

    let candidate = PathBuf::from(trimmed);
    if candidate.is_absolute() {
        return candidate;
    }

    portable_root_dir().join(candidate)
}
