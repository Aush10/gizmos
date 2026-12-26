// Redraws every cell from the current state (at most 50x26 cells, so a full repaint is cheap).

import type { AppState } from "../state/appState.ts";
import type { GridDom } from "./buildGrid.ts";
import { selectedBlock, inBlock } from "../state/selection.ts";
import { isTracked, type TrackedCells } from "../state/cellTracker.ts";
import { paintCell } from "./paintCell.ts";

export function paintGrid(dom: GridDom, state: AppState, tracked: TrackedCells[]): void {
  const grid = state.grid;
  const b = selectedBlock(state.sel);
  const { row: ar, col: ac } = state.sel.active;
  for (let r = 0; r < dom.rows; r++) {
    for (let c = 0; c < dom.cols; c++) {
      paintCell(dom.cells[r][c], grid[r][c], inBlock(b, r, c), r === ar && c === ac);
      dom.cells[r][c].classList.toggle("tracked", isTracked(tracked, r, c));
    }
  }
  dom.table.querySelectorAll("th.col-head").forEach((th, c) => th.classList.toggle("in-selection", c >= b.c1 && c <= b.c2));
  dom.table.querySelectorAll("th.row-head").forEach((th, r) => th.classList.toggle("in-selection", r >= b.r1 && r <= b.r2));
}
