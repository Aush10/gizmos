# Journal 04 · Cycle 4 done: the grid window (stable model: app 0.1)

**Test runs so far:** 16 (covers the 5-run check due at run 15) · **Result:** all green: engine 76/76,
app 8/8, browser smoke 2/2, both type checks clean. New one-command full check: `tools/check-all.sh`.

## What I did
New `app/` folder, plain TypeScript bundled by esbuild into one script (opens straight from disk, which
the desktop shell will need too).
- `src/state/`: selection, key → action mapping (Sheets keys: arrows, Shift+arrows, Enter/F2 to edit, Tab,
  Delete, Ctrl+Z/Y/C/X/V, typing starts an edit, Space ticks a checkbox), and `AppState`, which carries out
  every action against the engine with undo. All testable without a browser.
- `src/view/`: grid drawing, inline cell editor, formula bar, status line (errors explained, plus
  Sum/Avg/Count of the selection), fill handle drag, dropdown list, system clipboard (tab-separated, so
  pasting from Sheets/Excel works; copying inside Gizmo keeps formulas).
- `src/storage/`: browser storage + autosave; reopens the last workspace.
- Light and dark mode follow the system.
- Smoke tests open the built page in headless Chrome, type formulas, undo, and reload to check autosave.
  Screenshot: `journal/screens/cycle4-grid.png`.

## What went wrong
- The bundle failed at first because the engine's public entry exported a Node-only file adapter. Split it:
  `engine/src/node.ts` now holds Node-only pieces; `index.ts` is browser-safe.
- Shift-selecting moved the active cell, unlike Sheets (where the active cell stays and the far corner moves).
  Reworked `selection.ts` around `active` + `end`, with a test.

## Roadmap check
Cycle 5 as planned (workspaces, size, names, autocomplete). Adding to cycle 6: make the extras settable from
the window (a small "cell" menu), since right now they can only be made in code or the terminal.
