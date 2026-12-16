// A rectangle of cells, like A1:C4, used by copy/paste and autofill.

import { parseA1, toA1 } from "../parser/cellAddress.ts";

export interface CellBlock { r1: number; c1: number; r2: number; c2: number }

/** "B2:C4" or "B2" -> a block (corners put in order). Throws on bad input. */
export function parseBlock(text: string): CellBlock {
  const [a, b = a] = text.trim().split(":");
  const p = parseA1(a.replace(/\$/g, "")), q = parseA1(b.replace(/\$/g, ""));
  if (!p || !q) throw new Error(`"${text}" is not a cell or range`);
  return { r1: Math.min(p.row, q.row), c1: Math.min(p.col, q.col), r2: Math.max(p.row, q.row), c2: Math.max(p.col, q.col) };
}

export function blockToText(b: CellBlock): string {
  const a = toA1(b.r1, b.c1), z = toA1(b.r2, b.c2);
  return a === z ? a : `${a}:${z}`;
}

export const blockHeight = (b: CellBlock) => b.r2 - b.r1 + 1;
export const blockWidth = (b: CellBlock) => b.c2 - b.c1 + 1;
