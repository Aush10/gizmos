// ^^ size(rows, cols): resizes the grid when the configuration cell is put in or changed.
// After that you can still resize by hand, and spills can still grow the grid.

import type { Workbook } from "../workbook/workbook.ts";
import type { GridSize } from "../workbook/spillSize.ts";

/** The size the configuration cells ask for (the last one wins), or null. */
function wantedSize(wb: Workbook): GridSize | null {
  const sizes = wb.configCells().flatMap(({ entry }) => entry.commands).filter((c) => c.name === "size");
  const last = sizes.at(-1);
  return last ? { rows: last.rows, cols: last.cols } : null;
}

/** Runs an edit, then applies the size if the edit changed it. Throws if that would cut off filled cells. */
export function applyingConfigSize<T>(wb: Workbook, edit: () => T): T {
  const before = wantedSize(wb);
  const result = edit();
  const after = wantedSize(wb);
  if (after && (after.rows !== before?.rows || after.cols !== before?.cols)) wb.resize(after.rows, after.cols);
  return result;
}
