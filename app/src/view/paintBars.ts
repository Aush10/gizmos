// Draws the bars from ^^ bargrid as the cell's borders. A thick border always wins over the thin grid
// line it shares, so each bar is drawn once. The headers get the bars along the grid's top and left edges.

import type { Bar, CellBars, CellView } from "../engine.ts";
import type { GridDom } from "./buildGrid.ts";

const line = (bar?: Bar) => (bar ? `${bar.thickness}px solid ${bar.colour ?? "var(--fg)"}` : "");

export function paintBars(td: HTMLTableCellElement, bars: CellBars | null): void {
  td.style.borderTop = line(bars?.top);
  td.style.borderRight = line(bars?.right);
  td.style.borderBottom = line(bars?.bottom);
  td.style.borderLeft = line(bars?.left);
}

export function paintHeaderBars(dom: GridDom, grid: CellView[][]): void {
  dom.table.querySelectorAll<HTMLElement>("th.col-head").forEach((th, c) => (th.style.borderBottom = line(grid[0][c].bars?.top)));
  dom.table.querySelectorAll<HTMLElement>("th.row-head").forEach((th, r) => (th.style.borderRight = line(grid[r][0].bars?.left)));
}
