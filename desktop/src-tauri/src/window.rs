// Window behaviour: pin on top, and the global hotkey that shows or hides Gizmo from anywhere.

use tauri::{AppHandle, Manager, WebviewWindow};

/// Turns "always on top" on or off; returns the new setting.
#[tauri::command]
pub fn set_pinned(window: WebviewWindow, pinned: bool) -> Result<bool, String> {
    window.set_always_on_top(pinned).map_err(|e| e.to_string())?;
    Ok(pinned)
}

/// Shows Gizmo if it's hidden or behind other windows, hides it if it's showing.
pub fn toggle_main_window(app: &AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let visible = w.is_visible().unwrap_or(false);
        let focused = w.is_focused().unwrap_or(false);
        if visible && focused {
            let _ = w.hide();
        } else {
            let _ = w.unminimize();
            let _ = w.show();
            let _ = w.set_focus();
        }
    }
}
