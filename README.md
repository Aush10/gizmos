# Gizmo

A tiny grid calculator for your desktop. It works like a small Google Sheets: a handful of cells
(5×5 to start, up to 50×26), the same formula language, and only the functions you actually use.
It opens in a blink, stays on top in a corner of the screen, and hides with one hotkey.

![Gizmo with its right-click menu open](journal/screens/right-click-menu.png)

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
| Copy and paste | **Ctrl+C / Ctrl+X / Ctrl+V**. Works with Sheets and Excel too |
| Undo | **Ctrl+Z**, redo **Ctrl+Y** |
| Formats, tick boxes, dropdowns, colours | Right-click a cell (or **Shift+F10**) |
| Show or hide Gizmo | **Ctrl+Alt+G** from anywhere (desktop app; if another app owns it, Ctrl+Alt+Shift+G or Ctrl+Alt+`) |
| Workspaces, grid size, names | Right-click anywhere |
| See which cells a formula uses | Select it (or start typing it) and look at the row under the formula |
| Share cells with [Thingamajig](thingamajig/) | Right-click, *Share with Thingamajig* (desktop app) |
| Keep it on top | Right-click, *Keep on top* (desktop app) |

**No menu bar.** The top of the window holds only the formula and the cell tracker. Everything else is a
right-click away: on a cell you get the cell's tools with Gizmo's own menu below them, and anywhere else you get just
Gizmo's menu. The current workspace's name is at the bottom left.

**Cell tracker.** Under the formula is a tag for each cell or range it uses, with the value it holds right now. Cells
with an error are red, so you can see which one is breaking the result. Names are shown as the real cells behind them
(`prices` shows as `A1:A5`). The same cells get a dashed outline in the grid, and clicking a tag jumps to them.

**Workspaces.** Right-click and choose *Workspace* to switch between saved grids, make new ones, rename and
delete them. Formulas can read other workspaces: `=Budget!B2` or `='My Trip'!A1:A5`.
*Grid size* in the same menu changes the rows and columns. If a formula's result spills past the edge (like `=SEQUENCE(8)` in a
5-row grid), the grid grows to fit it, up to 50 rows by 26 columns. One Ctrl+Z undoes both.

**Names.** Right-click and choose *Names panel* for:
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
up to 5. To let every loop in a workspace run, right-click, choose *Grid size* and tick *Iterative calc*.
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
