# Gizmo

A tiny grid calculator for your desktop. It works like a small Google Sheets: a handful of cells
(5×5 to start, up to 50×26), the same formula language, and only the functions you actually use.
It opens in a blink, stays on top in a corner of the screen, and hides with one hotkey.

![Gizmo with a small to-do list](journal/screens/cycle6-cell-menu.png)

## Get it

**Windows:** download the installer from this repository's **Releases** page (or from the latest
**Build Windows app** run under **Actions**) and run it. Windows may warn that the app isn't signed yet:
choose *More info → Run anyway*.

**Any browser:** with [Node.js](https://nodejs.org) 22.18 or newer, run `npm install` and `npm run build`
in the `app` folder, then open `app/dist/index.html`.

## Using it

| To… | Do this |
|---|---|
| Type in a cell | Select it and start typing. **Enter** saves and moves down, **Tab** moves right, **Esc** cancels |
| Change a cell | Double-click it, press **F2**, or edit it in the formula bar at the top |
| Write a formula | Start with `=`. `[ ]` works like `( )`, so `=[A1+2]*[B1-1]` is fine |
| Point at cells | While typing a formula, click a cell to insert it; drag for a range |
| Pick a function | Suggestions appear as you type; **↑ ↓** to choose, **Tab** to insert |
| Select a block | Drag, or **Shift**+click, or **Shift**+arrows. The bottom bar shows Sum · Avg · Count |
| Autofill | Drag the small square at the corner of the selection: `1, 2` → `3, 4, 5`, `Jan` → `Feb`, `Item 1` → `Item 2`, formulas shift |
| Autofill from the keyboard | Select a block that starts with something and has empty cells after it, then press **Enter**. It never writes over anything |
| Fill down or right | **Ctrl+D** copies the first row down, **Ctrl+R** copies the first column right. **Ctrl+Enter** while typing puts it in the whole selected block |
| Copy and paste | **Ctrl+C / Ctrl+X / Ctrl+V**, or right-click. Works with Sheets and Excel too, and the grid grows to fit |
| Move cells | Drag the border of the selection. Formulas that used those cells follow. Hold **Ctrl** to copy instead, **Esc** to call it off |
| Undo | **Ctrl+Z**, redo **Ctrl+Y** |
| Formats, tick boxes, dropdowns, colours | Right-click a cell (or **Shift+F10**) |
| Show or hide Gizmo | **Ctrl+Alt+G** from anywhere (desktop app; if another app owns it, Ctrl+Alt+Shift+G or Ctrl+Alt+`) |
| Share cells with [Thingamajig](thingamajig/) | 🔗 in the toolbar (desktop app) |
| Keep it on top | 📌 in the toolbar (desktop app) |

**Workspaces.** The name button at the top left switches between saved grids, makes new ones, renames and
deletes them. Formulas can read other workspaces: `=Budget!B2` or `='My Trip'!A1:A5`.
The `5×5` button changes the grid size. If a formula's result spills past the edge (like `=SEQUENCE(8)` in a
5-row grid), the grid grows to fit it, up to 50 rows by 26 columns. One Ctrl+Z undoes both.

**Names.** The *Names* button opens a panel for:
- **Named ranges:** `prices = A1:A5` or `vat = 0.2`, then `=SUM(prices)*vat`.
- **Named functions:** `MARKUP(price, pct) = price*(1+pct)`, then `=MARKUP(100, 0.2)`. Tick *library* to make
  a function available in every workspace.

**Cell extras** (right-click): number formats (percent, currency, date, time, or a code like `0.00` or
`yyyy-mm-dd`), tick boxes (they hold TRUE/FALSE, so `=COUNTIF(B2:B9, TRUE)` counts ticks), dropdown lists
(from a list you type or a range), colour rules (greater than, between, contains, custom formula...), and
data bars (a bar behind each number, longest for the biggest, so a column of numbers reads like a chart).

**Saving** is automatic. The desktop app keeps each workspace as a file in **Documents\Gizmo**.

**Loops (iterative calculation).** Normally a formula that refers back to itself, like `=A1+1` in A1, shows
`#REF!`. To let one formula loop, wrap it in `IT`: `=IT(A1+1)` recalculates the loop 3 times, `=IT(A1+1, 5)`
up to 5. To let every loop in a workspace run, click the `5×5` button and tick *Iterative calc* at the bottom.
Loops start from 0 and stop early once the numbers stop changing by more than 0.05.

**Errors explain themselves.** Select a cell showing `#REF!` or `#DIV/0!` and the bottom bar says why.

## Functions

| Family | Functions |
|---|---|
| Math | `+ - * / ^ %` `SUM` `PRODUCT` `AVERAGE` `MIN` `MAX` `COUNT` `COUNTA` `ABS` `SQRT` `POWER` `MOD` `PI` |
| Rounding | `ROUND` `ROUNDUP` `ROUNDDOWN` `INT` |
| Random | `RAND` `RANDBETWEEN` `RANDARRAY` |
| Conditional math | `COUNTIF` `COUNTIFS` `SUMIF` `SUMIFS` `AVERAGEIF` `AVERAGEIFS` `COUNTBLANK` |
| Logic | `IF` `IFS` `IFERROR` `IFNA` `AND` `OR` `NOT` `XOR` `NOR`* `XNOR`* `IT`* (`ITERATE`*) |
| Checks | `ISERROR` `ISNA` `ISBLANK` `ISNUMBER` `ISTEXT` |
| Text | `&` `LEN` `LEFT` `RIGHT` `MID` `FIND` `SEARCH` `SUBSTITUTE` `UPPER` `LOWER` `TRIM` `VALUE` `TO_TEXT` `TEXT` `CONCATENATE` `TEXTJOIN` `HYPERLINK` |
| Regex | `REGEXMATCH` `REGEXEXTRACT` `REGEXREPLACE` |
| Lookup | `XLOOKUP` `VLOOKUP` `HLOOKUP` `LOOKUP` `INDEX` `MATCH` `ROWS` `COLUMNS` |
| Arrays | `{1,2;3,4}` `SEQUENCE` `SORT` `ARRAYFORMULA` `TRANSPOSE` `FLATTEN` `FILTER` `UNIQUE` `VSTACK` `HSTACK` |
| LAMBDA | `LAMBDA` `LET` `MAP` `REDUCE` `SCAN` `MAKEARRAY` `BYROW` `BYCOL` |
| Dates | `TODAY` `NOW` `DATE` `DATEVALUE` `DAY` `MONTH` `YEAR` `WEEKDAY` `DAYS` `DAYS360` `EDATE` `EOMONTH` `DATEDIF` |

\* `NOR`, `XNOR` and `IT`/`ITERATE` aren't in Google Sheets; they're Gizmo extras.

Small differences from Sheets: every formula already works on whole ranges (so `ARRAYFORMULA` is optional),
dates typed as `2026-12-09` or `12/9/2026` are read as dates, and named ranges can hold a value or formula.

## For developers

| Folder | What's in it |
|---|---|
| [`engine/`](engine/) | The formula engine: parser, functions, cells, names, saving. No UI. Also a terminal version. |
| [`app/`](app/) | The grid window, plain TypeScript, runs in any browser |
| [`desktop/`](desktop/) | The Windows app (Tauri), wrapping `app/` |
| [`thingamajig/`](thingamajig/) | A browser extension that fills in web forms from Gizmo cells |
| `ROADMAP.md`, `ISSUES.md`, `journal/` | How the build was planned, what's left, and a log of each step |

Run everything with `tools/check-all.sh` (engine tests, app tests, the app in headless Chrome, and the
desktop app on Linux when Rust and xvfb are installed). Each folder's README has the details; the code is
split into many small files, each named for the one thing it does.

## Credits

Designed by Aush. Built with [Claude](https://claude.ai) by Anthropic.

## License

MIT. See [LICENSE](LICENSE).
