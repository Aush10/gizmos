// Copy, cut and paste of what was typed in cells.
// Copy+paste shifts relative references (like Sheets); cut+paste moves the text as it is.

import type { Workbook } from "../workbook/workbook.ts";
import { toA1 } from "../parser/cellAddress.ts";
import { shiftFormula } from "./shiftFormula.ts";
import { parseBlock, blockHeight, blockWidth } from "./cellBlock.ts";

export interface Clipboard {
  /** Rows of typed text, top-left first. */
  cells: string[][];
  /** Where it was copied from (for shifting references). */
  fromRow: number;
  fromCol: number;
  cut: boolean;
}

export function copyCells(wb: Workbook, range: string, cut = false): Clipboard {
  const b = parseBlock(range);
  const cells: string[][] = [];
  for (let r = b.r1; r <= b.r2; r++) {
    const row: string[] = [];
    for (let c = b.c1; c <= b.c2; c++) row.push(wb.entryAt(r, c)?.raw ?? "");
    cells.push(row);
  }
  return { cells, fromRow: b.r1, fromCol: b.c1, cut };
}

/**
 * Pastes at `target` (its top-left cell). If target is a bigger range that's a whole multiple of the
 * copied block, the block is repeated to fill it. Cut cells are cleared first. Returns the pasted range.
 */
export function pasteCells(wb: Workbook, clip: Clipboard, target: string): string {
  const t = parseBlock(target);
  const h = clip.cells.length, w = clip.cells[0]?.length ?? 0;
  const reps = (size: number, unit: number) => (size % unit === 0 ? size / unit : 1);
  const repR = reps(blockHeight(t), h), repC = reps(blockWidth(t), w);
  if (t.r1 + h * repR > wb.rows || t.c1 + w * repC > wb.cols) throw new Error("Paste area goes past the edge of the grid");

  const writes: [string, string][] = [];
  for (let i = 0; i < repR; i++) for (let j = 0; j < repC; j++) {
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
      const row = t.r1 + i * h + r, col = t.c1 + j * w + c;
      const raw = clip.cells[r][c];
      writes.push([toA1(row, col), clip.cut ? raw : shiftFormula(raw, row - clip.fromRow - r, col - clip.fromCol - c)]);
    }
  }
  if (clip.cut) {
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) wb.setCell(toA1(clip.fromRow + r, clip.fromCol + c), "");
  }
  for (const [addr, raw] of writes) wb.setCell(addr, raw);
  return `${toA1(t.r1, t.c1)}:${toA1(t.r1 + h * repR - 1, t.c1 + w * repC - 1)}`;
}
