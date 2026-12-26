// Where a dragged block lands: it keeps its place under the mouse, and never goes past the top or left edge.

import type { Block, Pos } from "./selection.ts";

/** `grabbed` is the cell the drag started on, `over` the cell the mouse is on now. Returns the new top-left cell. */
export function moveTarget(from: Block, grabbed: Pos, over: Pos): Pos {
  return {
    row: Math.max(0, from.r1 + over.row - grabbed.row),
    col: Math.max(0, from.c1 + over.col - grabbed.col),
  };
}
