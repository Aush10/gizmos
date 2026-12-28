// Recognizes the tools of the set by their window.

use super::look_at::handle;
use super::program::Program;
use crate::desktop::WindowId;
use crate::tool_names::is_tool_window;
use windows::Win32::UI::WindowsAndMessaging::GetWindowTextW;

pub fn is_tool(id: WindowId) -> bool {
    Program::of(id).and_then(|p| p.file_name()).is_some_and(|program| is_tool_window(&program, &title(id)))
}

fn title(id: WindowId) -> String {
    let mut words = [0u16; 256];
    let length = unsafe { GetWindowTextW(handle(id), &mut words) };
    String::from_utf16_lossy(&words[..length.max(0) as usize])
}
