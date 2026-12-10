# Journal 07 · Cycle 6 done: extras in the window (stable model: app 0.3)

**Test runs so far:** 25 (covers the 5-run check due at 25) · **Result:** all green: engine 76/76,
app 15/15, browser smoke 6/6, types clean.

## What I did
- **Right-click cell menu** (`view/cellMenu.ts`): Cut/Copy/Paste, Number format ▸ (Automatic, Number,
  Whole number, Percent, Currency, Date, Time, Scientific, or a custom code), Insert/Remove checkboxes,
  Dropdown list… (typed list or a range, reject or just warn), Colour rule… (14 conditions incl. custom formula,
  8 soft colours, bold; lists existing rules on those cells with a remove button), Clear contents, Clear formatting.
- All of it is undoable (`state/extrasActions.ts`).
- **Click-to-reference** (#10): while typing a formula, clicking a cell inserts `A1`; dragging makes `A1:A3`;
  clicking again replaces the reference just inserted. Only happens where a reference makes sense
  (after `=`, an operator, `(` or a comma); otherwise the click finishes the edit like before.
- **Arrow keys finish a typed-over edit** (#11), as in Sheets. After F2/Enter/double-click, arrows move the
  text cursor instead.
- Screenshot: `journal/screens/cycle6-cell-menu.png` (a tiny to-do list with ticks, currency and a red rule).

## What went wrong
Nothing broke this cycle. One test assertion I wrote was meaningless (it compared a value to itself); caught on
review and replaced with the real expectation (dropdown choices from a range are the raw values, `0.5` and `2`,
not the formatted `50.00%`; noted as #17).

## Roadmap check
App features for the first version are in. Cycle 7 next: the Windows desktop shell. Plan: Tauri v2 (Rust is
installed here, so I can at least compile-check the Linux build), always-on-top small window, global hotkey,
workspaces saved as real files, plus a GitHub Actions workflow to build the Windows installer once the repo exists.
