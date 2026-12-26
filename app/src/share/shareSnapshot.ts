// The cells Gizmo shares with Thingamajig: what each cell shows, in every workspace.
// Thingamajig reads this shape in thingamajig/src/gizmo/cellsTypes.ts; keep the two in step.

import type { CellView, Workbook } from "../engine.ts";

export interface SharedCell { text: string; error?: boolean }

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
    if (c.config) continue; // set-up lines like ^^ size(5, 5) aren't values
    // A tick box is drawn, not written, so share the TRUE or FALSE behind it.
    const text = c.checkbox ? (c.value === true ? "TRUE" : "FALSE") : c.display;
    if (text !== "") cells[c.address] = c.error ? { text, error: true } : { text };
  }
  return cells;
}
