//! Publication/use admission for the other managed dependency executables.
//! yt-dlp's existing protocol remains separate: it also carries passive evidence.
use crate::infrastructure::cache_lock::CacheLock;
use std::{io, path::Path, process::Command};
use super::tool_install::{DependencyTool as Tool, resolve_support_path};
fn open(tool: Tool) -> io::Result<CacheLock> {
    let data = super::runtime_paths::application_root().join("data");
    super::app_update_files::ensure_update_directory(&data).map_err(io::Error::other)?;
    super::cache_lock::open(&format!("{}-use.lock", tool.install_dir_name()))
}

pub(super) fn try_publication(tool: Tool) -> Result<CacheLock, String> {
    let file = try_exclusive(tool)?;
    if tool == Tool::Ffmpeg { super::tool_update_recovery::prepare_ffmpeg_publication()?; }
    Ok(file)
}

pub(super) fn check_ffmpeg_recovery() -> Result<bool, String> {
    if !super::tool_update_recovery::has_pending_ffmpeg()? { return Ok(false); }
    let _file = try_exclusive(Tool::Ffmpeg)?;
    super::tool_update_recovery::prepare_ffmpeg_publication()
}

fn try_exclusive(tool: Tool) -> Result<CacheLock, String> {
    super::process_guard::reap_uncertain_jobs();
    let file = open(tool).map_err(|e| e.to_string())?;
    file.try_lock().map_err(|e| match e {
        std::fs::TryLockError::WouldBlock => format!("{} is in use; update deferred", tool.label()),
        std::fs::TryLockError::Error(error) => format!("{} publication lock: {error}", tool.label()),
    })?;
    Ok(file)
}

fn acquire(tool: Tool) -> io::Result<CacheLock> {
    loop {
        let file = open(tool)?;
        file.lock_shared()?;
        if tool != Tool::Ffmpeg || !super::tool_update_recovery::has_pending_ffmpeg().map_err(io::Error::other)? {
            return Ok(file);
        }
        // A pending transaction was created under the exclusive group lock.
        // Never upgrade a live shared lock in place. Recover, then re-admit.
        drop(file);
        let writer = open(tool)?;
        writer.lock()?;
        super::tool_update_recovery::recover_pending_ffmpeg().map_err(io::Error::other)?;
        drop(writer);
    }
}

pub(super) fn acquire_for_command(command: &Command, label: &str) -> io::Result<Vec<CacheLock>> {
    let program = Path::new(command.get_program());
    let target = |tool: Tool| resolve_support_path(tool.default_portable_path());
    let matches = |tool: Tool| super::yt_dlp_use_access::matches_target(program, &target(tool));
    let probe = target(Tool::Ffmpeg).with_file_name("ffprobe.exe");
    let yt = label.starts_with("yt-dlp ");
    let gallery = label.starts_with("gallery-dl ");
    let args: Vec<_> = command.get_args().collect();
    let option = |name: &str| args.windows(2).rev().find(|pair| pair[0] == std::ffi::OsStr::new(name)).map(|pair| pair[1]);
    // An unreviewed config may select additional executables. Protect all
    // possibly managed children in this exceptional mode; don't guess its contents.
    let unknown = yt && option("--config-location").is_some();
    let path_env = command.get_envs().find(|(key, _)| key.to_string_lossy().eq_ignore_ascii_case("PATH"));
    let path_env = match path_env { Some((_, value)) => value.map(ToOwned::to_owned), None => std::env::var_os("PATH") };
    let current_dir = command.get_current_dir().map(Path::to_path_buf).or_else(|| std::env::current_dir().ok());
    let implicit = |tool: Tool| {
        let target = target(tool);
        // Do not canonicalize every PATH directory (which may be an offline
        // network location) for every command. Explicit launch/argument paths
        // above retain the existing alias-aware identity check.
        let matches_dir = |dir: &Path| target.parent().is_some_and(|parent| {
            dir.to_string_lossy().replace('/', "\\").trim_end_matches('\\')
                .eq_ignore_ascii_case(parent.to_string_lossy().replace('/', "\\").trim_end_matches('\\'))
        });
        program.parent().is_some_and(|dir| matches_dir(dir))
            || current_dir.as_deref().is_some_and(|dir| matches_dir(dir))
            || path_env.as_ref().is_some_and(|path| std::env::split_paths(path).any(|dir| matches_dir(&dir)))
    };
    let ffmpeg_arg = option("--ffmpeg-location").map(Path::new);
    let gallery_ffmpeg = args.iter().find_map(|arg| arg.to_str()?.strip_prefix("downloader.ytdl.cmdline-args=--ffmpeg-location \"" )?.strip_suffix('"'));
    let ffmpeg_selected = ffmpeg_arg.is_some_and(|path| super::yt_dlp_use_access::matches_target(path, &target(Tool::Ffmpeg)))
        || gallery_ffmpeg.is_some_and(|path| super::yt_dlp_use_access::matches_target(Path::new(path), &target(Tool::Ffmpeg)));
    let deno_selected = option("--js-runtimes").and_then(|v| v.to_str()?.strip_prefix("deno:"))
        .is_some_and(|path| super::yt_dlp_use_access::matches_target(Path::new(path), &target(Tool::Deno)));
    let aria_selected = option("--downloader").is_some_and(|path| super::yt_dlp_use_access::matches_target(Path::new(path), &target(Tool::Aria2c)));
    let mut leases = vec![super::app_instance_registry::try_child_cache_access()?];
    // Fixed group order; the FFmpeg pair shares one lock. No unrelated
    // dependency locks for ordinary directly launched version probes.
    for (tool, needed) in [
        (Tool::Ffmpeg, matches(Tool::Ffmpeg) || super::yt_dlp_use_access::matches_target(program, &probe)
            || ((yt || gallery) && (unknown || ffmpeg_selected || implicit(Tool::Ffmpeg)))),
        (Tool::Deno, matches(Tool::Deno) || ((yt || gallery) && (unknown || deno_selected || implicit(Tool::Deno)))),
        (Tool::Aria2c, matches(Tool::Aria2c) || (yt && (unknown || aria_selected || (option("--downloader").is_some() && implicit(Tool::Aria2c))))),
        (Tool::GalleryDl, matches(Tool::GalleryDl)),
    ] {
        if needed { leases.push(acquire(tool)?); }
    }
    Ok(leases)
}
