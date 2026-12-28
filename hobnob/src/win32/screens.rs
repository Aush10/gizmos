// The screens connected to this computer.

use super::look_at::{handle, to_rect};
use crate::desktop::WindowId;
use crate::geometry::rect::Rect;
use std::mem::size_of;
use windows::core::BOOL;
use windows::Win32::Foundation::{LPARAM, RECT};
use windows::Win32::Graphics::Gdi::*;

/// The part of each screen that isn't taskbar.
pub fn screens() -> Vec<Rect> {
    let mut found: Vec<Rect> = Vec::new();
    let _ = unsafe { EnumDisplayMonitors(None, None, Some(collect), LPARAM(&raw mut found as isize)) };
    found
}

unsafe extern "system" fn collect(screen: HMONITOR, _: HDC, _: *mut RECT, list: LPARAM) -> BOOL {
    if let Some(about) = about(screen) {
        (*(list.0 as *mut Vec<Rect>)).push(to_rect(about.rcWork));
    }
    true.into()
}

/// True for full-screen videos, games and the like.
pub fn fills_its_screen(window: WindowId, rect: &Rect) -> bool {
    let screen = unsafe { MonitorFromWindow(handle(window), MONITOR_DEFAULTTONEAREST) };
    about(screen).is_some_and(|a| {
        let whole = to_rect(a.rcMonitor);
        rect.shared_with(&whole) == whole
    })
}

fn about(screen: HMONITOR) -> Option<MONITORINFO> {
    let mut info = MONITORINFO { cbSize: size_of::<MONITORINFO>() as u32, ..Default::default() };
    unsafe { GetMonitorInfoW(screen, &mut info) }.as_bool().then_some(info)
}
