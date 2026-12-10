// The little "Sum · Average · Count" summary of the selected cells, like Sheets' bottom-right corner.

import type { CellView } from "../engine.ts";
import type { Block } from "./selection.ts";

export function selectionStats(grid: CellView[][], b: Block): string {
  if (b.r1 === b.r2 && b.c1 === b.c2) return "";
  let sum = 0, numbers = 0, filled = 0;
  for (let r = b.r1; r <= b.r2; r++) for (let c = b.c1; c <= b.c2; c++) {
    const v = grid[r]?.[c]?.value;
    if (v === null || v === undefined || v === "") continue;
    filled++;
    if (typeof v === "number") { sum += v; numbers++; }
  }
  if (numbers === 0) return filled ? `Count: ${filled}` : "";
  const fmt = (x: number) => String(parseFloat(x.toPrecision(12)));
  return `Sum: ${fmt(sum)} · Avg: ${fmt(sum / numbers)} · Count: ${filled}`;
}
