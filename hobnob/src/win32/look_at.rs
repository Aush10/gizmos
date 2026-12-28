// Finds out how a window looks right now.

use crate::desktop::{Look, WindowId};
use crate::geometry::rect::Rect;
use std::mem::size_of;
use windows::Win32::Foundation::{HWND, RECT};
use windows::Win32::Graphics::Dwm::{DwmGetWindowAttribute, DWMWA_CLOAKED, DWMWA_EXTENDED_FRAME_BOUNDS};
use windows::Win32::UI::HiDpi::GetDpiForWindow;
use windows::Win32::UI::WindowsAndMessaging::*;

pub fn handle(id: WindowId) -> HWND {
    HWND(id as _)
}

pub fn to_rect(r: RECT) -> Rect {
    Rect { left: r.left, top: r.top, right: r.right, bottom: r.bottom }
}

pub fn look_at(id: WindowId) -> Option<Look> {
    let window = handle(id);
    unsafe {
        if !IsWindow(Some(window)).as_bool() {
            return None;
        }
        Some(Look {
            rect: visible_edges(window)?,
            shown: IsWindowVisible(window).as_bool() && !is_cloaked(window),
            minimized: IsIconic(window).as_bool(),
            maximized: IsZoomed(window).as_bool(),
            on_top: GetWindowLongPtrW(window, GWL_EXSTYLE) as u32 & WS_EX_TOPMOST.0 != 0,
            scale: f64::from(GetDpiForWindow(window).max(96)) / 96.0,
        })
    }
}

/// The window with its invisible resizing border, which is how Windows wants positions given.
pub fn outer_edges(window: HWND) -> Option<Rect> {
    let mut outer = RECT::default();
    unsafe { GetWindowRect(window, &mut outer) }.ok()?;
    Some(to_rect(outer))
}

fn visible_edges(window: HWND) -> Option<Rect> {
    let mut seen = RECT::default();
    let size = size_of::<RECT>() as u32;
    let asked = unsafe { DwmGetWindowAttribute(window, DWMWA_EXTENDED_FRAME_BOUNDS, (&raw mut seen).cast(), size) };
    let seen = to_rect(seen);
    if asked.is_ok() && seen.area() > 0 {
        Some(seen)
    } else {
        outer_edges(window)
    }
}

/// True for windows Windows keeps but doesn't show, such as those on another virtual desktop.
fn is_cloaked(window: HWND) -> bool {
    let mut cloaked = 0u32;
    let asked =
        unsafe { DwmGetWindowAttribute(window, DWMWA_CLOAKED, (&raw mut cloaked).cast(), size_of::<u32>() as u32) };
    asked.is_ok() && cloaked != 0
}
