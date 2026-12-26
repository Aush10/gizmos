// The cell tracker: which cells the current formula uses and what each one holds right now,
// so you can see which one is causing trouble. Follows what you type, before you press Enter.

import { ErrorValue, blockToText, usedCells, type CellBlock, type Workbook } from "../engine.ts";
import type { AppState } from "./appState.ts";

export interface TrackedCells {
  /** "A1", "A1:B3" or "Budget!A1". */
  label: string;
  /** The cell's value, "6 cells" for a range, or the first error found ("A3 #DIV/0!"). */
  shows: string;
  /** Why it shows an error, or null when all is well. */
  error: string | null;
  /** The named range or function the formula used to get here, or null. */
  via: string | null;
  block: CellBlock;
  /** True when the cells are in this grid (so they can be marked and jumped to). */
  here: boolean;
}

export function trackedCells(state: AppState): TrackedCells[] {
  const text = state.edit ? state.edit.text : state.activeCell.input;
  return usedCells(state.wb, text).map((u) => {
    const wb = u.sheet ? state.wb.links?.get(u.sheet) : state.wb;
    const base = { label: u.sheet ? `${u.sheet}!${u.address}` : u.address, via: u.via, block: u.block, here: !u.sheet };
    return { ...base, ...(wb ? look(wb, u.block) : { shows: "#REF!", error: `There's no workspace called "${u.sheet}"` }) };
  });
}

/** True when this cell of the current grid is one the formula uses. */
export function isTracked(tracked: TrackedCells[], row: number, col: number): boolean {
  return tracked.some(({ here, block: b }) => here && row >= b.r1 && row <= b.r2 && col >= b.c1 && col <= b.c2);
}

function look(wb: Workbook, b: CellBlock): { shows: string; error: string | null } {
  if (b.r2 >= wb.rows || b.c2 >= wb.cols) return { shows: "#REF!", error: `Outside the ${wb.rows}x${wb.cols} grid` };
  const one = b.r1 === b.r2 && b.c1 === b.c2;
  for (let r = b.r1; r <= b.r2; r++) for (let c = b.c1; c <= b.c2; c++) {
    const v = wb.valueAt(r, c);
    if (!(v instanceof ErrorValue)) continue;
    const where = blockToText({ r1: r, c1: c, r2: r, c2: c });
    return { shows: one ? v.code : `${where} ${v.code}`, error: `${where}: ${v.message || v.code}` };
  }
  if (one) return { shows: wb.displayAt(b.r1, b.c1) || "empty", error: null };
  return { shows: `${(b.r2 - b.r1 + 1) * (b.c2 - b.c1 + 1)} cells`, error: null };
}
