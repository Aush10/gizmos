// A plain message box.

use windows::core::{w, HSTRING};
use windows::Win32::UI::WindowsAndMessaging::{MessageBoxW, MB_ICONINFORMATION};

pub fn say(words: &str) {
    unsafe { MessageBoxW(None, &HSTRING::from(words), w!("Hobnob"), MB_ICONINFORMATION) };
}
