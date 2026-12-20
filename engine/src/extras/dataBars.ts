// Data bars: a bar behind each number in a range, as long as the number is big (Sheets' SPARKLINE
// bar / Excel's data bars, kept simple). Stored as a conditional rule of type "dataBar";
// the bar's colour is the rule's fill. The longest bar is the biggest value in the range.

import type { ConditionalRule } from "./conditionalFormats.ts";
import type { Scalar } from "../values/valueTypes.ts";
import { parseBlock, type CellBlock } from "../edits/cellBlock.ts";

export const DATA_BAR_COLOURS = ["#6fa8dc", "#93c47d", "#f6b26b", "#e06666", "#8e7cc3", "#76a5af"];

export interface DataBar {
  /** How much of the cell's width the bar fills, 0 to 1. */
  fraction: number;
  colour: string;
}

export interface DataBarScale { block: CellBlock; low: number; high: number; colour: string }

interface CellValues { rows: number; cols: number; valueAt(row: number, col: number): Scalar }

/** Works out each data bar rule's range of values once per redraw. */
export function dataBarScales(rules: ConditionalRule[], wb: CellValues): DataBarScale[] {
  const out: DataBarScale[] = [];
  for (const rule of rules) {
    if (rule.type !== "dataBar") continue;
    let block: CellBlock;
    try {
      block = parseBlock(rule.range);
    } catch {
      continue;
    }
    // Bars start from zero, so 5 and 10 look half and full, not empty and full.
    let low = 0, high = 0;
    for (let r = block.r1; r <= Math.min(block.r2, wb.rows - 1); r++) {
      for (let c = block.c1; c <= Math.min(block.c2, wb.cols - 1); c++) {
        const v = wb.valueAt(r, c);
        if (typeof v === "number") { low = Math.min(low, v); high = Math.max(high, v); }
      }
    }
    out.push({ block, low, high, colour: rule.style.fill ?? DATA_BAR_COLOURS[0] });
  }
  return out;
}

/** The bar for one cell (first data bar rule covering it wins), or null for blanks, text and zero-width ranges. */
export function dataBarAt(scales: DataBarScale[], row: number, col: number, value: Scalar): DataBar | null {
  if (typeof value !== "number") return null;
  for (const s of scales) {
    const b = s.block;
    if (row < b.r1 || row > b.r2 || col < b.c1 || col > b.c2) continue;
    if (s.high === s.low) return null;
    return { fraction: (value - s.low) / (s.high - s.low), colour: s.colour };
  }
  return null;
}
