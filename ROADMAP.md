# Gizmo roadmap

How this build runs (Aush's rules):

1. Work happens in **cycles**. Each cycle has one goal and a "done when" check.
2. Between cycles: stop, reread this file, tick off what's done, adjust the next cycle, then start it.
3. Every **5 test runs**, write a journal entry in `journal/` (the test script counts runs and says when one is due).
4. When a cycle ends in a **stable, testable model**: run the full test suite and type check, write a journal entry,
   log follow-up work in `ISSUES.md`, then carry on.
5. Only stop to ask Aush when something truly needs a decision from them.

Folders: `engine/` is the formula engine (no UI). `app/` will be the grid window. Both keep the rule
"many small files, each named for what it does".

---

## Cycle 1 · Engine gaps  
Goal: close the known gaps listed in the engine's developer notes.
- `SORT`, `TEXT()` number formatting, overlapping spills show `#REF!` instead of silently winning.
- Done when: new tests pass, all old tests still pass. **Stable model: engine 0.2.**

## Cycle 2 · Editing helpers in the engine  
Goal: the things a grid UI needs that are really formula logic, so they can be tested without a window.
- Shift a formula's references when it is copied or autofilled (`=A1+$B$1` → `=A2+$B$1`).
- Autofill series (1,2,3… / dates / "Item 1, Item 2…") and plain copy fill.
- Undo / redo history for cell edits, resizes and names.
- Done when: tests cover copy, fill down/right, undo/redo. **Stable model: engine 0.3.**

## Cycle 3 · Cell extras model (Aush's later UI wishes)  
Goal: store and evaluate the extras, still without a window.
- Checkboxes (cell holds TRUE/FALSE, shown as a box).
- Data validation: dropdown from a list or from a range; reject or warn on bad input.
- Conditional formats: simple rules (greater than, less than, equal, text contains, custom formula) → colour.
- Number formats per cell (number, percent, currency, date) using the `TEXT` code from cycle 1.
- Saved in the workspace file (format version 2, still opens version 1 files).
- Done when: tests cover each extra and save/open round trips. **Stable model: engine 0.4.**

## Cycle 4 · The grid window (web version)  
Goal: a real grid you can click and type in, running in a browser, built from small files in `app/`.
- Grid drawing, cell selection, keyboard moves, formula bar, editing, error tooltips.
- Browser storage so workspaces save.
- Logic (selection, key handling, editing state) in plain modules with unit tests; a thin layer draws it.
- Done when: unit tests pass and a headless-browser smoke test types formulas and sees results. **Stable model: app 0.1.**

## Cycle 5 · Workspaces and names in the window  
- Workspace picker (new, open, rename, delete), grid size control, named ranges and named functions panel,
  function autocomplete in the formula bar.
- Done when: unit + browser smoke tests pass. **Stable model: app 0.2.**

## Cycle 6 · Extras in the window  
- Autofill drag handle, copy/paste, undo/redo keys, checkboxes, dropdowns, conditional colours, number formats.
  (Fill handle, clipboard, undo keys, checkbox clicks and dropdown lists already landed in cycle 4.)
- A cell menu (right-click) to set number format, make checkboxes, add dropdowns and colour rules.
- Issues #10 (click a cell to insert its reference while typing a formula) and #11 (arrows commit an edit that began by typing).
- Done when: unit + browser smoke tests pass. **Stable model: app 0.3.**

## Cycle 7 · Desktop shell (Windows)  
- Tauri wrapper: small always-on-top window, remembers size and position, global show/hide hotkey,
  workspaces saved as files in the user's folder.
- A GitHub Actions workflow that builds the Windows installer once the repo exists (can't build Windows here).
- Done when: the shell compiles here on Linux and the app still passes its tests. **Stable model: desktop 0.1.**

## Cycle 8 · Polish and hand-off  
- README for users (how to install and use), developer notes, startup speed check, final full test run.

---

## Progress

| Cycle | Status | Journal |
|---|---|---|
| 1 Engine gaps | done (engine 0.2, 66 tests) | journal/2026-12-10-01 |
| 2 Editing helpers | done (engine 0.3, 71 tests) | journal/2026-12-10-02 |
| 3 Cell extras model | done (engine 0.4, 76 tests) | journal/2026-12-10-03 |
| 4 Grid window | done (app 0.1, 8 unit + 2 browser tests) | journal/2026-12-10-04 |
| 5 Workspaces & names UI | done (app 0.2, 11 unit + 4 browser tests) | journal/2026-12-10-06 |
| 6 Extras UI | done (app 0.3, 15 unit + 6 browser tests) | journal/2026-12-10-07 |
| 7 Desktop shell | done (desktop 0.1; compiles + runs on Linux; Windows via CI) | journal/2026-12-10-08 |
| 8 Polish | done (Gizmo 0.1; 31 test runs, final check all green) | journal/2026-12-10-10 |

---

## After 0.1 (next round of cycles, when Aush says go)

Waiting on Aush: a GitHub repo, then a first Windows build and a try-out (#20).

Candidate cycles, in the order I'd do them:
1. **Moving cells properly**: cut/paste re-points formulas and colour rules (#4, #9). Done, with drag to move.
2. **Column widths**: drag to resize, saved per workspace (#12).
3. **Workspace tabs in creation order**, drag to reorder (#16).
4. **Release polish**: auto-update and code signing for Windows (#21, #22).
5. **Small engine extras** if Aush uses them: more TEXT codes (#2), number/date validation (#8).
6. **Android** (Aush's "maybe later"): the app already runs in a browser, so a Tauri mobile build or a PWA is the path.
