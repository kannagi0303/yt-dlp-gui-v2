use super::controls::*;
use crate::app::state::ToolLogStatus;
use gpui::{AnyElement, App, Div, Hsla, Window, div, prelude::*, px};
use gpui_component::ActiveTheme;

pub(super) fn render(v: &View, window: &Window, cx: &App) -> AnyElement {
    let s = v.model.read(cx);
    let messages = s.languages.current();
    let log = messages.scope("log");
    let [time_label, status_label, mode_label, action_label] =
        ["Time", "Status", "Mode", "Action"].map(|name| log.text(name));
    let unit = |n: f32| px(n * v.scale);
    let dark = cx.theme().is_dark();
    let style = window.text_style();
    let measure = |text: &str| {
        window
            .text_system()
            .shape_line(
                text.to_owned().into(),
                unit(13.),
                &[style.to_run(text.len())],
                None,
            )
            .width
    };
    let column = |width: gpui::Pixels, min, max| (width + unit(28.)).clamp(unit(min), unit(max));
    let time_width = column(
        s.tool_log_actions()
            .iter()
            .map(|a| measure(&a.timestamp))
            .fold(measure(&time_label), gpui::Pixels::max),
        74.,
        96.,
    );
    let status_width = column(
        [status_label.as_str(), "✓", "✕", "·", "…"]
            .map(measure)
            .into_iter()
            .max()
            .unwrap(),
        36.,
        58.,
    );
    let mode_width = column(
        [
            mode_label.as_str(),
            "origin",
            "audio",
            "normal",
            "yt-dlp",
            "ffmpeg",
            "ffprobe",
            "app",
        ]
        .map(measure)
        .into_iter()
        .max()
        .unwrap(),
        76.,
        124.,
    );
    let cells = |time: &str, status: &str, mode: &str, action: &str| -> Div {
        let color = match status {
            "…" => {
                if dark {
                    0x9cdcfe
                } else {
                    0x0066b4
                }
            }
            "✓" => 0x46a06e,
            "↺" => 0xbe9146,
            "✕" => 0xd25050,
            _ => {
                if dark {
                    0xa0a0a0
                } else {
                    0x5a5a5a
                }
            }
        };
        let column = |width| div().w(width).flex_none().truncate().text_center();
        row()
            .gap_0()
            .text_size(unit(12.5))
            .child(column(time_width).child(time.to_owned()))
            .child(
                column(status_width)
                    .when(
                        matches!(status, "…" | "✓" | "↺" | "✕" | "·"),
                        |d| d.text_color(gpui::rgb(color)).text_size(unit(14.)),
                    )
                    .child(status.to_owned()),
            )
            .child(column(mode_width).child(mode.to_owned()))
            .child(
                div()
                    .flex_1()
                    .min_w_0()
                    .px(unit(6.))
                    .truncate()
                    .child(action.to_owned()),
            )
    };
    let mut table = scroll("log-action-table-scroll").flex_1().gap_0();
    if s.tool_log_actions().is_empty() {
        table = table.child(log.key("Empty", "No command logs yet."));
    }
    let mut selected = None;
    for action in s.tool_log_actions() {
        let id = action.id;
        let expanded = s.log_viewer_expanded_action() == Some(id);
        let model = v.model.clone();
        table = table.child(
            cells(
                &action.timestamp,
                status_symbol(action.status),
                &action.mode,
                &format!("{} {}", if expanded { "▾" } else { "▸" }, action.action),
            )
            .id(format!("log-{id}"))
            .h(unit(19.))
            .flex_none()
            .border_b(unit(1.))
            .border_color(cx.theme().border)
            .when(expanded, |r| r.bg(cx.theme().selection))
            .hover(|r| r.bg(cx.theme().button_hover))
            .on_click(move |_, _, cx| {
                model.update(cx, |s, cx| {
                    s.set_log_viewer_selected_step(None);
                    s.set_log_viewer_expanded_action((!expanded).then_some(id));
                    cx.notify()
                })
            }),
        );
        if expanded {
            for step in &action.steps {
                let id = step.id;
                let model = v.model.clone();
                let active = s.log_viewer_selected_step() == Some(id);
                if active {
                    selected = Some(step)
                }
                table = table.child(
                    cells(
                        "",
                        status_symbol(step.status),
                        &step.tool,
                        &format!("› {}", step.action),
                    )
                    .id(format!("step-{id}"))
                    .h(unit(18.))
                    .flex_none()
                    .when(active, |r| r.bg(cx.theme().selection))
                    .hover(|r| r.bg(cx.theme().button_hover))
                    .on_click(move |_, _, cx| {
                        model.update(cx, |s, cx| {
                            s.set_log_viewer_selected_step(Some(id));
                            cx.notify()
                        })
                    }),
                );
            }
        }
    }
    let mut root = col()
        .size_full()
        .gap_0()
        .child(
            cells(&time_label, &status_label, &mode_label, &action_label)
                .h(unit(20.))
                .bg(gpui::rgb(if dark { 0x0a0a0a } else { 0xffffff }))
                .text_size(unit(13.))
                .border_b(unit(1.))
                .border_color(cx.theme().border)
                .flex_none(),
        )
        .child(table);
    if let Some(step) = selected {
        let command = row().flex_wrap().children(
            display_command_tokens(&step.command)
                .into_iter()
                .enumerate()
                .map(|(i, token)| {
                    div()
                        .text_color(command_token_color(cx, i, &token))
                        .child(token)
                }),
        );
        let mut panel = col()
            .id("command-detail")
            .overflow_y_scroll()
            .font_family("Consolas")
            .border_1()
            .border_color(cx.theme().border)
            .p(px(4.))
            .child(command);
        if let Some(detail) = step
            .detail
            .as_deref()
            .map(str::trim)
            .filter(|s| !s.is_empty())
        {
            panel = panel.child(detail.to_owned())
        }
        root = root.child(panel)
    }
    root.into_any_element()
}
fn status_symbol(status: ToolLogStatus) -> &'static str {
    match status {
        ToolLogStatus::Running => "…",
        ToolLogStatus::Success => "✓",
        ToolLogStatus::Recovered => "↺",
        ToolLogStatus::Failed => "✕",
        ToolLogStatus::Skipped => "·",
    }
}

fn display_command_tokens(command: &str) -> Vec<String> {
    let tokens = command_tokens(command);
    let mut visible = Vec::with_capacity(tokens.len());
    let mut index = 0;

    while index < tokens.len() {
        let token = &tokens[index];

        if is_hidden_command_option_with_inline_value(token)
            || is_hidden_command_standalone_token(token)
            || is_hidden_command_plumbing_value(token)
        {
            index += 1;
            continue;
        }

        if is_hidden_command_option_with_next_value(token) {
            index += 1;
            if index < tokens.len() {
                index += 1;
            }
            continue;
        }

        let display_token = if visible.is_empty() {
            display_tool_token(token)
        } else {
            token.clone()
        };
        visible.push(display_token);
        index += 1;
    }

    visible
}

fn display_tool_token(token: &str) -> String {
    let trimmed = token.trim_matches('"');
    let name = trimmed
        .rsplit(['/', '\\'])
        .next()
        .unwrap_or(trimmed)
        .trim_end_matches(".exe");
    match name.to_ascii_lowercase().as_str() {
        "yt-dlp" | "yt_dlp" => "yt-dlp".to_owned(),
        "ffmpeg" => "ffmpeg".to_owned(),
        "ffprobe" => "ffprobe".to_owned(),
        _ => name.to_owned(),
    }
}

fn is_hidden_command_option_with_next_value(token: &str) -> bool {
    matches!(
        token,
        // App-managed infrastructure arguments. They remain in the raw command
        // for debug/export, but the default viewer hides them so the command
        // reads like the user's actual operation.
        "--ffmpeg-location"
            | "--js-runtimes"
            | "--cache-dir"
            | "--paths"
            | "--config-location"
            | "--config-locations"
            | "--progress-template"
            | "--print"
            | "-P"
    )
}

fn is_hidden_command_option_with_inline_value(token: &str) -> bool {
    token.starts_with("--ffmpeg-location=")
        || token.starts_with("--js-runtimes=")
        || token.starts_with("--cache-dir=")
        || token.starts_with("--paths=")
        || token.starts_with("--config-location=")
        || token.starts_with("--config-locations=")
        || token.starts_with("--progress-template=")
        || token.starts_with("--print=")
        || token.starts_with("-P=")
        || (token.starts_with("-P") && token.contains("temp:"))
}

fn is_hidden_command_standalone_token(token: &str) -> bool {
    matches!(token, "--progress" | "--newline")
}

fn is_hidden_command_plumbing_value(token: &str) -> bool {
    token.starts_with("deno:")
        || token.starts_with("temp:")
        || token == "<ffmpeg>"
        || token == "<deno>"
        || token.starts_with("[yt-dlp],")
        || token.starts_with("after_move:")
}

fn command_tokens(command: &str) -> Vec<String> {
    let mut tokens = Vec::new();
    let mut current = String::new();
    let mut quote: Option<char> = None;

    for ch in command.chars() {
        match quote {
            Some(active_quote) => {
                current.push(ch);
                if ch == active_quote {
                    quote = None;
                }
            }
            None if ch == '\'' || ch == '"' => {
                current.push(ch);
                quote = Some(ch);
            }
            None if ch.is_whitespace() => {
                if !current.is_empty() {
                    tokens.push(std::mem::take(&mut current));
                }
            }
            None => current.push(ch),
        }
    }

    if !current.is_empty() {
        tokens.push(current);
    }

    tokens
}

fn command_token_color(cx: &App, index: usize, token: &str) -> Hsla {
    // Shell-like palette: command names in blue, options in cyan, strings/targets in warm
    // tones, and placeholders muted.  This keeps the command readable without turning the
    // log viewer into a full terminal emulator.
    if index == 0 || matches!(token, "yt-dlp" | "ffmpeg" | "ffprobe") {
        return if cx.theme().is_dark() {
            gpui::rgb(0x569cd6).into()
        } else {
            gpui::rgb(0x005ca0).into()
        };
    }

    if token.starts_with('-') {
        return if cx.theme().is_dark() {
            gpui::rgb(0x9cdcfe).into()
        } else {
            gpui::rgb(0x0066b4).into()
        };
    }

    if token.starts_with('<') && token.ends_with('>') {
        return cx.theme().muted_foreground;
    }

    if token.starts_with("http://") || token.starts_with("https://") {
        return if cx.theme().is_dark() {
            gpui::rgb(0xce9178).into()
        } else {
            gpui::rgb(0xa55523).into()
        };
    }

    if token.contains('=') || token.contains(':') || token.contains('.') {
        return if cx.theme().is_dark() {
            gpui::rgb(0xb5cea8).into()
        } else {
            gpui::rgb(0x437e37).into()
        };
    }

    cx.theme().foreground
}
