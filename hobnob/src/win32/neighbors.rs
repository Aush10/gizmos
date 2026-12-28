// Lists the windows on screen, front to back, and says which ones a tool may snap to.

use super::look_at::{handle, look_at};
use super::program::Program;
use super::screens::fills_its_screen;
use crate::desktop::{Look, Neighbor, WindowId};
use windows::core::BOOL;
use windows::Win32::Foundation::{HWND, LPARAM};
use windows::Win32::System::Threading::GetCurrentProcessId;
use windows::Win32::UI::WindowsAndMessaging::*;

/// The desktop itself and the taskbars.
const FURNITURE: [&str; 4] = ["Progman", "WorkerW", "Shell_TrayWnd", "Shell_SecondaryTrayWnd"];

pub fn neighbors(moving: WindowId) -> Vec<Neighbor> {
    let mut windows: Vec<WindowId> = Vec::new();
    let _ = unsafe { EnumWindows(Some(collect), LPARAM(&raw mut windows as isize)) };
    windows.into_iter().filter(|id| *id != moving).filter_map(as_neighbor).collect()
}

unsafe extern "system" fn collect(window: HWND, list: LPARAM) -> BOOL {
    if IsWindowVisible(window).as_bool() {
        (*(list.0 as *mut Vec<WindowId>)).push(window.0 as WindowId);
    }
    true.into()
}

fn as_neighbor(id: WindowId) -> Option<Neighbor> {
    let look = look_at(id).filter(|l| l.shown && !l.minimized && l.rect.area() > 0)?;
    // Clicks and sight pass through these, so they don't cover anything: overlays, and the Hobnob's own outline.
    let extra = WINDOW_EX_STYLE(unsafe { GetWindowLongPtrW(handle(id), GWL_EXSTYLE) } as u32);
    if extra.contains(WS_EX_TRANSPARENT) || FURNITURE.contains(&class_name(id).as_str()) || is_ours(id) {
        return None;
    }
    Some(Neighbor { id, rect: look.rect, can_hold: can_hold(id, &look, extra) })
}

fn can_hold(id: WindowId, look: &Look, extra: WINDOW_EX_STYLE) -> bool {
    !look.maximized
        && !extra.contains(WS_EX_TOOLWINDOW)
        && !fills_its_screen(id, &look.rect)
        && unsafe { GetWindowTextLengthW(handle(id)) } > 0
        // Windows doesn't let the Hobnob follow a program running as administrator.
        && Program::of(id).is_some_and(|p| p.can_be_followed())
}

fn is_ours(id: WindowId) -> bool {
    let mut program = 0;
    unsafe { GetWindowThreadProcessId(handle(id), Some(&mut program)) };
    program == unsafe { GetCurrentProcessId() }
}

fn class_name(id: WindowId) -> String {
    let mut name = [0u16; 64];
    let length = unsafe { GetClassNameW(handle(id), &mut name) };
    String::from_utf16_lossy(&name[..length.max(0) as usize])
}
