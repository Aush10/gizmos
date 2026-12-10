// Builds the grid table: column letters across the top, row numbers down the side, and the cells.
// Each cell <td> carries data-row / data-col so mouse events know where they landed.

import { el } from "./elements.ts";

export interface GridDom {
  table: HTMLTableElement;
  cells: HTMLTableCellElement[][];
  rows: number;
  cols: number;
}

const letters = (c: number) => {
  let s = "";
  for (let n = c + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
};

export function buildGrid(rows: number, cols: number): GridDom {
  const table = el("table", "grid");
  const head = table.createTHead().insertRow();
  head.appendChild(el("th", "corner"));
  for (let c = 0; c < cols; c++) head.appendChild(el("th", "col-head", letters(c)));
  const body = table.createTBody();
  const cells: HTMLTableCellElement[][] = [];
  for (let r = 0; r < rows; r++) {
    const tr = body.insertRow();
    tr.appendChild(el("th", "row-head", String(r + 1)));
    const line: HTMLTableCellElement[] = [];
    for (let c = 0; c < cols; c++) {
      const td = tr.insertCell();
      td.dataset.row = String(r);
      td.dataset.col = String(c);
      td.appendChild(el("span", "text"));
      line.push(td);
    }
    cells.push(line);
  }
  return { table, cells, rows, cols };
}
