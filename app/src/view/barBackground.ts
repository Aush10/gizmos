// The CSS background for a cell's data bar: a coloured strip from the left, as wide as the value.
// Sits on top of any colour-rule fill, so both show.

import type { CellView } from "../engine.ts";

export function barBackground(cell: CellView): string | null {
  if (!cell.bar) return null;
  const pct = Math.round(Math.max(0, Math.min(1, cell.bar.fraction)) * 100);
  const under = cell.style?.fill ?? "transparent";
  // Softened so the number on top stays easy to read.
  const colour = `color-mix(in srgb, ${cell.bar.colour} 55%, transparent)`;
  const bar = `linear-gradient(to right, ${colour} ${pct}%, transparent ${pct}%)`;
  // Inset top and bottom a little so it reads as a bar, not a filled cell.
  return `${bar} left center / 100% 70% no-repeat, ${under}`;
}
