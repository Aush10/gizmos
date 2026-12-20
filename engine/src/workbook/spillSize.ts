// How far array results reach, so the grid can grow to fit them (see growForSpills.ts).

import type { Value } from "../values/valueTypes.ts";
import { ArrayValue } from "../values/arrayValue.ts";

export interface GridSize { rows: number; cols: number }

/** Widens `reach` to cover an array result anchored at (row, col). Single values reach nowhere new. */
export function noteSpillReach(reach: GridSize, result: Value, row: number, col: number): void {
  if (!(result instanceof ArrayValue) || (result.height === 1 && result.width === 1)) return;
  reach.rows = Math.max(reach.rows, row + result.height);
  reach.cols = Math.max(reach.cols, col + result.width);
}
