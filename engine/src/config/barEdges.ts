// Which sides of a cell a bargrid draws on. Bars go round the outside of the area and after every
// so many rows and columns inside it, counted from the area's top-left cell.

import type { CellBlock } from "../edits/cellBlock.ts";
import type { ConfigColour } from "./configTypes.ts";

export interface Bar { colour: ConfigColour; thickness: number }
export interface CellBars { top?: Bar; right?: Bar; bottom?: Bar; left?: Bar }
export interface BarGrid { block: CellBlock; rows: number; cols: number; bar: Bar }

/** The bars round one cell, or null. Later bargrids are drawn over earlier ones. */
export function barsAt(grids: BarGrid[], row: number, col: number): CellBars | null {
  const out: CellBars = {};
  for (const { block: b, rows, cols, bar } of grids) {
    if (row < b.r1 || row > b.r2 || col < b.c1 || col > b.c2) continue;
    // 0 rows (or columns) means no bars in that direction.
    if (rows && row === b.r1) out.top = bar;
    if (rows && (row === b.r2 || (row - b.r1 + 1) % rows === 0)) out.bottom = bar;
    if (cols && col === b.c1) out.left = bar;
    if (cols && (col === b.c2 || (col - b.c1 + 1) % cols === 0)) out.right = bar;
  }
  return Object.keys(out).length ? out : null;
}
