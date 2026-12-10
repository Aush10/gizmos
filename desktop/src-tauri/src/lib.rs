// Gizmo desktop: a small always-on-top window running the web app, with files saved to Documents/Gizmo,
// size and position remembered, and Ctrl+Alt+G to show or hide it from anywhere.

mod files;
mod window;

#[cfg(desktop)]
fn hotkey_plugin() -> tauri::plugin::TauriPlugin<tauri::Wry> {
    use tauri_plugin_global_shortcut::{Code, Modifiers, Shortcut, ShortcutState};
    let toggle = Shortcut::new(Some(Modifiers::CONTROL | Modifiers::ALT), Code::KeyG);
    tauri_plugin_global_shortcut::Builder::new()
        .with_shortcuts([toggle])
        .expect("hotkey Ctrl+Alt+G")
        .with_handler(move |app, shortcut, event| {
            if shortcut == &toggle && event.state() == ShortcutState::Pressed {
                window::toggle_main_window(app);
            }
        })
        .build()
}

pub fn run() {
    let builder = tauri::Builder::default().plugin(tauri_plugin_window_state::Builder::default().build());
    #[cfg(desktop)]
    let builder = builder.plugin(hotkey_plugin());
    builder
        .invoke_handler(tauri::generate_handler![
            files::list_files,
            files::read_file,
            files::write_file,
            files::remove_file,
            files::files_folder,
            window::set_pinned,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Gizmo");
}
