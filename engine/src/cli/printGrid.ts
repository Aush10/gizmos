// Draws the grid as a text table for the terminal.

import type { Workbook } from "../workbook/workbook.ts";
import { colToLetters } from "../parser/cellAddress.ts";

const WIDTH = 10;

const fit = (s: string) => (s.length > WIDTH ? s.slice(0, WIDTH - 1) + "…" : s.padEnd(WIDTH));

export function printGrid(wb: Workbook): string {
  const grid = wb.grid();
  const header = "    " + Array.from({ length: wb.cols }, (_, c) => fit(colToLetters(c))).join("│");
  const lines = grid.map((row, r) => String(r + 1).padStart(3) + " " + row.map((cell) => fit(cell.display)).join("│"));
  return [`${wb.name} (${wb.rows}x${wb.cols})`, header, ...lines].join("\n");
}
