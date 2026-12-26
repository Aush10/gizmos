// Makes the grid big enough for a paste or a move that would run past its edge (up to the 50x26 limit).

import type { Workbook } from "./workbook.ts";
import { MAX_ROWS, MAX_COLS } from "./workbook.ts";

export function growToFit(wb: Workbook, rows: number, cols: number): void {
  if (rows > MAX_ROWS || cols > MAX_COLS) {
    throw new Error(`That needs a ${rows}x${cols} grid, and the biggest is ${MAX_ROWS}x${MAX_COLS}`);
  }
  if (rows > wb.rows || cols > wb.cols) wb.resize(Math.max(rows, wb.rows), Math.max(cols, wb.cols));
}
