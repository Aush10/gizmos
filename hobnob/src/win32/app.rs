// Starts the Hobnob and keeps it going: one hidden window that hears about other windows and the tray icon.

use super::hear_windows::{self, Ears};
use super::real_desktop::{RealDesktop, STILL_TIMER};
use super::{say, tray};
use crate::hobnob::{Event, Hobnob};
use std::cell::RefCell;
use windows::core::{w, Result};
use windows::Win32::Foundation::{GetLastError, ERROR_ALREADY_EXISTS, HWND, LPARAM, LRESULT, WPARAM};
use windows::Win32::System::LibraryLoader::GetModuleHandleW;
use windows::Win32::System::Threading::CreateMutexW;
use windows::Win32::UI::HiDpi::{SetProcessDpiAwarenessContext, DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2};
use windows::Win32::UI::WindowsAndMessaging::*;

struct Running {
    hobnob: Hobnob<RealDesktop>,
    ears: Ears,
}

thread_local! {
    static RUNNING: RefCell<Option<Running>> = const { RefCell::new(None) };
}

pub fn run() -> Result<()> {
    unsafe {
        // Without this, Windows gives made-up positions on scaled screens.
        let _ = SetProcessDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2);
        let _only_one = CreateMutexW(None, false, w!("Local\\HobnobIsRunning"))?;
        if GetLastError() == ERROR_ALREADY_EXISTS {
            say::say("The Hobnob is already running. Look for its icon by the clock.");
            return Ok(());
        }
        let window = hidden_window()?;
        let hobnob = Hobnob::new(RealDesktop::new(window)?);
        let ears = Ears::open(window);
        RUNNING.with(|r| *r.borrow_mut() = Some(Running { hobnob, ears }));
        tray::show(window);
        let mut message = MSG::default();
        while GetMessageW(&mut message, None, 0, 0).0 > 0 {
            let _ = TranslateMessage(&message);
            DispatchMessageW(&message);
        }
        tray::hide(window);
    }
    Ok(())
}

unsafe fn hidden_window() -> Result<HWND> {
    let program = GetModuleHandleW(None)?.into();
    let class = WNDCLASSW {
        lpfnWndProc: Some(on_message),
        hInstance: program,
        lpszClassName: w!("Hobnob"),
        ..Default::default()
    };
    RegisterClassW(&class);
    let style = WINDOW_STYLE::default();
    CreateWindowExW(WS_EX_TOOLWINDOW, w!("Hobnob"), w!("Hobnob"), style, 0, 0, 0, 0, None, None, Some(program), None)
}

/// Runs `work` unless the Hobnob is already in the middle of something.
fn with_running<T>(work: impl FnOnce(&mut Running) -> T) -> Option<T> {
    RUNNING.with(|r| r.try_borrow_mut().ok().and_then(|mut r| r.as_mut().map(work)))
}

fn hear(event: Event) {
    with_running(|r| {
        r.hobnob.hear(event);
        r.ears.listen_to(&r.hobnob.watched());
    });
}

unsafe extern "system" fn on_message(window: HWND, message: u32, w: WPARAM, l: LPARAM) -> LRESULT {
    match message {
        hear_windows::HEARD => {
            while let Some(event) = hear_windows::next() {
                hear(event);
            }
        }
        WM_TIMER if w.0 == STILL_TIMER => {
            let _ = KillTimer(Some(window), STILL_TIMER);
            hear(Event::Settled);
        }
        tray::CLICKED if tray::is_click(l) => {
            let paused = with_running(|r| r.hobnob.is_paused()).unwrap_or(false);
            match tray::ask(window, paused) {
                Some(tray::Choice::Pause) => drop(with_running(|r| r.hobnob.set_paused(!paused))),
                Some(tray::Choice::LetGo) => drop(with_running(|r| r.hobnob.let_go_of_all())),
                Some(tray::Choice::Quit) => drop(DestroyWindow(window)),
                None => {}
            }
        }
        WM_DESTROY => {
            with_running(|r| r.hobnob.let_go_of_all());
            PostQuitMessage(0);
        }
        // Explorer restarted, so the icon has to be put back.
        _ if message == tray::taskbar_is_back() => tray::show(window),
        _ => return DefWindowProcW(window, message, w, l),
    }
    LRESULT(0)
}
