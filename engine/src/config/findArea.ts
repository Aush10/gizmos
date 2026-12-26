// Turns "A1:B3", a named range or under() into an actual block of cells. Null if there's nothing there.

import type { Workbook } from "../workbook/workbook.ts";
import type { ConfigArea } from "./configTypes.ts";
import { parseBlock, type CellBlock } from "../edits/cellBlock.ts";
import { isA1 } from "../parser/cellAddress.ts";

/** row/col: where the configuration cell is (under() starts from there). Throws on an unknown name. */
export function findArea(area: ConfigArea, wb: Workbook, row: number, col: number): CellBlock | null {
  if (area.kind === "range") return clip(parseBlock(rangeText(area.text, wb)), wb);

  // Configuration cells stacked together all look past each other to the same cells below.
  const isConfig = (r: number) => wb.entryAt(r, col)?.kind === "config";
  let r1 = row + 1;
  while (r1 < wb.rows && isConfig(r1)) r1++;
  let r2 = area.rows === null ? r1 : r1 + area.rows - 1;
  if (area.rows === null) while (r2 + 1 < wb.rows && !isConfig(r2 + 1)) r2++;
  return clip({ r1, c1: col, r2, c2: col + area.cols - 1 }, wb);
}

function rangeText(text: string, wb: Workbook): string {
  if (text.split(":").every((part) => isA1(part))) return text;
  const named = wb.namedRanges.get(text)?.refersTo.trim();
  if (named && named.split(":").every((part) => isA1(part))) return named;
  throw new Error(`"${text}" isn't a range Gizmo knows. Use BG, a range like A1:B3, a named range, or under()`);
}

function clip(b: CellBlock, wb: Workbook): CellBlock | null {
  if (b.r1 >= wb.rows || b.c1 >= wb.cols) return null;
  return { ...b, r2: Math.min(b.r2, wb.rows - 1), c2: Math.min(b.c2, wb.cols - 1) };
}
