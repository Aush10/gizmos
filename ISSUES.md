# Issues

Follow-up work found along the way. Moves to GitHub issues once the repo exists.
Format: `#N [area] title` then a line on why it matters. Closed issues move to the bottom.

## Open

- **#1 [engine] Spill overlap check can fall back to "first wins" in a loop.** If formula X's spill check needs
  formula Y's result and Y reads cells inside X's area, the check is skipped to avoid a false circular error. Rare; revisit with a dependency graph.
- **#2 [engine] TEXT format gaps.** No fractions (`# ?/?`), elapsed time (`[h]:mm`), colours (`[Red]`), or
  locale-specific separators. Add if Aush uses them.
- **#3 [engine] Recalculation is all-or-nothing.** Any edit rebuilds the whole calculator snapshot. Fine for 50x26,
  but cross-sheet links make every linked sheet recalc too. Measure in cycle 8.
- **#4 [engine] Cut/paste doesn't re-point other formulas.** In Sheets, moving A1 to C1 changes `=A1*2`
  elsewhere to `=C1*2`. Gizmo moves the cell only. Needs a "rewrite references to a block" helper.
- **#6 [engine] Autofill doesn't know month/day names** ("Jan" → "Feb", "Mon" → "Tue"). Easy add to fillSeries.
- **#7 [engine] Grid view re-reads dropdown ranges for every dropdown cell.** Fine for small grids; cache per
  rule if a 50x26 grid full of dropdowns feels slow.
- **#8 [engine] No "number between" or "date" validation**, only list/range dropdowns. Add if wanted.
- **#9 [engine] Conditional rules don't move when cells are cut/pasted or the grid shrinks.** Rules keep their
  typed range text. Pairs with #4.
- **#12 [app] Column widths are fixed at 80px.** Resizable columns (drag the header edge), saved per workspace.
- **#13 [app] No visible marker for copied cells** (Sheets shows marching ants).
- **#14 [app] Named ranges and functions can't be edited in place**, only removed and re-added.
  (The state already supports `oldName` for renames; the panel needs an edit button.)
- **#15 [app] Library changes are saved even if the workspace isn't**, and there's no undo for library edits.
  Probably fine (the library is meant to be global), but worth a confirm on delete.
- **#16 [app] Workspace order is alphabetical.** Tabs in the order you made them, or drag to reorder, would feel nicer.
- **#17 [engine] Dropdowns from a range list raw values, not formatted ones** (`0.5`, not `50.00%`). Picking
  still works; showing the formatted text would look nicer.
- **#18 [app] Inserted references aren't colour-highlighted** in the grid like Sheets does. Nice to have.
- **#19 [app] Right-click menu has no keyboard shortcut** (Shift+F10 / the menu key). Accessibility.
- **#20 [desktop] Hotkey, pin and remembered window position are untested on Windows.** Needs a manual run of the
  installer. Also: Ctrl+Alt+G may clash with another app; make it configurable if so.
- **#21 [desktop] No auto-update.** Tauri has an updater plugin; needs signing keys and a release feed.
- **#22 [desktop] Windows installer is unsigned**, so SmartScreen will warn on first run ("More info → Run anyway").

## Closed

- **#10 [app] Click cells while typing a formula to insert references.** Done in cycle 6.
- **#11 [app] Arrow keys finish an edit that began by typing.** Done in cycle 6.

- **#5 [tools] test.sh should warn when a run finds zero tests.** Fixed in cycle 2: it now prints a warning and fails.
