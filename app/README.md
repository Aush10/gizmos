# Gizmo app (the grid window)

The window you click and type in. It runs in any browser today; the desktop shell (cycle 7) wraps this same code.

## Try it

    npm install
    npm run build      # makes dist/index.html; open it in Chrome or Edge

## For developers

    npm test           # state and keyboard logic, no browser needed
    npm run smoke      # builds, then drives the real page in headless Chrome
    npm run typecheck

| Folder | What it does |
|---|---|
| `src/engine.ts` | The only door into the formula engine (`../engine`) |
| `src/state/` | Everything the window does, as plain data and functions: selection, key → action, the app state |
| `src/view/` | Drawing the grid, formula bar and status line, and wiring mouse/keyboard/clipboard to actions |
| `src/storage/` | Browser storage and autosave |
| `src/styles/` | One CSS file per part of the window (merged into `dist/gizmo.css` by the build) |
| `test/smoke/` | Headless-Chrome tests of the built page |

Rule of thumb: if it can be decided without the DOM, it lives in `src/state/` and has a Node test.
