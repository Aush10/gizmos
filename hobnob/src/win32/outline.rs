// The see-through blue box that shows where a tool will land.

use crate::geometry::rect::Rect;
use windows::core::{w, Result};
use windows::Win32::Foundation::{COLORREF, HWND, LPARAM, LRESULT, WPARAM};
use windows::Win32::Graphics::Gdi::CreateSolidBrush;
use windows::Win32::System::LibraryLoader::GetModuleHandleW;
use windows::Win32::UI::WindowsAndMessaging::*;

const BLUE: COLORREF = COLORREF(0x00E8_8A2B); // blue, green, red
const SEE_THROUGH: u8 = 90; // out of 255

pub struct Outline(HWND);

impl Outline {
    pub fn new() -> Result<Outline> {
        unsafe {
            let program = GetModuleHandleW(None)?.into();
            let class = WNDCLASSW {
                lpfnWndProc: Some(on_message),
                hInstance: program,
                lpszClassName: w!("HobnobOutline"),
                hbrBackground: CreateSolidBrush(BLUE),
                ..Default::default()
            };
            RegisterClassW(&class);
            // Never takes clicks or the keyboard, and stays out of the taskbar.
            let extra = WS_EX_LAYERED | WS_EX_TRANSPARENT | WS_EX_TOPMOST | WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE;
            let name = w!("HobnobOutline");
            let window = CreateWindowExW(extra, name, name, WS_POPUP, 0, 0, 0, 0, None, None, Some(program), None)?;
            SetLayeredWindowAttributes(window, COLORREF(0), SEE_THROUGH, LWA_ALPHA)?;
            Ok(Outline(window))
        }
    }

    pub fn show(&self, at: Option<Rect>) {
        unsafe {
            let _ = match at {
                Some(r) => {
                    let how = SWP_NOACTIVATE | SWP_SHOWWINDOW;
                    SetWindowPos(self.0, Some(HWND_TOPMOST), r.left, r.top, r.width(), r.height(), how)
                }
                None => ShowWindow(self.0, SW_HIDE).ok(),
            };
        }
    }
}

unsafe extern "system" fn on_message(window: HWND, message: u32, w: WPARAM, l: LPARAM) -> LRESULT {
    DefWindowProcW(window, message, w, l)
}
