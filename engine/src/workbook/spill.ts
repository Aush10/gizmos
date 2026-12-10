// Spilling: when a formula returns an array, it fills the cells to its right and below.
// It can't spill over cells that already have content, or past the edge of the grid.

import type { Value } from "../values/valueTypes.ts";
import { ArrayValue } from "../values/arrayValue.ts";
import { err } from "../values/errorValue.ts";
import { toA1 } from "../parser/cellAddress.ts";

export interface SpillGrid {
  rows: number;
  cols: number;
  hasContent(row: number, col: number): boolean;
}

/** Returns the result unchanged if it can spill, or a #REF! error explaining why not. */
export function checkSpill(result: Value, row: number, col: number, grid: SpillGrid): Value {
  if (!(result instanceof ArrayValue) || (result.height === 1 && result.width === 1)) return result;
  const lastRow = row + result.height - 1, lastCol = col + result.width - 1;
  if (lastRow >= grid.rows || lastCol >= grid.cols) {
    return err("#REF!", `Result is ${result.height}x${result.width} and doesn't fit in the grid. Make the grid bigger to see it all`);
  }
  for (let r = row; r <= lastRow; r++) {
    for (let c = col; c <= lastCol; c++) {
      if ((r !== row || c !== col) && grid.hasContent(r, c)) {
        return err("#REF!", `Array result was not expanded because it would overwrite data in ${toA1(r, c)}`);
      }
    }
  }
  return result;
}

/** If the anchor's spill covers (row, col), the value there; otherwise undefined. */
export function spilledValueAt(result: Value, anchorRow: number, anchorCol: number, row: number, col: number): Value | undefined {
  if (!(result instanceof ArrayValue)) return undefined;
  const r = row - anchorRow, c = col - anchorCol;
  if (r < 0 || c < 0 || r >= result.height || c >= result.width) return undefined;
  return result.get(r, c);
}
