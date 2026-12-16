// Autofill: drag from a block of cells to extend it down, up, right or left.
// Each row (or column) of the source is extended on its own, using fillSeries.

import type { Workbook } from "../workbook/workbook.ts";
import { toA1 } from "../parser/cellAddress.ts";
import { fillSeries } from "./fillSeries.ts";
import { parseBlock, type CellBlock } from "./cellBlock.ts";

/** Fills `target` (which must share an edge with and extend `source`). */
export function autofill(wb: Workbook, source: string, target: string): void {
  const s = parseBlock(source), t = parseBlock(target);
  const dir = directionOf(s, t);
  const vertical = dir.dRows !== 0;
  const lines = vertical ? range(s.c1, s.c2) : range(s.r1, s.r2);
  for (const line of lines) {
    const src = (vertical ? range(s.r1, s.r2) : range(s.c1, s.c2)).map((k) =>
      vertical ? raw(wb, k, line) : raw(wb, line, k));
    const forward = dir.dRows + dir.dCols > 0;
    const count = vertical ? (forward ? t.r2 - s.r2 : s.r1 - t.r1) : (forward ? t.c2 - s.c2 : s.c1 - t.c1);
    const values = fillSeries(forward ? src : src.slice().reverse(), count, dir);
    const srcExtras = (vertical ? range(s.r1, s.r2) : range(s.c1, s.c2)).map((k) =>
      vertical ? wb.extras.get(k, line) : wb.extras.get(line, k));
    if (!forward) srcExtras.reverse();
    values.forEach((v, i) => {
      const k = forward ? (vertical ? s.r2 : s.c2) + i + 1 : (vertical ? s.r1 : s.c1) - i - 1;
      const [row, col] = vertical ? [k, line] : [line, k];
      const ex = srcExtras[i % srcExtras.length];
      wb.extras.set(row, col, ex && structuredClone(ex));
      wb.setCell(toA1(row, col), v, { skipValidation: true });
    });
  }
}

function directionOf(s: CellBlock, t: CellBlock) {
  if (t.c1 === s.c1 && t.c2 === s.c2 && t.r1 === s.r1 && t.r2 > s.r2) return { dRows: 1, dCols: 0 };
  if (t.c1 === s.c1 && t.c2 === s.c2 && t.r2 === s.r2 && t.r1 < s.r1) return { dRows: -1, dCols: 0 };
  if (t.r1 === s.r1 && t.r2 === s.r2 && t.c1 === s.c1 && t.c2 > s.c2) return { dRows: 0, dCols: 1 };
  if (t.r1 === s.r1 && t.r2 === s.r2 && t.c2 === s.c2 && t.c1 < s.c1) return { dRows: 0, dCols: -1 };
  throw new Error("Autofill target must extend the source block down, up, right or left");
}

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const raw = (wb: Workbook, r: number, c: number) => wb.entryAt(r, c)?.raw ?? "";
