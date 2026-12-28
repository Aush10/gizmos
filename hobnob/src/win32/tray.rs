// The icon by the clock and its menu.

use std::mem::size_of;
use std::sync::OnceLock;
use windows::core::{w, PCWSTR};
use windows::Win32::Foundation::{HWND, LPARAM, POINT};
use windows::Win32::System::LibraryLoader::GetModuleHandleW;
use windows::Win32::UI::Shell::*;
use windows::Win32::UI::WindowsAndMessaging::*;

pub const CLICKED: u32 = WM_APP + 2;
const ICON_IN_PROGRAM: u16 = 1;

#[derive(Clone, Copy)]
pub enum Choice {
    Pause = 1,
    LetGo = 2,
    Quit = 3,
}

pub fn show(window: HWND) {
    let mut icon = about_icon(window);
    icon.uFlags = NIF_MESSAGE | NIF_ICON | NIF_TIP | NIF_INFO;
    icon.uCallbackMessage = CLICKED;
    icon.hIcon = unsafe { our_icon() };
    write(&mut icon.szTip, "Hobnob");
    write(&mut icon.szInfoTitle, "The Hobnob is running");
    write(&mut icon.szInfo, "Drag Gizmo or Thingamabob next to another window and let go to snap them together.");
    let _ = unsafe { Shell_NotifyIconW(NIM_ADD, &icon) };
}

pub fn hide(window: HWND) {
    let _ = unsafe { Shell_NotifyIconW(NIM_DELETE, &about_icon(window)) };
}

pub fn is_click(l: LPARAM) -> bool {
    matches!(l.0 as u32, WM_LBUTTONUP | WM_RBUTTONUP)
}

/// Opens the menu at the mouse and waits for a choice.
pub fn ask(window: HWND, paused: bool) -> Option<Choice> {
    unsafe {
        let menu = CreatePopupMenu().ok()?;
        let tick = if paused { MF_UNCHECKED } else { MF_CHECKED };
        let _ = AppendMenuW(menu, MF_STRING | tick, Choice::Pause as usize, w!("Snapping on"));
        let _ = AppendMenuW(menu, MF_STRING, Choice::LetGo as usize, w!("Unsnap everything"));
        let _ = AppendMenuW(menu, MF_SEPARATOR, 0, None);
        let _ = AppendMenuW(menu, MF_STRING, Choice::Quit as usize, w!("Quit"));
        let mut mouse = POINT::default();
        let _ = GetCursorPos(&mut mouse);
        // Without this the menu stays open when you click somewhere else.
        let _ = SetForegroundWindow(window);
        let chosen = TrackPopupMenu(menu, TPM_RETURNCMD | TPM_NONOTIFY, mouse.x, mouse.y, None, window, None);
        let _ = DestroyMenu(menu);
        [Choice::Pause, Choice::LetGo, Choice::Quit].into_iter().find(|c| *c as i32 == chosen.0)
    }
}

/// The message Windows sends when the taskbar has been restarted.
pub fn taskbar_is_back() -> u32 {
    static MESSAGE: OnceLock<u32> = OnceLock::new();
    *MESSAGE.get_or_init(|| unsafe { RegisterWindowMessageW(w!("TaskbarCreated")) })
}

fn about_icon(window: HWND) -> NOTIFYICONDATAW {
    NOTIFYICONDATAW { cbSize: size_of::<NOTIFYICONDATAW>() as u32, hWnd: window, uID: 1, ..Default::default() }
}

unsafe fn our_icon() -> HICON {
    let program = GetModuleHandleW(None).ok().map(Into::into);
    LoadIconW(program, PCWSTR(ICON_IN_PROGRAM as usize as *const u16))
        .or_else(|_| LoadIconW(None, IDI_APPLICATION))
        .unwrap_or_default()
}

fn write(space: &mut [u16], words: &str) {
    // The last place stays zero, which marks the end.
    let room = space.len() - 1;
    for (place, letter) in space[..room].iter_mut().zip(words.encode_utf16()) {
        *place = letter;
    }
}
