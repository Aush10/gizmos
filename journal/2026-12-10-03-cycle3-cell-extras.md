# Journal 03 · Cycle 3 done: cell extras model (stable model: engine 0.4)

**Test runs so far:** 12 (this entry also covers the 5-run check due at run 10) · **Result:** 76 of 76 pass, types clean.

## What I did
New folder `engine/src/extras/`:
- **Number formats** (`numberFormats.ts`, `format/presets.ts`, `format/displayCell.ts`): any cell can carry a
  format code or a friendly name (`percent`, `currency`, `date`, `time`, `scientific`...). Only the look
  changes; formulas still see the real number. Reuses cycle 1's TEXT code reader.
- **Checkboxes** (`checkboxes.ts`): tick boxes that hold TRUE/FALSE, so `COUNTIF(A1:A5, TRUE)` counts ticks.
- **Dropdowns** (`dropdowns.ts`, `validation.ts`): from a typed list or from a range (named ranges work too).
  Strict ones refuse other values with a clear message; lenient ones accept and show a warning.
- **Conditional formatting** (`conditionalFormats.ts`, `matchCondition.ts`, `styleForCell.ts`): greater/less/
  equal/between/contains/starts/ends/empty and custom formulas that shift per cell like Sheets. First match wins;
  rules can be reordered.
- The grid snapshot (`gridView.ts`) now tells the UI everything: checkbox, dropdown choices, warning, style.
- Workspace files are now **version 2** (old version 1 files still open, tested). Undo, copy/paste and
  autofill carry the extras along.
- Terminal: `format`, `checkbox`, `tick`, `dropdown`, `color` commands.

## What went wrong
- A slice-and-move refactor (pulling checkbox/dropdown methods out of `workbook.ts` to keep it small) deleted
  five neighbouring methods by accident. The type checker caught it at once; restored from the git copy.
- One test expectation was wrong about rule order (the engine was right).

## Roadmap check
Engine side is complete for now. Next is the big one: cycle 4, the grid window. Plan stays: plain TypeScript +
esbuild, logic in small testable modules, a headless Chrome smoke test (Chrome is available here).
