// Test helper: evaluate a formula in a fresh workbook with some cells filled in.

import { Workbook } from "../../src/index.ts";
import { displayValue } from "../../src/format/displayValue.ts";

export function makeBook(cells: Record<string, string> = {}, rows = 10, cols = 10): Workbook {
  const wb = new Workbook("test", rows, cols);
  let seed = 1;
  wb.random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; // repeatable
  for (const [k, v] of Object.entries(cells)) wb.setCell(k, v);
  return wb;
}

/** Display text of a formula's result (top-left if it's an array). */
export function calc(formula: string, cells: Record<string, string> = {}): string {
  return displayValue(makeBook(cells).evaluateFormula(formula));
}

/** Full result as nested arrays of display strings. */
export function calcGrid(formula: string, cells: Record<string, string> = {}): string[][] {
  const v = makeBook(cells).evaluateFormula(formula);
  const rows = v && typeof v === "object" && "rows" in v ? v.rows : [[v]];
  return rows.map((r: unknown[]) => r.map((x) => displayValue(x as never)));
}
