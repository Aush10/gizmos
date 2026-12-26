// Puts a saved state back into an existing Workbook object (used by undo/redo),
// so anything holding the workbook keeps working with the same object.

import type { Workbook } from "../workbook/workbook.ts";
import { loadExtras, type WorkspaceFile } from "./workspaceFormat.ts";

export function restoreWorkbook(wb: Workbook, f: WorkspaceFile): void {
  for (const addr of Object.keys(wb.inputs())) wb.setCell(addr, "");
  for (const r of wb.namedRanges.list()) wb.removeNamedRange(r.name);
  for (const fn of wb.namedFunctions.list()) wb.removeNamedFunction(fn.name);
  wb.extras.clearAll();
  if (wb.name !== f.name) wb.rename(f.name);
  wb.resize(f.rows, f.cols);
  for (const fn of f.namedFunctions) wb.defineNamedFunction(fn.name, fn.params, fn.body, fn.description ?? "");
  for (const r of f.namedRanges) wb.defineNamedRange(r.name, r.refersTo, r.description ?? "");
  loadExtras(wb, f);
  for (const [addr, raw] of Object.entries(f.cells)) wb.setCell(addr, raw, { skipValidation: true });
  wb.loopMemory.load(f.loopValues);
}
