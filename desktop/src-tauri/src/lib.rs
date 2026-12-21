// Gizmo desktop: a small always-on-top window running the web app, with files saved to Documents/Gizmo,
// size and position remembered, and a global hotkey (Ctrl+Alt+G, or a fallback) to show or hide it from anywhere.

mod files;
mod share;
mod window;

/// Hotkeys to try, in order. Another app may already own one (Windows then refuses it), so Gizmo
/// takes the first that is free, and still starts with no hotkey if all are taken.
#[cfg(desktop)]
fn hotkey_candidates() -> Vec<(tauri_plugin_global_shortcut::Shortcut, &'static str)> {
    use tauri_plugin_global_shortcut::{Code, Modifiers, Shortcut};
    vec![
        (Shortcut::new(Some(Modifiers::CONTROL | Modifiers::ALT), Code::KeyG), "Ctrl+Alt+G"),
        (
            Shortcut::new(Some(Modifiers::CONTROL | Modifiers::ALT | Modifiers::SHIFT), Code::KeyG),
            "Ctrl+Alt+Shift+G",
        ),
        (Shortcut::new(Some(Modifiers::CONTROL | Modifiers::ALT), Code::Backquote), "Ctrl+Alt+`"),
    ]
}

/// The hotkey plugin with no shortcuts of its own: registering in the plugin builder panics the whole
/// app when a key is taken, so shortcuts are registered in `setup` instead, where a failure is survivable.
#[cfg(desktop)]
fn hotkey_plugin() -> tauri::plugin::TauriPlugin<tauri::Wry> {
    use tauri_plugin_global_shortcut::ShortcutState;
    tauri_plugin_global_shortcut::Builder::new()
        .with_handler(|app, _shortcut, event| {
            if event.state() == ShortcutState::Pressed {
                window::toggle_main_window(app);
            }
        })
        .build()
}

#[cfg(desktop)]
fn register_hotkey(app: &tauri::AppHandle) {
    use tauri_plugin_global_shortcut::GlobalShortcutExt;
    for (shortcut, label) in hotkey_candidates() {
        match app.global_shortcut().register(shortcut) {
            Ok(()) => {
                eprintln!("Gizmo: hotkey {label} shows or hides the window");
                return;
            }
            Err(e) => eprintln!("Gizmo: hotkey {label} is unavailable ({e}), trying the next one"),
        }
    }
    eprintln!("Gizmo: no global hotkey could be registered; the window still works normally");
}

pub fn run() {
    let builder = tauri::Builder::default().plugin(tauri_plugin_window_state::Builder::default().build());
    #[cfg(desktop)]
    let builder = builder.plugin(hotkey_plugin()).setup(|app| {
        register_hotkey(app.handle());
        Ok(())
    });
    builder
        .manage(share::Shared::default())
        .invoke_handler(tauri::generate_handler![
            files::list_files,
            files::read_file,
            files::write_file,
            files::remove_file,
            files::files_folder,
            window::set_pinned,
            share::share_cells,
            share::stop_sharing,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Gizmo");
}
