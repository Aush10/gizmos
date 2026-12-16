# Journal 06 · Cycle 5 done: workspaces and names in the window (stable model: app 0.2)

**Test runs so far:** 22 · **Result:** all green: engine 76/76, app 11/11, browser smoke 4/4, types clean.

## What I did
- **Toolbar** above the formula bar: workspace button (current name ▾), grid size button (`5×5`), Names toggle.
- **Workspace menu**: switch, `+ New workspace`, rename (renames the saved file too), delete with a
  confirmation that warns about `#REF!` in other workspaces. All workspaces stay open and linked, so
  `=Untitled!A1+1` works across them (tested in Chrome).
- **Grid size** panel: rows and columns, refuses to cut off cells that have content (shows why).
- **Names panel** (side drawer): named ranges, workspace functions, and library functions shared by every
  workspace. Add with `vat = 0.2` or `MARKUP(p, pct) = p*(1+pct)`; remove with the bin. Name edits are undoable.
- **Autocomplete** while typing a formula: built-ins, your functions and your ranges, with syntax and a
  one-line description; arrows to choose, Tab to insert. Screenshot: `journal/screens/cycle5-names-autocomplete.png`.

## What went wrong
- Suggestion ranking (see journal 05). Fixed.
- I briefly set a status message by poking the state directly; replaced it with a proper `showMessage` action.
- The Names panel would have wiped half-typed forms after an error, because it redrew on every change.
  It now redraws only when the names themselves change.

## Roadmap check
Cycle 6 next: the cell menu (right-click) for number formats, checkboxes, dropdowns and colour rules, plus
#10 (click to insert a reference while typing a formula) and #11 (arrows commit when the edit began by typing),
since both are everyday Sheets habits.
