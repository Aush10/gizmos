// Filling a selected block from the keyboard, without dragging the fill handle.

import type { Workbook } from "../workbook/workbook.ts";
import { toA1 } from "../parser/cellAddress.ts";
import { autofill } from "./autofill.ts";
import { copyCells, pasteCells } from "./copyPaste.ts";
import { shiftFormula } from "./shiftFormula.ts";
import { parseBlock, blockToText, type CellBlock } from "./cellBlock.ts";

/**
 * Enter on a selected block: carries on what's at its start into the empty cells after it (1, 2 -> 3, 4, 5).
 * Goes right if whole columns at the end are empty, then down each column. Never writes over anything.
 * Returns false if there was nothing to fill.
 */
export function fillEmptyCells(wb: Workbook, range: string): boolean {
  const b = parseBlock(range);
  const width = filledColumns(wb, b);
  let filled = false;
  if (width > 0 && b.c1 + width - 1 < b.c2) {
    for (let r = b.r1; r <= b.r2; r++) {
      filled = fillLine(wb, { r1: r, r2: r, c1: b.c1, c2: b.c2 }, false) || filled;
    }
  }
  for (let c = b.c1; c <= b.c2; c++) {
    filled = fillLine(wb, { r1: b.r1, r2: b.r2, c1: c, c2: c }, true) || filled;
  }
  return filled;
}

/** Ctrl+D / Ctrl+R: copies the first row down (or first column right) over the rest of the block, as Sheets does.
 *  With only one row (or column) selected, copies from the one just before it. */
export function fillFromFirst(wb: Workbook, range: string, direction: "down" | "right"): void {
  const b = parseBlock(range);
  const down = direction === "down";
  const single = down ? b.r1 === b.r2 : b.c1 === b.c2;
  if (single && (down ? b.r1 : b.c1) === 0) throw new Error(down ? "There's no row above to fill from" : "There's no column to the left to fill from");
  const at = (down ? b.r1 : b.c1) - (single ? 1 : 0);
  const source = down ? { ...b, r1: at, r2: at } : { ...b, c1: at, c2: at };
  const target = down ? { ...b, r1: at + 1 } : { ...b, c1: at + 1 };
  pasteCells(wb, copyCells(wb, blockToText(source)), blockToText(target));
}

/** Ctrl+Enter while typing: puts the same thing in every cell of the block, formulas shifted from `row`/`col`. */
export function fillWithText(wb: Workbook, range: string, text: string, row: number, col: number): void {
  const b = parseBlock(range);
  for (let r = b.r1; r <= b.r2; r++) for (let c = b.c1; c <= b.c2; c++) {
    wb.setCell(toA1(r, c), shiftFormula(text, r - row, c - col));
  }
}

/** Fills one row or column from its leading filled cells, if everything after them is empty. */
function fillLine(wb: Workbook, line: CellBlock, down: boolean): boolean {
  const size = down ? line.r2 - line.r1 + 1 : line.c2 - line.c1 + 1;
  const cell = (i: number): [number, number] => (down ? [line.r1 + i, line.c1] : [line.r1, line.c1 + i]);
  let n = 0;
  while (n < size && wb.hasContent(...cell(n))) n++;
  if (n === 0 || n === size) return false;
  for (let i = n; i < size; i++) if (!isEmpty(wb, ...cell(i))) return false;
  const [r2, c2] = cell(n - 1);
  autofill(wb, blockToText({ ...line, r2, c2 }), blockToText(line));
  return true;
}

/** How many columns there are up to the last one with anything in it. */
function filledColumns(wb: Workbook, b: CellBlock): number {
  for (let c = b.c2; c >= b.c1; c--) {
    for (let r = b.r1; r <= b.r2; r++) if (!isEmpty(wb, r, c)) return c - b.c1 + 1;
  }
  return 0;
}

const isEmpty = (wb: Workbook, r: number, c: number) => !wb.hasContent(r, c) && wb.valueAt(r, c) === null;
