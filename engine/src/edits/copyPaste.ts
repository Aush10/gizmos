// Copy, cut and paste of what was typed in cells.
// Copy+paste shifts relative references (like Sheets); cut+paste moves the cells, and formulas that pointed at them follow.

import type { Workbook } from "../workbook/workbook.ts";
import { toA1 } from "../parser/cellAddress.ts";
import { shiftFormula } from "./shiftFormula.ts";
import { parseBlock, blockHeight, blockWidth, type CellBlock } from "./cellBlock.ts";
import { moveReferences } from "./moveReferences.ts";
import { growToFit } from "../workbook/growToFit.ts";
import { displayValue } from "../format/displayValue.ts";
import type { CellExtras } from "../extras/cellExtras.ts";

export interface Clipboard {
  /** Rows of typed text, top-left first. */
  cells: string[][];
  /** Number formats, checkboxes and dropdowns travel with the cells. */
  extras: (CellExtras | undefined)[][];
  /** Where it was copied from (for shifting references). */
  fromRow: number;
  fromCol: number;
  cut: boolean;
  /** The workspace it came from. A cut pasted into another workspace leaves the original alone. */
  from?: Workbook;
}

export function copyCells(wb: Workbook, range: string, cut = false): Clipboard {
  const b = parseBlock(range);
  const cells: string[][] = [], extras: (CellExtras | undefined)[][] = [];
  for (let r = b.r1; r <= b.r2; r++) {
    const row: string[] = [], ex: (CellExtras | undefined)[] = [];
    for (let c = b.c1; c <= b.c2; c++) {
      row.push(wb.entryAt(r, c)?.raw ?? spilledText(wb, r, c, b));
      const e = wb.extras.get(r, c);
      ex.push(e && structuredClone(e));
    }
    cells.push(row);
    extras.push(ex);
  }
  return { cells, extras, fromRow: b.r1, fromCol: b.c1, cut, from: wb };
}

/** A cell filled by a spill copies as its value, unless the formula that fills it may be in the copied block too. */
function spilledText(wb: Workbook, row: number, col: number, b: CellBlock): string {
  const value = wb.valueAt(row, col);
  if (value === null) return "";
  for (let r = b.r1; r <= row; r++) for (let c = b.c1; c <= col; c++) {
    if (wb.entryAt(r, c)?.kind === "formula") return "";
  }
  return typeof value === "number" ? String(value) : displayValue(value);
}

/**
 * Pastes at `target` (its top-left cell). If target is a bigger range that's a whole multiple of the
 * copied block, the block is repeated to fill it (a cut lands once). Cut cells are cleared first.
 * With `grow`, the grid gets bigger if the paste runs past its edge. Returns the pasted range.
 */
export function pasteCells(wb: Workbook, clip: Clipboard, target: string, opts: { grow?: boolean } = {}): string {
  const t = parseBlock(target);
  const h = clip.cells.length, w = clip.cells[0]?.length ?? 0;
  const moving = clip.cut && (!clip.from || clip.from === wb);
  const reps = (size: number, unit: number) => (!moving && size % unit === 0 ? size / unit : 1);
  const repR = reps(blockHeight(t), h), repC = reps(blockWidth(t), w);
  if (opts.grow) growToFit(wb, t.r1 + h * repR, t.c1 + w * repC);
  else if (t.r1 + h * repR > wb.rows || t.c1 + w * repC > wb.cols) throw new Error("Paste area goes past the edge of the grid");

  const writes: [number, number, string, CellExtras | undefined][] = [];
  for (let i = 0; i < repR; i++) for (let j = 0; j < repC; j++) {
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
      const row = t.r1 + i * h + r, col = t.c1 + j * w + c;
      const raw = clip.cells[r][c];
      const text = clip.cut ? raw : shiftFormula(raw, row - clip.fromRow - r, col - clip.fromCol - c);
      writes.push([row, col, text, clip.extras[r]?.[c]]);
    }
  }
  if (moving) {
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
      wb.extras.set(clip.fromRow + r, clip.fromCol + c, undefined);
      wb.setCell(toA1(clip.fromRow + r, clip.fromCol + c), "");
    }
  }
  for (const [row, col, raw, extras] of writes) {
    wb.extras.set(row, col, extras);
    wb.setCell(toA1(row, col), raw, { skipValidation: true });
  }
  if (moving) {
    const from = { r1: clip.fromRow, c1: clip.fromCol, r2: clip.fromRow + h - 1, c2: clip.fromCol + w - 1 };
    moveReferences(wb, from, t.r1 - from.r1, t.c1 - from.c1);
  }
  return `${toA1(t.r1, t.c1)}:${toA1(t.r1 + h * repR - 1, t.c1 + w * repC - 1)}`;
}
