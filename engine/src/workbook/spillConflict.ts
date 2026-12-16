// When two formulas' spill areas overlap, the one later in reading order shows #REF!
// (Sheets does the same: one result has to give way).

import type { Value } from "../values/valueTypes.ts";
import { ArrayValue } from "../values/arrayValue.ts";
import { err } from "../values/errorValue.ts";
import { toA1 } from "../parser/cellAddress.ts";

export interface SpillSource {
  formulaCells(): { row: number; col: number }[];
  /** A formula's result before overlap checks. */
  rawResult(row: number, col: number): Value;
}

interface Area { r1: number; c1: number; r2: number; c2: number }

const areaOf = (v: Value, row: number, col: number): Area | null =>
  v instanceof ArrayValue && (v.height > 1 || v.width > 1)
    ? { r1: row, c1: col, r2: row + v.height - 1, c2: col + v.width - 1 }
    : null;

const overlaps = (a: Area, b: Area) => a.r1 <= b.r2 && b.r1 <= a.r2 && a.c1 <= b.c2 && b.c1 <= a.c2;

/** The result unchanged, or a #REF! error if an earlier formula already spills into this area. */
export function resolveSpillConflict(result: Value, row: number, col: number, src: SpillSource): Value {
  const mine = areaOf(result, row, col);
  if (!mine) return result;
  for (const f of src.formulaCells()) {
    if (f.row > row || (f.row === row && f.col >= col)) break;
    const theirs = areaOf(src.rawResult(f.row, f.col), f.row, f.col);
    if (theirs && overlaps(mine, theirs)) {
      return err("#REF!", `Array result was not expanded because it would overlap the result of ${toA1(f.row, f.col)}`);
    }
  }
  return result;
}
