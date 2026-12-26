// Is the mouse on the border of the selected block? That border is what you grab to move the cells.

import type { GridDom } from "./buildGrid.ts";
import { selectedBlock, type Selection } from "../state/selection.ts";

const INSIDE = 4, OUTSIDE = 2; // px either side of the line

export function onSelectionEdge(dom: GridDom, sel: Selection, x: number, y: number): boolean {
  const b = selectedBlock(sel);
  const a = dom.cells[b.r1]?.[b.c1]?.getBoundingClientRect(), z = dom.cells[b.r2]?.[b.c2]?.getBoundingClientRect();
  if (!a || !z) return false;
  const near = (grow: number) => x >= a.left - grow && x <= z.right + grow && y >= a.top - grow && y <= z.bottom + grow;
  return near(OUTSIDE) && !near(-INSIDE);
}
