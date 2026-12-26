// Dragging a block of cells somewhere else: a cut and paste in one step (or a copy and paste, with Ctrl held).
// The grid grows if the block hangs over the edge.

import type { Workbook } from "../workbook/workbook.ts";
import { toA1 } from "../parser/cellAddress.ts";
import { copyCells, pasteCells } from "./copyPaste.ts";

/** Moves (or copies) `source` so its top-left cell lands on toRow/toCol. Returns the range it now covers. */
export function moveCells(wb: Workbook, source: string, toRow: number, toCol: number, copy = false): string {
  return pasteCells(wb, copyCells(wb, source, !copy), toA1(toRow, toCol), { grow: true });
}
