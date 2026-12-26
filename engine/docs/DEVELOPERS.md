# Gizmo engine: developer notes

The formula engine for Gizmo, a tiny Sheets-style grid calculator. This is the skeleton: it
reads and runs formulas, handles cells, spill arrays, named ranges, named functions and saving.
The window UI comes later and will only talk to `src/index.ts`.

## Try it

Needs Node 22.18 or newer (runs the TypeScript files directly, no build step).

    npm install        # only needed for type checking
    npm test           # run all tests
    npm run typecheck  # check types
    npm run repl       # terminal version of Gizmo; type "help"

See the main README for what Gizmo does. This page is for working on the code.

## How a formula flows through the code

    "=ROUND([A1+2]*3, 1)"
      → lexer/tokenize.ts         splits text into tokens
      → parser/parseFormula.ts    builds a tree (parser/astNodes.ts)
      → evaluator/evaluate.ts     walks the tree
          → evaluator/evalCall.ts       finds the function (built-in, LAMBDA or named)
          → functions/...               runs it
      → workbook/calculator.ts    supplies cell values, catches circular references
      → workbook/spill.ts         places array results in neighbouring cells

## Where things live

| Folder | What it does |
|---|---|
| `src/values/` | The kinds of values: numbers/text/booleans, errors, arrays, LAMBDA functions, scopes |
| `src/coerce/` | Converting values the way Sheets does (`toNumber`, `toText`, `toBool`...) |
| `src/compare/` | Sorting and equality rules (case-insensitive text) |
| `src/format/` | How values are shown in a cell; `format/codes/` reads format codes like `0.00` or `yyyy-mm-dd` (used by `TEXT`) |
| `src/lexer/` | Splitting formula text into tokens |
| `src/parser/` | Building the formula tree, A1 addresses, operator precedence |
| `src/evaluator/` | Running the tree: operators, arrays, function calls, LAMBDA calls |
| `src/functions/` | Built-in functions, one folder per family (math, logic, text, lookup, array, lambda, dates) |
| `src/workbook/` | The grid: cell input, named ranges, named functions, calculation, spills, links between sheets (`sheetLinks.ts`) |
| `src/edits/` | Editing helpers for the UI: shifting references (`shiftFormula`), autofill series, copy/paste, undo/redo |
| `src/extras/` | Cell extras: number formats, checkboxes, dropdowns (data validation) and conditional formatting rules |
| `src/config/` | Configuration cells (`^^ color(...)`): reading them (`parseConfig`) and working out colours, bars and size |
| `src/storage/` | Saving and opening workspaces and the shared function library |
| `src/cli/` | The terminal version |
| `test/` | One test file per area |

## Adding a function

1. Write it in the matching folder under `src/functions/` (copy a neighbour; `defineScalar`
   makes it work on ranges automatically).
2. Add its list to `src/functions/allFunctions.ts`.
3. Add a test in the matching `test/functions.*.test.ts`.

## Differences from Google Sheets (on purpose, for now)

- `[ ]` works exactly like `( )` for grouping.
- Every formula works on whole arrays, so `ARRAYFORMULA` isn't needed (it's still accepted).
- Grid limit is 50 rows x 26 columns.
- Named ranges may also hold a constant or formula (`vat = 0.2`).
- Named functions can live in one workspace or in the shared library used by all workspaces.

## Known gaps

- No whole-column refs like `A:A` yet.
- Dates show as M/D/YYYY when a formula clearly returns a date (TODAY, DATE, EDATE...); other cell formats come with the UI.
- If two spills overlap, the later one (reading order) shows `#REF!`. In a rare loop (one spill's formula reads the
  other's area) the first one wins instead.
