use crate::infrastructure;
use gpui::{AppContext, Application, Bounds, WindowBounds, WindowOptions, point, px, size};
use gpui_component::{Root, TitleBar};

use crate::infrastructure::{AppConfig, WindowPosition, WindowSize};

pub(super) fn run() -> Result<(), String> {
    if let Err(error) = infrastructure::runtime_paths::set_application_current_dir() {
        eprintln!("[runtime-paths] {error}");
    }

    let startup_diagnostics =
        infrastructure::startup_diagnostics::enable_startup_diagnostics_if_requested();
    infrastructure::record_startup_checkpoint("main entered");
    infrastructure::record_startup_event("build", env!("YT_DLP_GUI_BUILD_DATE"));
    if startup_diagnostics.is_some() {
        if let Ok(exe_path) = std::env::current_exe() {
            infrastructure::record_startup_event("exe", exe_path.display().to_string());
        }
        if let Ok(current_dir) = std::env::current_dir() {
            infrastructure::record_startup_event("cwd", current_dir.display().to_string());
        }
    }
    infrastructure::install_process_cleanup_panic_hook();
    match infrastructure::parse_edition_command() {
        Ok(Some(command)) => {
            if let Err(error) = infrastructure::run_edition_command(command) {
                eprintln!("[edition] {error}");
                std::process::exit(1);
            }
            return Ok(());
        }
        Ok(None) => {}
        Err(error) => {
            eprintln!("[edition] {error}");
            std::process::exit(1);
        }
    }

    // Register before update checks, configuration and any GUI workers.
    let _instance_guard = match infrastructure::register_app_instance() {
        Ok(guard) => guard,
        Err(error) => {
            infrastructure::record_startup_error("instance-registration", &error);
            eprintln!("[instance-registration] {error}");
            if error.kind() == std::io::ErrorKind::WouldBlock {
                return Ok(());
            }
            rfd::MessageDialog::new()
                .set_title("yt-dlp-gui")
                .set_description(format!(
                    "Could not register this application instance: {error}"
                ))
                .set_level(rfd::MessageLevel::Error)
                .show();
            return Ok(());
        }
    };

    let runtime_edition = infrastructure::load_current_runtime_edition();
    infrastructure::set_runtime_edition(runtime_edition.clone());

    if !runtime_edition.is_custom_edition() {
        match infrastructure::resume_pending_app_update_on_launch() {
            Ok(true) => return Ok(()),
            Ok(false) => {}
            Err(error) => eprintln!("[self-update] Could not resume pending update: {error}"),
        }
    }

    #[cfg(target_os = "windows")]
    if let Err(error) = infrastructure::app_identity::set_windows_process_app_identity() {
        eprintln!("[app-identity] Windows process identity unavailable: {error}");
    }

    let (config, tool_paths) = match AppConfig::load_runtime_with_cache() {
        Ok(runtime) => runtime,
        Err(error) => {
            infrastructure::record_startup_error("cache-initialization", &error);
            eprintln!("[cache-initialization] {error}");
            rfd::MessageDialog::new()
                .set_title("yt-dlp-gui")
                .set_description(error.as_str())
                .set_level(rfd::MessageLevel::Error)
                .show();
            return Ok(());
        }
    };
    infrastructure::run_startup_transient_cleanup(&config, &tool_paths);
    infrastructure::record_startup_checkpoint("config loaded");
    #[cfg(target_os = "windows")]
    match infrastructure::browser_native_messaging::synchronize_browser_integration() {
        Ok(status) => infrastructure::record_startup_event(
            "browser-integration",
            format!("enabled={}", status.enabled),
        ),
        Err(error) => {
            infrastructure::record_startup_error("browser-integration", &error);
            eprintln!("[browser-integration] {error}");
        }
    }
    let startup =
        StartupWindowOptions::from_config(&config, infrastructure::runtime_window_title());
    let platform = gpui_platform_windows::WindowsPlatform::new(false).map_err(|e| e.to_string())?;
    let failure = std::rc::Rc::new(std::cell::RefCell::new(None));
    let error = failure.clone();
    Application::with_platform(std::rc::Rc::new(platform))
        .with_assets(gpui_kit_assets::AllAssets)
        .run(move |cx| {
            gpui_component::init(cx);
            let preferred = startup
                .window_size
                .map(|s| size(px(s.width), px(s.height)))
                .unwrap_or_else(|| {
                    let factor = ui_scale_factor(startup.ui_scale_percent);
                    size(px(480. * factor), px(280. * factor))
                });
            let bounds = match startup.window_position {
                Some(p) => Bounds::new(point(px(p.x), px(p.y)), preferred),
                None => Bounds::centered(None, preferred, cx),
            };
            let options = WindowOptions {
                window_bounds: Some(WindowBounds::Windowed(bounds)),
                ..TitleBar::window_options()
            };
            cx.on_window_closed(|cx, _| {
                if cx.windows().is_empty() {
                    cx.quit()
                }
            })
            .detach();
            let open = cx.open_window(options, move |window, cx| {
                window.set_window_title(&startup.window_title);
                let view = cx.new(|cx| {
                    crate::app::ui::desktop::Desktop::new(config, tool_paths, window, cx)
                });
                cx.new(|cx| Root::new(view, window, cx))
            });
            cx.spawn(async move |cx| {
                if let Err(e) = open.await {
                    infrastructure::record_startup_error("gpui", e.to_string());
                    *error.borrow_mut() = Some(e.to_string());
                    cx.update(|cx| cx.quit());
                } else {
                    cx.update(|cx| cx.activate(true));
                }
            })
            .detach();
        });
    let result = failure.take().map_or(Ok(()), Err);
    infrastructure::cleanup_applied_update();
    if let Ok((config, tools)) = AppConfig::load_runtime() {
        infrastructure::run_startup_transient_cleanup(&config, &tools);
    }
    result
}

#[derive(Clone, Debug)]
struct StartupWindowOptions {
    window_position: Option<WindowPosition>,
    window_size: Option<WindowSize>,
    ui_scale_percent: u16,
    window_title: String,
}

impl StartupWindowOptions {
    fn from_config(config: &AppConfig, window_title: String) -> Self {
        let restored_size = config.window_size.filter(|_| config.remember_window_size);
        let window_size = sanitize_startup_window_size(restored_size);
        let effective_size = window_size
            .map(|size| (size.width, size.height))
            .unwrap_or_else(|| default_window_size(ui_scale_factor(config.ui_scale_percent)));

        let restored_position = config
            .window_position
            .filter(|_| config.remember_window_position);
        let window_position = sanitize_startup_window_position(restored_position, effective_size);

        Self {
            // Issue #10 guardrail: saved YAML from older monitor layouts can restore the
            // window outside the current visible desktop. Sanitize before window bounds are
            // built so GPUI can fall back to a centered startup window instead of appearing
            // to flash and disappear.
            window_position,
            window_size,
            ui_scale_percent: config.ui_scale_percent,
            window_title,
        }
    }
}

fn default_window_size(scale: f32) -> (f32, f32) {
    (480. * scale, 280. * scale)
}

fn ui_scale_factor(percent: u16) -> f32 {
    (percent as f32 / 100.0).clamp(0.8, 2.0)
}

fn sanitize_startup_window_size(size: Option<WindowSize>) -> Option<WindowSize> {
    let Some(size) = size else {
        return None;
    };
    if WindowSize::new(size.width, size.height).is_none() {
        infrastructure::record_startup_event(
            "window-state",
            format!(
                "ignored invalid saved size width={} height={}",
                size.width, size.height
            ),
        );
        return None;
    }

    if let Some(screen) = startup_visible_screen_rect() {
        if size.width > screen.width || size.height > screen.height {
            infrastructure::record_startup_event(
                "window-state",
                format!(
                    "ignored oversized saved size width={} height={} screen={}x{}",
                    size.width, size.height, screen.width, screen.height
                ),
            );
            return None;
        }
    }

    Some(size)
}

fn sanitize_startup_window_position(
    position: Option<WindowPosition>,
    effective_size: (f32, f32),
) -> Option<WindowPosition> {
    let Some(position) = position else {
        return None;
    };
    if WindowPosition::new(position.x, position.y).is_none() {
        infrastructure::record_startup_event(
            "window-state",
            format!(
                "ignored invalid saved position x={} y={}",
                position.x, position.y
            ),
        );
        return None;
    }

    let window_rect = StartupRect {
        x: position.x,
        y: position.y,
        width: effective_size.0,
        height: effective_size.1,
    };
    if let Some(screen) = startup_visible_screen_rect() {
        if !window_rect.has_safe_visible_area_within(screen) {
            infrastructure::record_startup_event(
                "window-state",
                format!(
                    "ignored off-screen saved position x={} y={} size={}x{} screen=({}, {}) {}x{}",
                    position.x,
                    position.y,
                    effective_size.0,
                    effective_size.1,
                    screen.x,
                    screen.y,
                    screen.width,
                    screen.height
                ),
            );
            return None;
        }
    }

    Some(position)
}

#[derive(Clone, Copy, Debug)]
struct StartupRect {
    x: f32,
    y: f32,
    width: f32,
    height: f32,
}

impl StartupRect {
    fn has_safe_visible_area_within(self, other: Self) -> bool {
        const MIN_VISIBLE_EDGE: f32 = 96.0;
        let left = self.x.max(other.x);
        let top = self.y.max(other.y);
        let right = (self.x + self.width).min(other.x + other.width);
        let bottom = (self.y + self.height).min(other.y + other.height);
        (right - left) >= MIN_VISIBLE_EDGE && (bottom - top) >= MIN_VISIBLE_EDGE
    }
}

#[cfg(target_os = "windows")]
fn startup_visible_screen_rect() -> Option<StartupRect> {
    use windows_sys::Win32::UI::WindowsAndMessaging::{
        GetSystemMetrics, SM_CXVIRTUALSCREEN, SM_CYVIRTUALSCREEN, SM_XVIRTUALSCREEN,
        SM_YVIRTUALSCREEN,
    };

    // Use the virtual desktop because a saved window may legitimately live on a secondary
    // monitor, including monitors placed with negative coordinates.
    let x = unsafe { GetSystemMetrics(SM_XVIRTUALSCREEN) } as f32;
    let y = unsafe { GetSystemMetrics(SM_YVIRTUALSCREEN) } as f32;
    let width = unsafe { GetSystemMetrics(SM_CXVIRTUALSCREEN) } as f32;
    let height = unsafe { GetSystemMetrics(SM_CYVIRTUALSCREEN) } as f32;
    if width > 0.0 && height > 0.0 {
        Some(StartupRect {
            x,
            y,
            width,
            height,
        })
    } else {
        None
    }
}

#[cfg(not(target_os = "windows"))]
fn startup_visible_screen_rect() -> Option<StartupRect> {
    None
}
