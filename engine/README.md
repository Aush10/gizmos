# Gizmo

A tiny grid calculator for your desktop. It works like a small Google Sheets: a handful of
cells (5x5 by default, up to 50x26), the same formula language, and only the functions you
actually use. It opens in seconds and stays out of the way in a corner of the screen.

> **Status:** the formula engine is built and tested. The desktop window comes next.
> Today you can try everything in a terminal version (see [Try it now](#try-it-now)).

## What it does

- **Sheets formulas.** Type `=` and write formulas the way you would in Google Sheets.
  `[ ]` works as brackets too, so `=[A1+2]*[B1-1]` is fine.
- **Arrays that spill.** `=SEQUENCE(3)` fills three cells down, just like Sheets.
- **Named ranges.** Give a range or value a name (`prices = A1:A5`, `vat = 0.2`) and use
  it in formulas: `=SUM(prices)*vat`.
- **Named functions.** Make your own: `MARKUP(price, pct) = price * (1 + pct)`, then use
  `=MARKUP(100, 0.2)`. Keep them in one workspace or in your library, shared by all of them.
- **Workspaces.** Save as many grids as you like, and reference one from another:
  `=Budget!B2` or `='My Trip'!A1:A5`.
- **Autofill, copy/paste, undo.** Extend `1, 2` into `3, 4, 5`, `Item 1` into `Item 2`, or copy a formula
  down and its references follow, just like Sheets. Every change can be undone.
- **Cell extras.** Number formats (`percent`, `currency`, `0.00`, `yyyy-mm-dd`...), tick boxes, dropdown lists
  (from a list or a range) and colours that change with the value (conditional formatting).
- **Clear errors.** Every error says why it happened, e.g.
  *"Array result was not expanded because it would overwrite data in A2."*

## Functions

| Family | Functions |
|---|---|
| Math | `+ - * / ^ %` `SUM` `PRODUCT` `AVERAGE` `MIN` `MAX` `COUNT` `COUNTA` `ABS` `SQRT` `POWER` `MOD` `PI` |
| Rounding | `ROUND` `ROUNDUP` `ROUNDDOWN` `INT` |
| Random | `RAND` `RANDBETWEEN` `RANDARRAY` |
| Conditional math | `COUNTIF` `COUNTIFS` `SUMIF` `SUMIFS` `AVERAGEIF` `AVERAGEIFS` `COUNTBLANK` |
| Logic | `IF` `IFS` `IFERROR` `IFNA` `AND` `OR` `NOT` `XOR` `NOR`* `XNOR`* |
| Checks | `ISERROR` `ISNA` `ISBLANK` `ISNUMBER` `ISTEXT` |
| Text | `&` `LEN` `LEFT` `RIGHT` `MID` `FIND` `SEARCH` `SUBSTITUTE` `UPPER` `LOWER` `TRIM` `VALUE` `TO_TEXT` `TEXT` `CONCATENATE` `TEXTJOIN` `HYPERLINK` |
| Regex | `REGEXMATCH` `REGEXEXTRACT` `REGEXREPLACE` |
| Lookup | `XLOOKUP` `VLOOKUP` `HLOOKUP` `LOOKUP` `INDEX` `MATCH` `ROWS` `COLUMNS` |
| Arrays | `{1,2;3,4}` `SEQUENCE` `SORT` `ARRAYFORMULA` `TRANSPOSE` `FLATTEN` `FILTER` `UNIQUE` `VSTACK` `HSTACK` |
| LAMBDA | `LAMBDA` `LET` `MAP` `REDUCE` `SCAN` `MAKEARRAY` `BYROW` `BYCOL` |
| Dates | `TODAY` `NOW` `DATE` `DATEVALUE` `DAY` `MONTH` `YEAR` `WEEKDAY` `DAYS` `DAYS360` `EDATE` `EOMONTH` `DATEDIF` |

\* `NOR` and `XNOR` aren't in Google Sheets; they're Gizmo extras.

Small differences from Sheets: every formula already works on whole ranges (so
`ARRAYFORMULA` is optional), and dates typed as `2026-12-09` or `12/9/2026` are read as dates.

## Try it now

You need [Node.js](https://nodejs.org) version 22.18 or newer.

1. Download this repository (green **Code** button → **Download ZIP**) and unzip it.
2. Open a terminal in the unzipped folder.
3. Run `node src/cli/repl.ts`
4. Type `help` to see the commands. A few to start with:

```
> A1 5
> B1 =A1*[2+1]
> fn MARKUP(price, pct) = price * (1 + pct)
> C1 =MARKUP(B1, 0.2)
> save
```

Workspaces are saved in a `.gizmo` folder in your home folder.

## Coming next

The desktop window: an always-on-top mini grid with a formula bar, adjustable size and a
hotkey to show or hide it. After that: checkboxes, dropdown lists, simple conditional
colours, autofill and function autocomplete.

## Credits

Designed by Aush. Built with [Claude](https://claude.ai) by Anthropic.

Developer notes (how the code is organised, how to add a function) are in
[docs/DEVELOPERS.md](docs/DEVELOPERS.md).
