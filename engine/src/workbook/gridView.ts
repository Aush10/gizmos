// A snapshot of everything a UI needs to draw the grid.

import type { Scalar } from "../values/valueTypes.ts";
import type { Workbook } from "./workbook.ts";
import { ErrorValue } from "../values/errorValue.ts";
import { toA1 } from "../parser/cellAddress.ts";
import { displayValue } from "../format/displayValue.ts";

export interface CellView {
  address: string;
  /** What the user typed (empty for spilled cells). */
  input: string;
  value: Scalar;
  display: string;
  /** True when the value came from a formula's spill, not this cell. */
  spilled: boolean;
  /** Explanation when the value is an error. */
  error: string | null;
}

export function buildGridView(wb: Workbook): CellView[][] {
  const out: CellView[][] = [];
  for (let r = 0; r < wb.rows; r++) {
    const row: CellView[] = [];
    for (let c = 0; c < wb.cols; c++) {
      const address = toA1(r, c);
      const entry = wb.entryAt(r, c);
      const value = wb.valueAt(r, c);
      row.push({
        address,
        input: entry?.raw ?? "",
        value,
        display: displayValue(value, entry?.format ?? null),
        spilled: !entry && value !== null,
        error: value instanceof ErrorValue ? value.message || value.code : null,
      });
    }
    out.push(row);
  }
  return out;
}
