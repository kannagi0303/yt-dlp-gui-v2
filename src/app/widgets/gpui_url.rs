//! Apply Dev URL byte ranges to the actual editor, including during IME edits.
use super::url_syntax::{SegmentKind, collect_segments, collect_tag_segments};

use crate::app::{
    gpui_preferences,
    state::{AppMode, AppState},
};
use gpui::{
    App, AppContext, Context, Entity, HighlightStyle, Hsla, Subscription, Window, rgb, rgba,
};
use gpui_component::{
    ActiveTheme, Theme,
    input::{Input, InputEvent, InputState, TextDecoration},
};

pub(crate) struct UrlField {
    input: Entity<InputState>,
    hint: String,
    wake: smol::channel::Sender<()>,
    _subscriptions: [Subscription; 2],
}

impl UrlField {
    pub(crate) fn new(
        state: Entity<AppState>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) -> Self {
        let value = state.read(cx).url_input.clone();
        let input = cx.new(|cx| InputState::new(window, cx).default_value(value));
        let (wake, rx) = smol::channel::bounded(1);
        cx.spawn(async move |_, cx| {
            while rx.recv().await.is_ok() {
                cx.update(|cx| cx.refresh_windows());
            }
        })
        .detach();
        let edits = cx.subscribe(
            &input,
            move |this, input, event: &InputEvent, cx| match event {
                InputEvent::Change => {
                    this.recolor(cx);
                    let text = input.read(cx).value();
                    state.update(cx, |state, cx| {
                        if state.url_input_locked() || state.url_input == text.as_ref() {
                            return;
                        }
                        state.url_input = text.to_string();
                        this.preview(state);
                        cx.notify();
                    });
                }
                InputEvent::PressEnter { .. } => state.update(cx, |state, cx| {
                    if state.app_mode() == AppMode::Origin && !state.url_input_locked() {
                        state.run_primary_url_action();
                        cx.notify();
                    }
                }),
                _ => {}
            },
        );
        let theme = cx.observe_global::<Theme>(|this, cx| this.recolor(cx));
        let field = Self {
            input,
            hint: String::new(),
            wake,
            _subscriptions: [edits, theme],
        };
        field.recolor(cx);
        field
    }

    fn preview(&self, state: &mut AppState) {
        let wake = self.wake.clone();
        state.refresh_url_preview_with(move || {
            let _ = wake.try_send(());
        });
    }

    pub(crate) fn control(
        &mut self,
        state: &mut AppState,
        window: &mut Window,
        cx: &mut App,
    ) -> Input {
        self.preview(state);
        let hint = gpui_preferences::text("main.url_hint", state, cx);
        self.input.update(cx, |input, cx| {
            if self.hint != hint {
                input.set_placeholder(hint.clone(), window, cx);
                self.hint = hint;
            }
            if input.value().as_str() != state.url_input {
                input.set_value(state.url_input.clone(), window, cx);
                input.set_decorations(decorations(&state.url_input, cx.theme().is_dark()), cx);
            }
        });
        Input::new(&self.input)
            .disabled(state.url_input_locked())
            .cleanable(false)
    }

    fn recolor(&self, cx: &mut App) {
        self.input.update(cx, |input, cx| {
            let decorations = decorations(&input.value(), cx.theme().is_dark());
            input.set_decorations(decorations, cx);
        });
    }
}

fn run(range: std::ops::Range<usize>, kind: Option<SegmentKind>, dark: bool) -> TextDecoration {
    let color = |night, day| Hsla::from(rgb(if dark { night } else { day }));
    let domain = color(0x9acd32, 0x008020);
    let tint = match kind {
        None => color(0xd7d7d7, 0x3c3c3c),
        Some(kind) => match kind {
            SegmentKind::Slash => color(0x2eabfe, 0x005ce6),
            SegmentKind::Domain => domain,
            SegmentKind::FileName if dark => rgba(0x8c8c8c99).into(),
            SegmentKind::FileName => rgb(0x525860).into(),
        },
    };
    TextDecoration::new(
        range,
        HighlightStyle {
            color: Some(tint),
            ..Default::default()
        },
    )
}
pub(crate) fn path_decorations(path: &str, dark: bool) -> Vec<TextDecoration> {
    let mut runs = vec![];
    super::url_syntax::path_runs(path, |range, kind| runs.push(run(range, kind, dark)));
    runs
}
pub(crate) fn decorations(text: &str, dark: bool) -> Vec<TextDecoration> {
    let mut spans = collect_segments(text);
    if spans.is_empty() {
        spans.extend(collect_tag_segments(text).into_iter().map(|(start, end)| {
            super::url_syntax::Segment {
                start,
                end,
                kind: SegmentKind::Domain,
            }
        }));
    }
    let mut cursor = 0;
    let mut result = Vec::new();
    for span in spans {
        if cursor < span.start {
            result.push(run(cursor..span.start, None, dark));
        }
        result.push(run(span.start..span.end, Some(span.kind), dark));
        cursor = span.end;
    }
    if cursor < text.len() {
        result.push(run(cursor..text.len(), None, dark));
    }
    result
}

use super::url_syntax::parse_outer_span;
#[derive(Clone, Copy)]
enum AppTextBoxTokenKind {
    Url,
    Tag,
}

#[derive(Clone, Copy)]
struct AppTextBoxToken {
    start: usize,
    end: usize,
    kind: AppTextBoxTokenKind,
}

fn collect_description_tokens(text: &str) -> Vec<AppTextBoxToken> {
    let mut tokens = Vec::new();
    let mut index = 0usize;

    while index < text.len() {
        let rest = &text[index..];
        if rest.starts_with("http://") || rest.starts_with("https://") {
            if let Some(parsed) = parse_outer_span(rest) {
                let end = index + parsed.span_end;
                tokens.push(AppTextBoxToken {
                    start: index,
                    end,
                    kind: AppTextBoxTokenKind::Url,
                });
                index = end;
                continue;
            }
        }

        let Some(ch) = rest.chars().next() else {
            break;
        };
        if ch == '#' || ch == '＃' {
            let start = index;
            let mut end = index + ch.len_utf8();
            for next in text[end..].chars() {
                if next == '_' || next.is_alphanumeric() {
                    end += next.len_utf8();
                } else {
                    break;
                }
            }
            if end > start + ch.len_utf8() {
                tokens.push(AppTextBoxToken {
                    start,
                    end,
                    kind: AppTextBoxTokenKind::Tag,
                });
                index = end;
                continue;
            }
        }

        index += ch.len_utf8();
    }

    tokens
}

fn hashtag_url(base_url: &str, tag: &str) -> Option<String> {
    let base = base_url.trim();
    if base.is_empty() {
        return None;
    }
    let tag = tag
        .trim()
        .trim_start_matches('#')
        .trim_start_matches('＃')
        .trim();
    if tag.is_empty() || tag.chars().any(char::is_whitespace) {
        return None;
    }
    Some(format!("{}{}", base, percent_encode_path_segment(tag)))
}

fn percent_encode_path_segment(value: &str) -> String {
    let mut encoded = String::new();
    for byte in value.as_bytes() {
        match *byte {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'.' | b'_' | b'~' => {
                encoded.push(*byte as char);
            }
            _ => {
                use std::fmt::Write as _;
                let _ = write!(&mut encoded, "%{:02X}", byte);
            }
        }
    }
    encoded
}

pub(crate) fn description_decorations(
    text: &str,
    dark: bool,
    ctrl: bool,
    tags: bool,
) -> Vec<TextDecoration> {
    collect_description_tokens(text)
        .into_iter()
        .map(|token| {
            let link = matches!(token.kind, AppTextBoxTokenKind::Url);
            let color = match (link, dark) {
                (true, true) => 0x2eabfe,
                (true, false) => 0x005ce6,
                (false, true) => 0x9acd32,
                (false, false) => 0x008020,
            };
            TextDecoration::new(
                token.start..token.end,
                HighlightStyle {
                    color: Some(rgb(color).into()),
                    underline: (ctrl && (link || tags)).then(|| gpui::UnderlineStyle {
                        thickness: gpui::px(1.),
                        ..Default::default()
                    }),
                    ..Default::default()
                },
            )
        })
        .collect()
}
pub(crate) fn description_link(text: &str, index: usize, base: Option<&str>) -> Option<String> {
    let token = collect_description_tokens(text)
        .into_iter()
        .find(|t| index >= t.start && index <= t.end)?;
    let value = &text[token.start..token.end];
    match token.kind {
        AppTextBoxTokenKind::Url => Some(value.to_owned()),
        AppTextBoxTokenKind::Tag => hashtag_url(base?, value),
    }
}
