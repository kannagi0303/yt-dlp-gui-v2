use super::{gpui_frame::WindowFrame, gpui_main::MainPage};
use crate::{
    app::state::{AppState, AppTab, thumbnail_surface::GpuiThumbnails},
    infrastructure::{
        self, AppConfig, ToolPaths,
        yaml_store::{YamlChange, YamlWatch, watch},
    },
};
use gpui::{App, Context, Entity, Window, div, prelude::*, px};
use raw_window_handle::{HasWindowHandle, RawWindowHandle};
use std::time::Duration;
mod advance;
mod components;
mod controls;
mod format_filters;
mod format_table;
mod gallery_picker;
mod logs;
mod music_row;
mod output;
mod pickers;
mod prompts;
mod queue;
mod settings;
mod settings_page;
mod standard_card;
mod timeline;
use controls::View;

pub(crate) struct Desktop {
    model: Entity<AppState>,
    frame: WindowFrame,
    main: MainPage,
    _watch: Option<YamlWatch>,
    _events: Vec<gpui::Subscription>,
    wake: smol::channel::Sender<()>,
    timer: Option<gpui::Task<()>>,
    top: Option<bool>,
    scale: u16,
    fields: controls::Fields,
    prompt_open: bool,
}
impl Desktop {
    pub(crate) fn new(
        config: AppConfig,
        tools: ToolPaths,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) -> Self {
        let scale = config.ui_scale_percent;
        let model = cx.new(|_| AppState::from_runtime(config, tools));
        let frame = WindowFrame::new(model.clone(), window, cx);
        let main = MainPage::new(model.clone(), window, cx);
        let events = vec![
            cx.observe(&model, |_, _, cx| cx.notify()),
            cx.on_release(|this, cx| {
                this._watch.take();
                infrastructure::passive_use_events::close_desktop_checks();
                this.model.update(cx, |s, _| {
                    this.fields.remember_scroll(s);
                    s.save_persisted_ui_view_state();
                    s.stop_music_playback();
                    s.cleanup_active_download_processes();
                });
            }),
        ];
        let (tx, rx) = smol::channel::bounded(1);
        let watch = watch(
            &infrastructure::runtime_config_file_path(),
            &[],
            move |event| match event {
                YamlChange::Snapshot(_) | YamlChange::Changed { .. } => {
                    let _ = tx.try_send(());
                }
                YamlChange::Invalidated(err) | YamlChange::Stopped(err) => {
                    eprintln!("[shared-yaml] {err}")
                }
            },
        )
        .map_err(|e| eprintln!("[shared-yaml] {e}"))
        .ok();
        cx.spawn(async move |this, cx| {
            while rx.recv().await.is_ok() {
                if this
                    .update(cx, |this, cx| {
                        this.model.update(cx, |s, cx| {
                            s.refresh_browser_shared_settings();
                            infrastructure::refresh_passive_gallery_update(
                                &mut s.component_update_snapshot,
                            );
                            cx.notify();
                        })
                    })
                    .is_err()
                {
                    break;
                }
            }
        })
        .detach();
        let (wake, rx) = smol::channel::bounded(1);
        cx.spawn(async move |this, cx| {
            while rx.recv().await.is_ok() {
                if this.update(cx, |_, cx| cx.notify()).is_err() {
                    break;
                }
            }
        })
        .detach();
        window.activate_window();
        let fields = controls::Fields::new(model.read(cx));
        Self {
            model,
            frame,
            main,
            _watch: watch,
            _events: events,
            wake,
            timer: None,
            top: None,
            scale,
            fields,
            prompt_open: false,
        }
    }

    fn sync(
        &mut self,
        window: &mut Window,
        cx: &mut App,
        surface: &GpuiThumbnails,
    ) -> Option<Duration> {
        let bounds = window.bounds();
        self.model.update(cx, |s, _| {
            let config = &mut s.config;
            if self.top != Some(config.keep_window_on_top) {
                use windows_sys::Win32::UI::WindowsAndMessaging::*;
                if let Ok(handle) = window.window_handle()
                    && let RawWindowHandle::Win32(hwnd) = handle.as_raw()
                {
                    let order = if config.keep_window_on_top {
                        HWND_TOPMOST
                    } else {
                        HWND_NOTOPMOST
                    };
                    unsafe {
                        SetWindowPos(
                            hwnd.hwnd.get() as _,
                            order,
                            0,
                            0,
                            0,
                            0,
                            SWP_NOACTIVATE | SWP_NOMOVE | SWP_NOSIZE,
                        );
                    }
                    self.top = Some(config.keep_window_on_top);
                }
            }
            if self.scale != config.ui_scale_percent {
                let ratio = config.ui_scale_percent as f32 / self.scale.max(1) as f32;
                self.scale = config.ui_scale_percent;
                window.resize(gpui::size(
                    bounds.size.width * ratio,
                    bounds.size.height * ratio,
                ));
            } else if !window.is_maximized() && !window.is_fullscreen() && !window.window_handle().is_ok_and(|handle| matches!(handle.as_raw(), RawWindowHandle::Win32(hwnd) if unsafe { windows_sys::Win32::UI::WindowsAndMessaging::IsIconic(hwnd.hwnd.get() as _) != 0 })) {
                let mut changed = false;
                if config.remember_window_position
                    && let Some(p) = infrastructure::WindowPosition::new(
                        bounds.origin.x.into(),
                        bounds.origin.y.into(),
                    )
                    && config.window_position != Some(p)
                {
                    config.window_position = Some(p);
                    changed = true;
                }
                if config.remember_window_size
                    && let Some(sz) = infrastructure::WindowSize::new(
                        bounds.size.width.into(),
                        bounds.size.height.into(),
                    )
                    && config.window_size != Some(sz)
                {
                    config.window_size = Some(sz);
                    changed = true;
                }
                if changed {
                    let _ = config.save();
                }
            }
            s.poll_background_work();
            s.poll_thumbnail_work(surface);
            s.poll_clipboard_monitor();
            s.poll_delivery_conflict_preview(surface);
            if s.active_tab == AppTab::Prepare && !s.should_show_prepare_tab() {
                s.active_tab = AppTab::Main;
            }
            if s.should_show_prepare_tab()
                && !matches!(s.active_tab, AppTab::Options | AppTab::About)
                && !(s.active_tab == AppTab::Log && s.config.show_log_tab)
            {
                s.active_tab = AppTab::Prepare;
            }
            if s.active_tab == AppTab::Log && !s.config.show_log_tab {
                s.active_tab = AppTab::Options;
            }
            if s.has_active_work() || s.has_music_playback_activity() {
                Some(Duration::from_millis(100))
            } else if s.has_loading_thumbnails() {
                Some(Duration::from_millis(250))
            } else if s.clipboard_monitor_enabled() {
                Some(Duration::from_millis(800))
            } else {
                None
            }
        })
    }
}
impl Render for Desktop {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let surface = GpuiThumbnails {
            wake: self.wake.clone(),
            scale: window.scale_factor(),
            next_frame: Default::default(),
        };
        let delay = self.sync(window, cx, &surface);
        let scale = (self.scale as f32 / 100.).clamp(0.8, 2.);
        let main = &mut self.main;
        let fields = &mut self.fields;
        let root = self.frame.render(window, cx, |model, layers, window, cx| {
            if !model.read(cx).component_update_running() {
                fields.update_source.borrow_mut().take();
            }
            let view = View {
                update_source: fields.update_source.clone(),
                wake: surface.wake.clone(),
                model: model.clone(),
                scale,
            };
            let modal = prompts::dialog(&view, fields, window, cx);
            let open = modal.is_some() || model.read(cx).pending_delivery_conflict().is_some();
            if open && !self.prompt_open {
                window.blur(cx);
            }
            self.prompt_open = open;
            let s = model.read(cx);
            if modal.is_none() && s.pending_delivery_conflict().is_some() {
                model.update(cx, |s, _| s.start_delivery_conflict_preview(&surface));
                return prompts::delivery(&view, cx);
            }
            let mut page = div().relative().size_full().min_h_0().flex().flex_col();
            let content = if s.gallery_range_picker.item_id.is_some() {
                gallery_picker::gallery(&view, fields, window, cx)
            } else if s.format_picker.open {
                pickers::formats(&view, fields, window, cx)
            } else {
                match s.active_tab {
                    AppTab::Main => main
                        .render(
                            model,
                            |safe, progress, window, cx| {
                                queue::render(&view, fields, &surface, safe, progress, window, cx)
                            },
                            layers,
                            13.,
                            15. * scale,
                            view.height(),
                            8.,
                            window,
                            cx,
                        )
                        .into_any_element(),
                    tab => settings::render(&view, tab, fields, window, cx),
                }
            };
            page = page.child(content).children(modal);
            page.into_any_element()
        });
        self.model.update(cx, |s, _| {
            s.finish_delivery_name_prediction_frame(&surface);
            s.save_queue_if_changed()
        });
        self.timer = delay
            .into_iter()
            .chain(surface.next_frame.get())
            .min()
            .map(|delay| {
                cx.spawn(async move |this, cx| {
                    smol::Timer::after(delay).await;
                    let _ = this.update(cx, |_, cx| cx.notify());
                })
            });
        root.text_size(px(13. * scale)).line_height(px(15. * scale))
    }
}
