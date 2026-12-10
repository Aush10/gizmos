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

## Closed

- **#5 [tools] test.sh should warn when a run finds zero tests.** Fixed in cycle 2: it now prints a warning and fails.
