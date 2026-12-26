// Draws one cell from its CellView: text, alignment, checkbox, dropdown arrow, colours, data bars, error marks.

import type { CellView } from "../engine.ts";
import { barBackground } from "./barBackground.ts";
import { paintBars } from "./paintBars.ts";

export function paintCell(td: HTMLTableCellElement, cell: CellView, selected: boolean, active: boolean): void {
  const text = td.firstChild as HTMLSpanElement;
  const label = cell.checkbox ? (cell.value === true ? "☑" : "☐") : cell.display;
  if (text.textContent !== label) text.textContent = label;
  td.className = [
    selected && "selected", active && "active", cell.error && "error", cell.spilled && "spilled",
    typeof cell.value === "number" && !cell.checkbox && "number", typeof cell.value === "boolean" && !cell.checkbox && "bool",
    cell.checkbox && "checkbox", cell.dropdown && "has-dropdown", cell.warning && "warning", cell.config && "config",
  ].filter(Boolean).join(" ");
  td.title = cell.error ?? cell.warning ?? "";
  const s = cell.style;
  td.style.background = barBackground(cell) ?? s?.fill ?? "";
  td.style.color = s?.text ?? "";
  td.style.fontWeight = s?.bold ? "bold" : "";
  td.style.fontStyle = s?.italic ? "italic" : "";
  td.style.textDecoration = s?.strike ? "line-through" : "";
  paintBars(td, cell.bars);
  let arrow = td.querySelector<HTMLElement>(".dropdown-arrow");
  if (cell.dropdown && !arrow) {
    arrow = document.createElement("span");
    arrow.className = "dropdown-arrow";
    arrow.textContent = "▾";
    td.appendChild(arrow);
  } else if (!cell.dropdown && arrow) arrow.remove();
}
