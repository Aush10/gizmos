# Issues

Follow-up work found along the way. Moves to GitHub issues once the repo exists.
Format: `#N [area] title` then a line on why it matters. Closed issues move to the bottom.

## Open

- **#1 [engine] Spill overlap check can fall back to "first wins" in a loop.** If formula X's spill check needs
  formula Y's result and Y reads cells inside X's area, the check is skipped to avoid a false circular error. Rare; revisit with a dependency graph.
- **#2 [engine] TEXT format gaps.** No fractions (`# ?/?`), elapsed time (`[h]:mm`), colours (`[Red]`), or
  locale-specific separators. Add if Aush uses them.
- **#4 [engine] Cut/paste doesn't re-point other formulas.** In Sheets, moving A1 to C1 changes `=A1*2`
  elsewhere to `=C1*2`. Gizmo moves the cell only. Needs a "rewrite references to a block" helper.
- **#7 [engine] Grid view re-reads dropdown ranges for every dropdown cell.** Fine for small grids; cache per
  rule if a 50x26 grid full of dropdowns feels slow.
- **#8 [engine] No "number between" or "date" validation**, only list/range dropdowns. Add if wanted.
- **#9 [engine] Conditional rules don't move when cells are cut/pasted or the grid shrinks.** Rules keep their
  typed range text. Pairs with #4.
- **#12 [app] Column widths are fixed at 80px.** Resizable columns (drag the header edge), saved per workspace.
- **#15 [app] Library changes are saved even if the workspace isn't**, and there's no undo for library edits.
  Probably fine (the library is meant to be global), but worth a confirm on delete.
- **#16 [app] Workspace order is alphabetical.** Tabs in the order you made them, or drag to reorder, would feel nicer.
- **#17 [engine] Dropdowns from a range list raw values, not formatted ones** (`0.5`, not `50.00%`). Picking
  still works; showing the formatted text would look nicer.
- **#18 [app] Inserted references aren't colour-highlighted** in the grid like Sheets does. Nice to have.
- **#20 [desktop] Hotkey, pin and remembered window position are untested on Windows.** Needs a manual run of the
  installer. Ctrl+Alt+G did clash with another app on the first Windows install and crashed Gizmo at launch; it now falls back to Ctrl+Alt+Shift+G or Ctrl+Alt+` and never blocks startup. A setting to pick your own key is still open.
- **#21 [desktop] No auto-update.** Tauri has an updater plugin; needs signing keys and a release feed.
- **#22 [desktop] Windows installer is unsigned**, so SmartScreen will warn on first run ("More info → Run anyway").
- **#23 [engine] Renaming a workspace breaks formulas in other workspaces.** `=S2!A1` turns into #REF! after S2 is
  renamed, and the formula text isn't rewritten. Found in the Dec 15 engine review.
- **#24 [engine] One bad workspace file stops every workspace from opening.** `openAll` throws on the first file
  that fails (for example a saved named function whose name later becomes a built-in, or a cell outside the grid).
  Skip or repair the bad file and say which one.
- **#25 [engine] Two workspace names can save to the same file.** `a/b` and `a_b` both become `a_b.gizmo.json`, and
  `Budget`/`budget` clash on Windows. The second save silently overwrites the first.
- **#26 [engine] Typed money like `$1,200.50` is stored as text**, so `=A1+1` gives #VALUE!. Sheets reads it as a
  number. `VALUE("$5")` and `VALUE("1,000")` also fail.
- **#27 [engine] `=0.1+0.2=0.3` is FALSE.** Sheets compares at 15 significant digits and says TRUE.
- **#28 [engine] Results of date maths lose the date look.** `=A1+1` where A1 is a date shows 46366, not 12/10/2026.
- **#29 [engine] Missing common functions:** NA, CHOOSE, SWITCH, ROW, COLUMN, MEDIAN, PROPER, REPT, SPLIT.
  Whole-column ranges (`A:A`, `A1:A`) are a parse error.
- **#30 [engine] A very long reference chain (1,000+ cells) throws a JS stack overflow** instead of an error value.
  Unlikely in a small grid; worth a guard so the app never crashes.
- **#31 [thingamajig] Fields in frames from another site aren't listed** (card payment boxes, mostly). Needs a wider
  permission that the browser asks for per site.
- **#32 [thingamajig] Nothing is remembered between uses.** Saving which cell goes with which field, per page, would
  make repeat forms one click.
- **#33 [thingamajig] Sharing with Gizmo is untested on Windows.** Needs a run of the new installer.
- **#34 [hobnob] Untested on two screens, scaled screens and beside programs running as administrator.** Needs a
  try on a real computer, along with the real Gizmo and Thingamabob.
- **#35 [hobnob] Snaps aren't remembered** after the Hobnob closes or the computer restarts, and it doesn't start with Windows.

## Closed

- **#19 Right-click menu has no keyboard shortcut** Done in cycle 8.
- **#14 Named ranges and functions can't be edited in place** Done in cycle 8.
- **#13 No visible marker for copied cells** Done in cycle 8.
- **#6 Autofill doesn't know month/day names** Done in cycle 8.
- **#3 Recalculation is all-or-nothing.** Measured in cycle 8: 9 ms per edit on a full 50x26 grid. Not needed.
- **#10 [app] Click cells while typing a formula to insert references.** Done in cycle 6.
- **#11 [app] Arrow keys finish an edit that began by typing.** Done in cycle 6.
- **#5 [tools] test.sh should warn when a run finds zero tests.** Fixed in cycle 2: it now prints a warning and fails.
