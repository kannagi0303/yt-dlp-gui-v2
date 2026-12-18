use super::super::controls::SelectionControl;
use super::super::{controls::Button as UiButton, material};
use crate::app::{language::text, state::AppState};
use gpui::{AnyElement, App, Div, Entity, SharedString, Window, div, prelude::*, px};
use gpui_component::{
    Disableable,
    button::Button,
    input::{Input, InputEvent, InputState},
};
use std::collections::HashMap;

// Component updates share a worker. Track only the initiating UI control,
// so the other unavailable actions never display its loading indicator.
type UpdateSource = std::rc::Rc<std::cell::RefCell<Option<SharedString>>>;

pub(super) struct View {
    pub update_source: UpdateSource,
    pub model: Entity<AppState>,
    pub scale: f32,
    pub wake: smol::channel::Sender<()>,
}
impl View {
    pub fn setting(&self, key: &'static str, cx: &App) -> Div {
        super::settings_page::item(self, key, self.t(key, cx))
    }
    pub fn height(&self) -> f32 {
        super::super::semantic_ui_metrics::ACTION_HEIGHT * self.scale
    }
    pub fn t(&self, key: &'static str, cx: &App) -> String {
        text(key, cx)
    }
    pub fn button(
        &self,
        id: impl Into<SharedString>,
        label: impl Into<SharedString>,
        enabled: bool,
        click: impl Fn(&mut AppState) + 'static,
    ) -> Button {
        self.compact_content(Button::new(id.into()).compact(), label.into())
            .disabled(!enabled)
            .on_click(self.action(click))
    }

    pub fn action_button(
        &self,
        id: impl Into<SharedString>,
        label: impl Into<SharedString>,
        enabled: bool,
        click: impl Fn(&mut AppState) + 'static,
    ) -> UiButton {
        self.compact_content(
            UiButton::new(id.into()).scale(self.scale).compact_surface(),
            label.into(),
        )
        .disabled(!enabled)
        .on_click(self.action(click))
    }

    pub fn queue_button(
        &self,
        id: impl Into<SharedString>,
        label: impl Into<SharedString>,
        enabled: bool,
        click: impl Fn(&mut AppState) + 'static,
    ) -> UiButton {
        self.action_button(id, label, enabled, click).compact()
    }

    fn compact_content<B: IntoElement + Styled + ParentElement>(
        &self,
        button: B,
        label: SharedString,
    ) -> B {
        button
            .py_0()
            .min_w_0()
            .h(px(self.height()))
            .px(px(8. * self.scale))
            .text_size(px(13. * self.scale))
            .when(!label.is_empty(), |b| {
                b.min_w(px(
                    super::super::semantic_ui_metrics::STANDARD_ICON_TEXT_BUTTON_WIDTH_MINIMUM
                        * self.scale,
                ))
                .child(label)
            })
    }

    pub fn action<F: Fn(&mut AppState) + 'static>(
        &self,
        click: F,
    ) -> impl Fn(&gpui::ClickEvent, &mut Window, &mut App) + use<F> {
        let model = self.model.clone();
        move |_, _, cx| {
            model.update(cx, |s, cx| {
                click(s);
                cx.notify();
            })
        }
    }

    pub fn updating(&self, id: &str) -> bool {
        self.update_source.borrow().as_deref() == Some(id)
    }

    pub fn update_button(
        &self,
        id: impl Into<SharedString>,
        label: impl Into<SharedString>,
        enabled: bool,
        click: impl Fn(&mut AppState) + 'static,
    ) -> UiButton {
        use super::super::controls::ButtonState;
        let id = id.into();
        let running = self.updating(&id);
        let source = self.update_source.clone();
        let button = self.action_button(id.clone(), label, enabled, move |state| {
            click(state);
            if state.component_update_running() {
                *source.borrow_mut() = Some(id.clone());
            }
        });
        button.when(running, |b| b.state(ButtonState::Loading))
    }

    pub fn check(
        &self,
        id: impl Into<SharedString>,
        label: impl Into<SharedString>,
        checked: bool,
        change: impl Fn(&mut AppState, bool) + 'static,
    ) -> SelectionControl {
        let model = self.model.clone();
        SelectionControl::checkbox(id.into(), label.into(), checked, move |value, cx| {
            model.update(cx, |s, cx| {
                change(s, value);
                cx.notify();
            })
        })
    }
}
pub fn row() -> Div {
    div().flex().flex_row().items_center().gap(px(8.)).min_w_0()
}
pub fn col() -> Div {
    div().flex().flex_col().min_h_0().min_w_0().gap(px(3.))
}
pub fn scroll(id: &'static str) -> gpui::Stateful<Div> {
    col().size_full().id(id).overflow_y_scroll()
}
#[derive(Default)]
pub(super) struct Fields {
    pub update_source: UpdateSource,
    editors: HashMap<String, Entity<Editor>>,
    description: Option<Entity<gpui_component::input::TextareaState>>,
    pub timeline: Option<Entity<super::timeline::Timeline>>,
    pub names: HashMap<u64, Entity<super::output::Name>>,
    pub options: gpui::ScrollHandle,
    pub browser_status: Option<
        Result<crate::infrastructure::native_host_registration::BrowserIntegrationStatus, String>,
    >,
    pub advance: gpui::ScrollHandle,
    pub batch: gpui::ScrollHandle,
    pub subtitle_original: gpui::ScrollHandle,
    pub subtitle_translation: gpui::ScrollHandle,
    pub chapters: gpui::ScrollHandle,
    pub ranges: gpui::ScrollHandle,
    pub gallery: gpui::ScrollHandle,
    pub audio_filters: gpui::ScrollHandle,
    pub format_filters: gpui::ScrollHandle,
    pub video_table: super::format_table::TableScroll,
    pub audio_table: super::format_table::TableScroll,
}
impl Fields {
    pub fn new(state: &AppState) -> Self {
        let fields = Self::default();
        fields
            .options
            .set_offset(gpui::point(px(0.), -px(state.options_root_scroll_offset())));
        fields
            .advance
            .set_offset(gpui::point(px(0.), -px(state.advance_root_scroll_offset())));
        fields
    }
    pub fn remember_scroll(&self, state: &mut AppState) {
        state.remember_options_root_scroll_offset(-f32::from(self.options.offset().y));
        state.remember_advance_root_scroll_offset(-f32::from(self.advance.offset().y));
    }
}
// Keep the scrollbar viewport stationary. Only the inner content tracks
// the offset, so the overlay never contributes to the scrollable extent.
pub fn tracked_scroll(
    id: &'static str,
    handle: gpui::ScrollHandle,
    content: impl IntoElement,
) -> gpui::Stateful<Div> {
    use gpui_component::scroll::ScrollableElement;
    col()
        .relative()
        .size_full()
        .gap_0()
        .overflow_hidden()
        .child(
            col()
                .id("viewport")
                .size_full()
                .overflow_y_scroll()
                .track_scroll(&handle)
                .child(content),
        )
        .vertical_scrollbar(&handle)
        .id(id)
}
struct Editor {
    input: Entity<InputState>,
    _events: gpui::Subscription,
    change: Option<fn(&mut AppState, String)>,
}
impl Fields {
    pub fn description(
        &mut self,
        scale: f32,
        value: &str,
        base: Option<String>,
        hint: &str,
        window: &mut Window,
        cx: &mut App,
    ) -> AnyElement {
        use gpui_component::{
            Sizable,
            input::{Textarea, TextareaState},
        };
        let input = self.description.get_or_insert_with(|| {
            cx.new(|cx| TextareaState::new(window, cx).default_value(value.to_owned()))
        });
        if input.read(cx).presentation().placeholder().as_str() != hint {
            input.update(cx, |s, cx| s.set_placeholder(hint.to_owned(), window, cx));
        }
        if input.read(cx).value().as_ref() != value {
            input.update(cx, |s, cx| s.set_value(value.to_owned(), window, cx));
        }

        use crate::app::widgets::gpui_url;
        use gpui_component::ActiveTheme;
        let runs = gpui_url::description_decorations(
            value,
            cx.theme().is_dark(),
            window.modifiers().control,
            base.is_some(),
        );
        input.update(cx, |s, cx| s.set_decorations(runs, cx));
        let target = input.clone();
        div()
            .size_full()
            .child(
                Textarea::new(input)
                    // Multiline editors already supply their own horizontal padding.
                    .with_size(material::FIELD_SIZE)
                    .readonly(true)
                    .size_full()
                    .appearance(!material::glass_enabled(cx))
                    .rounded(px(0.))
                    .text_size(px(material::FIELD_FONT * scale))
                    .p_0()
                    .py(px(4. * scale)),
            )
            .on_mouse_up(gpui::MouseButton::Left, move |e, _, cx| {
                if e.modifiers.control {
                    let state = target.read(cx);
                    let (index, _) = state.index_for_mouse_position(e.position);
                    if let Some(url) =
                        gpui_url::description_link(&state.value(), index, base.as_deref())
                    {
                        let _ = crate::infrastructure::open_external_url(&url);
                    }
                }
            })
            .into_any_element()
    }

    pub fn input(
        &mut self,
        v: &View,
        id: &str,
        value: &str,
        hint: &str,
        change: Option<fn(&mut AppState, String)>,
        window: &mut Window,
        cx: &mut App,
    ) -> AnyElement {
        let editor = self.editors.entry(id.into()).or_insert_with(|| {
            cx.new(|cx| {
                let model = v.model.clone();
                let input =
                    cx.new(|cx| InputState::new(window, cx).default_value(value.to_string()));
                let events = cx.subscribe(
                    &input,
                    move |this: &mut Editor, input, event: &InputEvent, cx| {
                        if matches!(event, InputEvent::Change)
                            && let Some(change) = this.change
                        {
                            let value = input.read(cx).value().to_string();
                            model.update(cx, |s, cx| {
                                change(s, value);
                                cx.notify()
                            })
                        }
                    },
                );
                Editor {
                    input,
                    _events: events,
                    change,
                }
            })
        });
        let input = editor.read(cx).input.clone();
        if input.read(cx).presentation().placeholder().as_str() != hint {
            input.update(cx, |s, cx| s.set_placeholder(hint.to_owned(), window, cx));
        }
        if input.read(cx).value().as_ref() != value
            && (change.is_none()
                || !input
                    .read(cx)
                    .presentation()
                    .focus_handle()
                    .is_focused(window))
        {
            input.update(cx, |input, cx| {
                input.set_value(value.to_owned(), window, cx)
            });
        }

        use crate::app::widgets::gpui_url;
        use gpui_component::ActiveTheme;
        let dark = cx.theme().is_dark();
        if id == "proxy" || id == "login-url" || id.starts_with("path-") || id == "cookie-path" {
            input.update(cx, |s, cx| {
                let value = s.value();
                let decorations = if id == "proxy" || id == "login-url" {
                    gpui_url::decorations(&value, dark)
                } else {
                    gpui_url::path_decorations(&value, dark)
                };
                s.set_decorations(decorations, cx)
            })
        }
        // Title and range editors already have a panel supplied by their page.
        let page_panel = matches!(id, "single-title" | "range-date" | "range-count");
        let glass = material::glass_enabled(cx);
        let settings_panel = glass
            && (matches!(
                id,
                "proxy" | "impersonate" | "rate" | "cookie-path" | "limit" | "scale"
            ) || id.starts_with("path-"));
        let square = page_panel || settings_panel;
        let editor = Input::new(&input)
            .appearance(!(square && glass))
            .rounded(px(if square { 0. } else { material::WINDOW_RADIUS }))
            .text_size(px(material::FIELD_FONT * v.scale))
            .px(if square {
                material::FIELD_SIZE.input_px()
            } else {
                px(6. * v.scale)
            })
            .py_0()
            .disabled(id == "cookie-path")
            .readonly(change.is_none())
            .cleanable(false)
            .size_full();
        if settings_panel {
            material::field_surface(editor, glass).into_any_element()
        } else {
            editor.into_any_element()
        }
    }
}

pub fn choices<T: Clone + PartialEq + 'static>(
    v: &View,
    key: &'static str,
    current: T,
    items: impl IntoIterator<Item = (T, String)>,
    set: fn(&mut AppState, T),
    cx: &App,
) -> Div {
    v.setting(key, cx).child(choice_menu(
        v,
        key,
        current,
        items,
        set,
        None,
        (key == "options.cache_location").then(|| {
            v.model.read(cx).ui_i18n_text_with_replacements(
                "options.cache_location.active_path",
                &[("path", &v.model.read(cx).cache_location_display())],
            )
        }),
    ))
}
pub fn choice_menu<T: Clone + PartialEq + 'static>(
    v: &View,
    key: &'static str,
    current: T,
    items: impl IntoIterator<Item = (T, String)>,
    set: fn(&mut AppState, T),
    display: Option<String>,
    tooltip: Option<String>,
) -> Div {
    use gpui_component::menu::PopupMenuItem;
    let items: Vec<_> = items.into_iter().collect();
    let label = display
        .or_else(|| {
            items
                .iter()
                .find(|(t, _)| *t == current)
                .map(|(_, label)| label.clone())
        })
        .unwrap_or_default();
    let owner = v.model.clone();
    div().min_w_0().max_w_full().child(
        UiButton::new(key)
            .scale(v.scale)
            .compact_surface()
            .py_0()
            .h(px(v.height()))
            .px(px(8. * v.scale))
            .min_w(px(100. * v.scale))
            .max_w_full()
            .label(label)
            .when_some(tooltip, |b, hint| b.tooltip(hint))
            .dropdown_caret(true)
            .dropdown_menu(move |mut menu, _, _| {
                for (value, label) in &items {
                    let target = owner.clone();
                    let value = value.clone();
                    menu = menu.item(
                        PopupMenuItem::new(label.clone())
                            .checked(value == current)
                            .on_click(move |_, _, cx| {
                                target.update(cx, |s, cx| {
                                    set(s, value.clone());
                                    cx.notify();
                                })
                            }),
                    )
                }
                menu
            }),
    )
}

pub fn form_section(v: &View, key: &'static str, cx: &App) -> Div {
    super::settings_page::heading(v, v.t(key, cx), cx)
}
