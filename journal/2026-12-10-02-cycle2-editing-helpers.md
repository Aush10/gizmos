# Journal 02 · Cycle 2 done: editing helpers (stable model: engine 0.3)

**Test runs so far:** 9 · **Result:** 71 of 71 tests pass, type check clean.

## What I did
New folder `engine/src/edits/`, one job per file:
- `shiftReference.ts` / `shiftFormula.ts`: move a formula to a new spot the Sheets way. `=A1+$B$1` one row
  down is `=A2+$B$1`; text inside quotes is left alone; a reference pushed off the sheet becomes `#REF!`.
- `fillSeries.ts`: what autofill puts in new cells. Numbers continue their step (a single number counts up,
  like Sheets), dates step by days in the same style you typed, `Item 9` → `Item 10`, `Q01` → `Q02`,
  formulas shift, anything else repeats.
- `autofill.ts`: fill down, up, right or left from a block.
- `copyPaste.ts`: copy shifts references, cut moves them as typed, pasting into a bigger area repeats the block.
- `editHistory.ts` + `storage/restoreWorkbook.ts`: undo/redo using whole-workspace snapshots (tiny grids make
  this the simplest safe option). A change that fails halfway is rolled back automatically.
- The terminal version got `fill`, `copy`, `cut`, `paste`, `undo`, `redo`, and every edit is undoable.

## What went wrong
Nothing in the tests. One slip in my own test command (wrong folder path, so run 7 ran zero tests); the
counting script still counted it. I'll make the script warn when zero tests run (#5).

## Roadmap check
Cycle 3 stays as planned. Cut/paste in Sheets also re-points other formulas at the moved cells; logged as #4
rather than doing it now, because it touches every formula and the UI doesn't need it to start.
