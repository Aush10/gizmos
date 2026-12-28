// An empty window for the tests to push around: plain_window <title> <left> <top> <width> <height>

#[cfg(not(windows))]
fn main() {}

#[cfg(windows)]
fn main() {
    use windows::core::{w, HSTRING};
    use windows::Win32::Foundation::{HWND, LPARAM, LRESULT, WPARAM};
    use windows::Win32::UI::HiDpi::{SetProcessDpiAwarenessContext, DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2};
    use windows::Win32::UI::WindowsAndMessaging::*;

    unsafe extern "system" fn on_message(window: HWND, message: u32, w: WPARAM, l: LPARAM) -> LRESULT {
        if message == WM_DESTROY {
            PostQuitMessage(0);
        }
        DefWindowProcW(window, message, w, l)
    }

    let words: Vec<String> = std::env::args().skip(1).collect();
    let number = |i: usize| words[i].parse::<i32>().expect("a number");
    unsafe {
        let _ = SetProcessDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2);
        let class = WNDCLASSW { lpfnWndProc: Some(on_message), lpszClassName: w!("PlainWindow"), ..Default::default() };
        RegisterClassW(&class);
        let style = WS_OVERLAPPEDWINDOW | WS_VISIBLE;
        let (left, top, width, height) = (number(1), number(2), number(3), number(4));
        let title = HSTRING::from(words[0].as_str());
        let none = WINDOW_EX_STYLE::default();
        CreateWindowExW(none, w!("PlainWindow"), &title, style, left, top, width, height, None, None, None, None)
            .expect("a window");
        let mut message = MSG::default();
        while GetMessageW(&mut message, None, 0, 0).0 > 0 {
            DispatchMessageW(&message);
        }
    }
}
