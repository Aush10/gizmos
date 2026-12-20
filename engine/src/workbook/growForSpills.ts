// Makes the grid bigger when a formula's result spills past its edge (up to the 50x26 limit).
// It only ever grows: shrinking stays the user's call, from the size menu.

import type { Workbook } from "./workbook.ts";
import { MAX_ROWS, MAX_COLS } from "./workbook.ts";
import type { GridSize } from "./spillSize.ts";

/** Grows the grid to fit every spill. Returns the new size, or null if nothing changed. */
export function growForSpills(wb: Workbook): GridSize | null {
  const start = { rows: wb.rows, cols: wb.cols };
  // A few rounds: a bigger grid can change results that depend on it (e.g. a whole-column ref).
  for (let round = 0; round < 3; round++) {
    const calc = wb.calculator();
    calc.computeAll();
    const rows = Math.min(MAX_ROWS, Math.max(wb.rows, calc.spillReach.rows));
    const cols = Math.min(MAX_COLS, Math.max(wb.cols, calc.spillReach.cols));
    if (rows === wb.rows && cols === wb.cols) break;
    wb.resize(rows, cols);
  }
  return wb.rows !== start.rows || wb.cols !== start.cols ? { rows: wb.rows, cols: wb.cols } : null;
}
