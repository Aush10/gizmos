# Journal 01 · Cycle 1 done: engine gaps (stable model: engine 0.2)

**Test runs so far:** 6 · **Result:** 66 of 66 tests pass, type check clean.

## What I did
- Wrote `ROADMAP.md` (8 cycles), `ISSUES.md`, this journal folder, and `tools/test.sh`, which counts test runs
  and says when a journal entry is due.
- **SORT**: sorts rows by one or more columns, ascending or descending; blank cells always go last like Sheets.
- **TEXT(number, format)**: a full format-code reader in `engine/src/format/codes/` (5 small files):
  `0.00`, `#,##0`, `0%`, `$#,##0.00;($#,##0.00)`, `000-0000`, `0.00E+00`, `0.0,,"M"`, `@` for text,
  and dates/times like `yyyy-mm-dd`, `dddd, mmmm d`, `h:mm AM/PM`. Cycle 3 reuses it for per-cell number formats.
- **Overlapping spills** now show `#REF!` on the later formula, with the message
  "would overlap the result of B1", instead of silently letting the first win.

## What went wrong and how it was fixed
- `%` and `,` vanished in some formats because the fraction/date fillers skipped those tokens. Fixed in run 3.
- My tests used `\"` inside formula strings; the formula language (like Sheets) uses `""`. Test bug, not engine bug.
- `0.0,,"M"` didn't scale by a million because I only looked for scaling commas before the decimal point. Fixed.

## Left for later
Logged as #1 to #3 in ISSUES.md.
