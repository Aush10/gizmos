// Tick boxes: a checkbox cell holds TRUE or FALSE and the UI draws it as a box.

import type { Workbook } from "../workbook/workbook.ts";
import { parseBlock } from "../edits/cellBlock.ts";
import { toA1 } from "../parser/cellAddress.ts";

/** Turns cells into tick boxes (empty ones start unticked), or back into normal cells. */
export function setCheckbox(wb: Workbook, range: string, on = true): void {
  wb.extras.apply(range, { checkbox: on || undefined });
  if (!on) return;
  const b = parseBlock(range);
  for (let r = b.r1; r <= b.r2; r++) for (let c = b.c1; c <= b.c2; c++) {
    if (!wb.hasContent(r, c)) wb.setCell(toA1(r, c), "FALSE");
  }
}

/** Ticks or unticks a checkbox cell. */
export function toggleCheckbox(wb: Workbook, address: string): void {
  wb.setCell(address, wb.getValue(address) === true ? "FALSE" : "TRUE");
}
