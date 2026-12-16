# Journal 10 · Cycle 8 done: polish and hand-off (Gizmo 0.1)

**Test runs:** 31 · **Final full check (run 31): all green.**
Engine 77/77 · App 16/16 · App in headless Chrome 7/7 · Desktop app on a virtual screen: PASS · both type checks clean.

## What I did this cycle
- Measured speed (journal 09): ~70 ms to first grid, 9 ms per edit on a full 50×26 grid of formulas.
- Closed five issues (#3, #6, #13, #14, #19).
- Wrote the top-level `README.md` for users: how to get it, a "to do this, do that" table, workspaces, names,
  cell extras, the function list, and a developer map. The engine README now points to it.

## Where Gizmo stands (0.1)
Everything on Aush's original list works: Sheets-style formulas with `[ ]` grouping, ~95 functions including
every one asked for, spill arrays, LAMBDA/LET, named ranges, named functions (per workspace or a shared
library), several saved workspaces that can reference each other, adjustable grid size, and saving. The later
UI wishes are in too: autofill, conditional colours, dropdowns from a list or range, checkboxes, plus number
formats, undo, copy/paste with Sheets/Excel, and autocomplete. It runs in a browser today and as a Windows app
once built.

## What needs Aush
1. A GitHub repo for the `gizmo` folder (then Claude can push it and open PRs, as planned).
2. Run **Actions → Build Windows app** once it's there, install, and try it, especially the Ctrl+Alt+G hotkey
   and the 📌 pin (issue #20); those couldn't be tested without Windows.

## The 8 cycles in one line each
1. Engine gaps: SORT, TEXT, overlapping spills.  2. Editing helpers: reference shifting, autofill, copy/paste,
undo.  3. Cell extras model.  4. The grid window.  5. Workspaces, size, names, autocomplete.  6. Cell menu,
click-to-reference.  7. Desktop shell + CI.  8. Polish and README.
