// Mouse: click to select, shift-click or drag to select a block, double-click to edit,
// click a tick box to tick it, click the ▾ to open a dropdown,
// drag the fill handle to autofill, drag the border of the selection to move cells (Ctrl to copy them).

import type { AppState } from "../state/appState.ts";
import type { GridDom } from "./buildGrid.ts";
import type { DragPreview } from "./dragPreview.ts";
import { onSelectionEdge } from "./selectionEdge.ts";
import { selectedBlock, type Block, type Pos } from "../state/selection.ts";
import { moveTarget } from "../state/moveTarget.ts";
import { fillTarget } from "../state/fillTarget.ts";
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

export function wireMouse(getDom: () => GridDom, wrap: HTMLElement, handle: HTMLElement, menu: HTMLElement, preview: DragPreview, state: AppState, hooks: MouseHooks = {}): void {
  let dragging: "select" | "fill" | "move" | null = null;
  let grabbed: Pos = { row: 0, col: 0 };

  const canGrab = (e: MouseEvent) => !state.edit && !e.shiftKey
    && !(e.target as HTMLElement).classList.contains("dropdown-arrow") && onSelectionEdge(getDom(), state.sel, e.clientX, e.clientY);
  const stop = () => {
    dragging = null;
    preview.hide();
    wrap.classList.remove("moving", "copying");
  };
  /** The block a move or fill would cover if the mouse were let go over `at`. */
  const landing = (at: Pos): Block | null => {
    const b = selectedBlock(state.sel);
    if (dragging === "fill") return fillTarget(b, at.row, at.col);
    const to = moveTarget(b, grabbed, at);
    return { r1: to.row, c1: to.col, r2: to.row + b.r2 - b.r1, c2: to.col + b.c2 - b.c1 };
  };

  wrap.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    if (e.target === handle) { dragging = "fill"; e.preventDefault(); return; }
    const at = cellOf(e.target);
    if (!at) return;
    closeDropdown(menu);
    if (hooks.refs?.down(at.row, at.col)) { e.preventDefault(); return; }
    if (canGrab(e)) {
      dragging = "move";
      // The border reaches a pixel or two into the cells next door; count that as the nearest selected cell.
      const b = selectedBlock(state.sel);
      grabbed = { row: Math.max(b.r1, Math.min(at.row, b.r2)), col: Math.max(b.c1, Math.min(at.col, b.c2)) };
      wrap.classList.add("moving");
      e.preventDefault();
      return;
    }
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
    if (at && (dragging === "move" || dragging === "fill")) {
      const block = landing(at);
      if (block) preview.show(getDom(), block);
      else preview.hide();
      return;
    }
    if (dragging !== "select") return;
    if (at) state.dispatch({ type: "select", row: at.row, col: at.col, extend: true });
  });

  wrap.addEventListener("mousemove", (e) => {
    if (!dragging) wrap.classList.toggle("can-move", canGrab(e));
    else if (dragging === "move") wrap.classList.toggle("copying", e.ctrlKey || e.metaKey);
  });

  // Escape while dragging changes nothing.
  window.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || (dragging !== "move" && dragging !== "fill")) return;
    stop();
    e.stopPropagation();
  }, true);

  window.addEventListener("mouseup", (e) => {
    if (dragging === "move") {
      const at = cellOf(document.elementFromPoint(e.clientX, e.clientY));
      const to = at && moveTarget(selectedBlock(state.sel), grabbed, at);
      const b = selectedBlock(state.sel);
      if (to && (to.row !== b.r1 || to.col !== b.c1)) state.dispatch({ type: "moveCells", toRow: to.row, toCol: to.col, copy: e.ctrlKey || e.metaKey });
      else if (at) state.dispatch({ type: "select", row: at.row, col: at.col }); // it was just a click on the edge
    }
    if (dragging === "fill") {
      const at = cellOf(document.elementFromPoint(e.clientX, e.clientY));
      if (at) state.dispatch({ type: "fill", toRow: at.row, toCol: at.col });
    }
    stop();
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
