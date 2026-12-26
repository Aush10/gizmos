// The thin row under the formula: one tag for each cell or range the formula uses, with its value.
// Errors are red. Click a tag to jump to those cells.

import type { AppState } from "../state/appState.ts";
import type { TrackedCells } from "../state/cellTracker.ts";
import { el } from "./elements.ts";

export function buildTrackerRow(): HTMLElement {
  const row = el("div", "tracker");
  row.setAttribute("aria-label", "Cells this formula uses");
  row.addEventListener("mousedown", (e) => e.preventDefault()); // keep typing in the formula while pointing here
  return row;
}

export function paintTrackerRow(row: HTMLElement, tracked: TrackedCells[], state: AppState): void {
  const signature = JSON.stringify(tracked);
  if (row.dataset.signature === signature) return;
  row.dataset.signature = signature;
  if (!tracked.length) return row.replaceChildren(el("span", "tracker-empty", "No cells used"));
  row.replaceChildren(...tracked.map((t) => tag(t, state)));
}

function tag(t: TrackedCells, state: AppState): HTMLElement {
  const b = el("button", "tracker-tag" + (t.error ? " error" : ""));
  b.tabIndex = -1;
  b.append(el("strong", "", t.label), " " + t.shows);
  b.title = [t.via && `From the name ${t.via}`, t.error].filter(Boolean).join("\n");
  b.addEventListener("click", () => {
    if (!t.here || state.edit) return;
    const last = { row: Math.min(t.block.r2, state.wb.rows - 1), col: Math.min(t.block.c2, state.wb.cols - 1) };
    if (t.block.r1 > last.row || t.block.c1 > last.col) return; // outside the grid
    state.dispatch({ type: "select", row: t.block.r1, col: t.block.c1 });
    state.dispatch({ type: "select", ...last, extend: true });
  });
  return b;
}
