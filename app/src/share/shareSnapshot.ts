// The cells Gizmo shares with Thingamajig: what each cell shows, in every workspace.
// Thingamajig reads this shape in thingamajig/src/gizmo/cellsTypes.ts; keep the two in step.

import type { CellView, Workbook } from "../engine.ts";

/** What the cell shows, plus the number or TRUE/FALSE behind it (so $1,200.50 can still be used in maths). */
export interface SharedCell { text: string; value?: number | boolean; error?: boolean }

export interface SharedCells {
  app: "gizmo";
  active: string;
  workspaces: { name: string; cells: Record<string, SharedCell> }[];
}

export function shareSnapshot(active: Workbook, activeGrid: CellView[][], all: Workbook[]): SharedCells {
  return {
    app: "gizmo",
    active: active.name,
    workspaces: all.map((wb) => ({ name: wb.name, cells: shownCells(wb === active ? activeGrid : wb.grid()) })),
  };
}

function shownCells(grid: CellView[][]): Record<string, SharedCell> {
  const cells: Record<string, SharedCell> = {};
  for (const c of grid.flat()) {
    // A tick box is drawn, not written, so share the TRUE or FALSE behind it.
    const text = c.checkbox ? (c.value === true ? "TRUE" : "FALSE") : c.display;
    if (text === "") continue;
    const value = c.checkbox ? c.value === true : c.value;
    cells[c.address] = { text };
    if (c.error) cells[c.address].error = true;
    else if (typeof value === "number" || typeof value === "boolean") cells[c.address].value = value;
  }
  return cells;
}
