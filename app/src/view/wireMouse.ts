// Mouse: click to select, shift-click or drag to select a block, double-click to edit,
// click a tick box to tick it, click the ▾ to open a dropdown, drag the fill handle to autofill.

import type { AppState } from "../state/appState.ts";
import type { GridDom } from "./buildGrid.ts";
import { openDropdown, closeDropdown } from "./dropdownMenu.ts";

export interface MouseHooks {
  /** Gets first look at a mousedown/drag on a cell while editing (inserting references). */
  refs?: { down(row: number, col: number): boolean; over(row: number, col: number): boolean; up(): void };
  /** Right-click on a cell. */
  contextMenu?: (row: number, col: number, x: number, y: number) => void;
}

function cellOf(target: EventTarget | null): { row: number; col: number } | null {
  const td = (target as HTMLElement | null)?.closest?.("td[data-row]") as HTMLElement | null;
  return td ? { row: Number(td.dataset.row), col: Number(td.dataset.col) } : null;
}

export function wireMouse(getDom: () => GridDom, wrap: HTMLElement, handle: HTMLElement, menu: HTMLElement, state: AppState, hooks: MouseHooks = {}): void {
  let dragging: "select" | "fill" | null = null;

  wrap.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    if (e.target === handle) { dragging = "fill"; e.preventDefault(); return; }
    const at = cellOf(e.target);
    if (!at) return;
    closeDropdown(menu);
    if (hooks.refs?.down(at.row, at.col)) { e.preventDefault(); return; }
    if (state.edit) state.dispatch({ type: "commitEdit", then: "stay" });
    if (state.edit) return; // the edit was refused (e.g. not allowed by a dropdown); stay on it
    state.dispatch({ type: "select", row: at.row, col: at.col, extend: e.shiftKey });
    const t = e.target as HTMLElement;
    if (t.classList.contains("dropdown-arrow")) openDropdown(menu, getDom(), state, at.row, at.col);
    else if (state.grid[at.row][at.col].checkbox && t.classList.contains("text")) state.dispatch({ type: "toggleCheckbox", row: at.row, col: at.col });
    else dragging = "select";
    e.preventDefault();
  });

  wrap.addEventListener("mouseover", (e) => {
    const at = cellOf(e.target);
    if (at && hooks.refs?.over(at.row, at.col)) return;
    if (dragging !== "select") return;
    if (at) state.dispatch({ type: "select", row: at.row, col: at.col, extend: true });
  });

  window.addEventListener("mouseup", (e) => {
    if (dragging === "fill") {
      const at = cellOf(document.elementFromPoint(e.clientX, e.clientY));
      if (at) state.dispatch({ type: "fill", toRow: at.row, toCol: at.col });
    }
    dragging = null;
    hooks.refs?.up();
  });

  wrap.addEventListener("contextmenu", (e) => {
    const at = cellOf(e.target);
    if (!at || !hooks.contextMenu) return;
    e.preventDefault();
    if (state.edit) state.dispatch({ type: "commitEdit", then: "stay" });
    // Keep a block selection if the right-click is inside it; otherwise select the clicked cell.
    const g = state.sel;
    const inside = at.row >= Math.min(g.active.row, g.end.row) && at.row <= Math.max(g.active.row, g.end.row)
      && at.col >= Math.min(g.active.col, g.end.col) && at.col <= Math.max(g.active.col, g.end.col);
    if (!inside) state.dispatch({ type: "select", row: at.row, col: at.col });
    hooks.contextMenu(at.row, at.col, e.clientX, e.clientY);
  });

  wrap.addEventListener("dblclick", (e) => {
    const at = cellOf(e.target);
    if (at && !state.grid[at.row][at.col].checkbox) state.dispatch({ type: "startEdit" });
  });
}
