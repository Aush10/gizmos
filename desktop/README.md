# Gizmo desktop

The Windows app: the same grid as `../app`, in a small window that stays on top of other windows.

- **Ctrl+Alt+G** shows or hides Gizmo from anywhere. If another app already owns that key, Gizmo uses Ctrl+Alt+Shift+G, then Ctrl+Alt+`, and still starts if all three are taken.
- Right-click and choose *Keep on top* to turn "stay on top" on or off.
- Size and position are remembered.
- Workspaces are saved as files in **Documents\Gizmo** (one `.gizmo.json` file per workspace, plus
  `library.gizmo-lib.json` for shared functions). You can back them up or copy them to another computer.

## Getting the installer

Once the code is on GitHub: open the **Actions** tab → **Build Windows app** → **Run workflow**. When it
finishes, download `gizmo-windows` from the run's page; it holds the `.exe` installer (and an `.msi`).
Pushing a tag like `v0.1.0` does the same and attaches the installers to a draft release.

## For developers

Built with [Tauri 2](https://tauri.app). Needs Node 22.18+ and Rust.

    npm install
    npm run dev        # builds ../app and opens the window
    npm run build      # release installer (Windows targets: nsis, msi)
    tools/smoke.sh     # Linux: start the app on a virtual screen, type a formula, check it saved

| File | What it does |
|---|---|
| `src-tauri/tauri.conf.json` | Window size, always-on-top, installer settings, where the web app comes from |
| `src-tauri/src/lib.rs` | Starts the app, plugins (remember window, global hotkey), the command list |
| `src-tauri/src/files.rs` | Reading and writing workspace files in Documents/Gizmo (safe names, crash-safe writes) |
| `src-tauri/src/window.rs` | Pin on top, show/hide for the hotkey |
| `art/icon.svg` | The icon source (`npx tauri icon art/icon.png -o src-tauri/icons` regenerates the sizes) |
