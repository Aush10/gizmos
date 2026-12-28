// Real windows and a real mouse for the tests.

use std::process::{Child, Command};
use std::time::{Duration, Instant};
use windows::core::{BOOL, HSTRING};
use windows::Win32::Foundation::{HWND, LPARAM, POINT, RECT};
use windows::Win32::Graphics::Dwm::{DwmGetWindowAttribute, DWMWA_EXTENDED_FRAME_BOUNDS};
use windows::Win32::UI::Input::KeyboardAndMouse::*;
use windows::Win32::UI::WindowsAndMessaging::*;

/// A program that is closed when the test ends, however it ends.
pub struct Opened(Child);

impl Drop for Opened {
    fn drop(&mut self) {
        let _ = self.0.kill();
        let _ = self.0.wait();
    }
}

pub fn open(command: &mut Command) -> Opened {
    Opened(command.spawn().unwrap_or_else(|e| panic!("{command:?} didn't start: {e}")))
}

pub fn wait_for<T>(what: &str, mut look: impl FnMut() -> Option<T>) -> T {
    let started = Instant::now();
    loop {
        if let Some(found) = look() {
            return found;
        }
        assert!(started.elapsed() < Duration::from_secs(20), "waited too long for {what}");
        pause(50);
    }
}

pub fn pause(ms: u64) {
    std::thread::sleep(Duration::from_millis(ms));
}

/// Waits for a visible window whose title is `title`, perhaps with the browser's name behind it.
pub fn window(title: &str) -> HWND {
    unsafe extern "system" fn check(window: HWND, search: LPARAM) -> BOOL {
        let (title, found) = &mut *(search.0 as *mut (HSTRING, Option<HWND>));
        let mut words = [0u16; 256];
        let length = GetWindowTextW(window, &mut words) as usize;
        if IsWindowVisible(window).as_bool() && words[..length].starts_with(title) {
            *found = Some(window);
        }
        found.is_none().into()
    }
    wait_for(title, || {
        let mut search = (HSTRING::from(title), None);
        let _ = unsafe { EnumWindows(Some(check), LPARAM(&raw mut search as isize)) };
        search.1
    })
}

/// Minimizes whatever is already open, such as the console the tests run in, so nothing covers the test's windows.
pub fn clear_the_desk() {
    unsafe extern "system" fn minimize(window: HWND, _: LPARAM) -> BOOL {
        if IsWindowVisible(window).as_bool() && GetWindowTextLengthW(window) > 0 {
            let _ = ShowWindowAsync(window, SW_SHOWMINNOACTIVE);
        }
        true.into()
    }
    let _ = unsafe { EnumWindows(Some(minimize), LPARAM(0)) };
    pause(700);
}

/// Windows' own setting "Show window contents while dragging".
pub fn show_contents_while_dragging(on: bool) {
    let how = SYSTEM_PARAMETERS_INFO_UPDATE_FLAGS(0);
    unsafe { SystemParametersInfoW(SPI_SETDRAGFULLWINDOWS, on.into(), None, how) }.expect("the setting should change");
}

/// Fails with a clear reason when something covers the spot the mouse is about to take hold of.
fn check_nothing_covers(window: HWND, x: i32, y: i32) {
    let there = unsafe { GetAncestor(WindowFromPoint(POINT { x, y }), GA_ROOT) };
    let mut class = [0u16; 64];
    let length = unsafe { GetClassNameW(there, &mut class) } as usize;
    assert!(there == window, "covered by a {} window", String::from_utf16_lossy(&class[..length]));
}

/// The edges a person sees.
pub fn edges(window: HWND) -> RECT {
    let mut rect = RECT::default();
    let size = std::mem::size_of::<RECT>() as u32;
    unsafe {
        let asked = DwmGetWindowAttribute(window, DWMWA_EXTENDED_FRAME_BOUNDS, (&raw mut rect).cast(), size);
        if asked.is_err() || rect.right == rect.left {
            GetWindowRect(window, &mut rect).unwrap();
        }
    }
    rect
}

pub fn is_minimized(window: HWND) -> bool {
    unsafe { IsIconic(window) }.as_bool()
}

/// Drags a window by its title bar with the mouse. `midway` runs just before letting go.
pub fn drag(window: HWND, across: i32, down: i32, midway: impl FnOnce()) {
    const STEPS: i32 = 20;
    let from = edges(window);
    // Clear of the icon on the left and the buttons on the right, even on a narrow window.
    let (x, y) = (from.left + 60, from.top + 14);
    check_nothing_covers(window, x, y);
    move_mouse(x, y);
    press(MOUSEEVENTF_LEFTDOWN);
    for step in 1..=STEPS {
        move_mouse(x + across * step / STEPS, y + down * step / STEPS);
    }
    pause(200);
    midway();
    press(MOUSEEVENTF_LEFTUP);
    pause(700);
}

fn move_mouse(x: i32, y: i32) {
    // The mouse is told where to go as a share of the screen, out of 65536.
    let (wide, high) = unsafe { (GetSystemMetrics(SM_CXSCREEN), GetSystemMetrics(SM_CYSCREEN)) };
    let share = |place: i32, whole: i32| (place * 65536 + 32768) / whole;
    send(MOUSEINPUT {
        dx: share(x, wide),
        dy: share(y, high),
        dwFlags: MOUSEEVENTF_MOVE | MOUSEEVENTF_ABSOLUTE,
        ..Default::default()
    });
}

fn press(what: MOUSE_EVENT_FLAGS) {
    send(MOUSEINPUT { dwFlags: what, ..Default::default() });
    pause(100);
}

fn send(mouse: MOUSEINPUT) {
    let input = INPUT { r#type: INPUT_MOUSE, Anonymous: INPUT_0 { mi: mouse } };
    let sent = unsafe { SendInput(&[input], std::mem::size_of::<INPUT>() as i32) };
    assert_eq!(sent, 1, "Windows refused the mouse");
    pause(20);
}
