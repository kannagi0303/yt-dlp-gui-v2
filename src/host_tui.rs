//! Interactive Host only. Native Messaging, MCP and workers never enter here.
use crate::infrastructure::native_host_registration::{
    self as registration, BrowserIntegrationOwner as Owner, MenuRegistration,
};
use crossterm::{
    cursor::{Hide, MoveTo, Show},
    event::{self, Event, KeyCode, KeyEventKind, KeyModifiers},
    execute, queue,
    style::{Color, Print, ResetColor, SetBackgroundColor, SetForegroundColor as Ink},
    terminal::{self, Clear, ClearType, EnterAlternateScreen, LeaveAlternateScreen},
};
use std::io::{self, IsTerminal, Write};

struct Terminal;
impl Drop for Terminal {
    fn drop(&mut self) {
        let _ = execute!(io::stdout(), ResetColor, Show, LeaveAlternateScreen);
        let _ = terminal::disable_raw_mode();
    }
}

fn open_console() -> io::Result<Terminal> {
    use windows_sys::Win32::System::Console::{
        ATTACH_PARENT_PROCESS, AllocConsole, AttachConsole, GetConsoleCP,
    };
    // Release builds retain the Windows subsystem to avoid flashing a console
    // for browser launches. Attach/allocate only for an explicit interactive run.
    unsafe {
        if GetConsoleCP() == 0 && AttachConsole(ATTACH_PARENT_PROCESS) == 0 && AllocConsole() == 0 {
            return Err(io::Error::last_os_error());
        }
    }
    if !io::stdin().is_terminal() || !io::stdout().is_terminal() {
        return Err(io::Error::other("An interactive console is required."));
    }
    terminal::enable_raw_mode()?;
    let guard = Terminal;
    execute!(io::stdout(), EnterAlternateScreen, Hide)?;
    Ok(guard)
}

#[derive(Clone, Copy)]
enum Action {
    Host,
    Gui,
    Unregister,
    Exit,
}
const ACTIONS: [Action; 4] = [Action::Host, Action::Gui, Action::Unregister, Action::Exit];

impl Action {
    fn label(self) -> &'static str {
        match self {
            Self::Host => "Register yt-dlp-host.exe",
            Self::Gui => "Register yt-dlp-gui.exe",
            Self::Unregister => "Unregister",
            Self::Exit => "Exit",
        }
    }
    fn enabled(self, state: Option<&MenuRegistration>) -> bool {
        match self {
            Self::Host => state.is_some_and(|s| s.host_available),
            Self::Gui => state.is_some_and(|s| s.gui_available && s.owner != Some(Owner::Gui)),
            Self::Unregister => state.is_some_and(|s| s.registered),
            Self::Exit => true,
        }
    }
}

fn terminal_text(value: &str) -> String {
    value
        .chars()
        .map(|c| if c.is_control() { ' ' } else { c })
        .collect()
}

fn draw(
    exe: &str,
    state: Option<&MenuRegistration>,
    selected: usize,
    message: &str,
) -> io::Result<()> {
    let mut out = io::stdout().lock();
    let registered = match state {
        None => "Unavailable",
        Some(s) => match s.owner {
            Some(Owner::Host) if s.host_available => "Host (legacy path)",
            Some(Owner::Host) => "yt-dlp-host.exe",
            Some(Owner::Gui) => "yt-dlp-gui.exe",
            None if s.complete => "Other installation",
            None if s.registered => "Incomplete",
            None => "None",
        },
    };
    queue!(
        out,
        ResetColor,
        Clear(ClearType::All),
        MoveTo(0, 0),
        Ink(Color::White),
        Print(concat!(
            "  yt-dlp-gui  ",
            env!("YT_DLP_GUI_BUILD_DATE"),
            "\r\n\r\n"
        )),
        Ink(Color::Cyan),
        Print("  AI Agent (MCP STDIO)\r\n"),
        Ink(Color::Grey),
        Print("    Command     "),
        Ink(Color::White),
        Print(exe),
        Ink(Color::Grey),
        Print("\r\n    Arguments   "),
        Ink(Color::White),
        Print("--mcp\r\n\r\n"),
        Ink(Color::Cyan),
        Print("  Browser Host (Native Messaging)\r\n"),
        Ink(Color::Grey),
        Print("    Registered  "),
        Ink(if state.is_some_and(|s| s.complete) {
            Color::Green
        } else {
            Color::DarkGrey
        }),
        Print(registered)
    )?;
    if let Some(state) = state {
        for path in &state.paths {
            queue!(
                out,
                Ink(Color::Grey),
                Print("\r\n    Path        "),
                Ink(Color::White),
                Print(terminal_text(path))
            )?;
        }
    }
    queue!(
        out,
        Ink(Color::Grey),
        Print("\r\n    Browsers    Chrome / Brave / Edge\r\n\r\n")
    )?;
    for (i, action) in ACTIONS.iter().enumerate() {
        if matches!(action, Action::Gui) && !state.is_some_and(|s| s.gui_available) {
            continue;
        }
        queue!(out, ResetColor, Print("  "))?;
        if selected == i {
            queue!(
                out,
                Ink(Color::Black),
                SetBackgroundColor(Color::White),
                Print("> ")
            )?;
        } else {
            queue!(
                out,
                Ink(if action.enabled(state) {
                    Color::Grey
                } else {
                    Color::DarkGrey
                }),
                Print("  ")
            )?;
        }
        queue!(
            out,
            Print(action.label()),
            Print(" "),
            ResetColor,
            Print("\r\n")
        )?;
    }
    queue!(
        out,
        Ink(Color::Grey),
        Print("\r\n  "),
        Print(terminal_text(message)),
        ResetColor
    )?;
    out.flush()
}

pub(crate) fn run() -> io::Result<()> {
    let _terminal = open_console()?;
    let exe = std::env::current_exe()?.display().to_string();
    let initial = registration::menu_registration();
    let mut message = initial.as_ref().err().cloned().unwrap_or_default();
    let mut state = initial.ok();
    let mut selected = ACTIONS
        .iter()
        .position(|a| a.enabled(state.as_ref()))
        .unwrap_or(3);
    loop {
        draw(&exe, state.as_ref(), selected, &message)?;
        let key = loop {
            match event::read()? {
                Event::Key(k) if k.kind == KeyEventKind::Press => break k,
                Event::Resize(..) => draw(&exe, state.as_ref(), selected, &message)?,
                _ => {}
            }
        };
        match key.code {
            KeyCode::Esc => break,
            KeyCode::Char('c') if key.modifiers.contains(KeyModifiers::CONTROL) => break,
            KeyCode::Up | KeyCode::Down => {
                let step = if key.code == KeyCode::Up {
                    ACTIONS.len() - 1
                } else {
                    1
                };
                loop {
                    selected = (selected + step) % ACTIONS.len();
                    if ACTIONS[selected].enabled(state.as_ref()) {
                        break;
                    }
                }
            }
            KeyCode::Enter => {
                let result = match ACTIONS[selected] {
                    Action::Host => registration::register_standalone_host(),
                    Action::Gui => registration::select_gui_owner().map(|_| ()),
                    Action::Unregister => {
                        registration::set_browser_integration_enabled(false).map(|_| ())
                    }
                    Action::Exit => break,
                };
                let refreshed = registration::menu_registration();
                message = match (result, &refreshed) {
                    (Err(error), _) => error,
                    (_, Err(error)) => error.clone(),
                    (Ok(()), Ok(_)) => "Registration updated. Reconnect the browser extension.".into(),
                };
                state = refreshed.ok();
                selected = ACTIONS.len() - 1;
            }
            _ => {}
        }
    }
    Ok(())
}
