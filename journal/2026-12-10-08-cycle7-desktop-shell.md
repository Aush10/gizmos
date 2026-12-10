# Journal 08 · Cycle 7 done: desktop shell (stable model: desktop 0.1)

**Test runs so far:** 28 · **Result:** engine 76/76, app 16/16, browser smoke 6/6, desktop smoke PASS.
App type check failed once on a third-party type file (fixed with `skipLibCheck`) and passed on re-run.

## What I did
New `desktop/` folder, a Tauri 2 app wrapping the web app:
- Small window (460×320, min 280×180) that **stays on top**; 📌 in the toolbar toggles it.
- **Ctrl+Alt+G** shows/hides Gizmo from anywhere (global hotkey plugin).
- **Remembers size and position** (window-state plugin).
- Workspaces saved as **real files in Documents\Gizmo** (`src-tauri/src/files.rs`): plain file names only,
  and each save writes a temp file then swaps it in, so a crash can't leave half a file.
- The web app picks file storage automatically when it runs inside the desktop app
  (`app/src/storage/desktopStorage.ts`), tested with Tauri's IPC mocks.
- An icon (`desktop/art/icon.svg`: a little grid with an "=" key), all sizes generated.
- GitHub Actions: `tests.yml` runs every test on each push; `build-windows.yml` builds the Windows
  installer (.exe and .msi) on demand or on a version tag.
- `desktop/tools/smoke.sh`: builds the app, runs it on a virtual screen, types `12` and `=A1*3`, and checks the
  file was saved. Part of `tools/check-all.sh` now. Screenshot: `journal/screens/cycle7-desktop-linux.png`.

## What I could not test here
- The real Windows build (needs Windows; the workflow does it once the code is on GitHub).
- The global hotkey and the pin button (need a real desktop session). They're small and use standard plugins,
  but they're untested until Aush runs the installer. Logged as #20.

## What went wrong
- My first smoke script ran its steps through an exported bash function, which `xvfb-run` doesn't pass along.
- The first passing run was a false pass: an earlier run had already saved the same cells, so nothing changed.
  The script now uses a throwaway home folder, so it always starts empty.

## Roadmap check
Cycle 8 (polish and hand-off) next: one README for users at the top level, startup speed check, issue sweep
for quick wins, final full run. The GitHub repo still doesn't exist, which blocks the Windows installer only.
