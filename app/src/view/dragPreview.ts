// The outline that shows where cells will land while you drag to move, or how far an autofill will reach.

import type { GridDom } from "./buildGrid.ts";
import type { Block } from "../state/selection.ts";
import { el } from "./elements.ts";

export class DragPreview {
  readonly box = el("div", "drag-preview");

  constructor() {
    this.box.hidden = true;
  }

  hide(): void {
    this.box.hidden = true;
  }

  /** Outlines a block. It may hang over the edge (the grid grows when you let go), so missing cells are guessed from the last one. */
  show(dom: GridDom, b: Block): void {
    const top = dom.cells[b.r1]?.[b.c1];
    if (!top) return this.hide();
    const last = dom.cells[Math.min(b.r2, dom.rows - 1)][Math.min(b.c2, dom.cols - 1)];
    const extraRows = Math.max(0, b.r2 - dom.rows + 1), extraCols = Math.max(0, b.c2 - dom.cols + 1);
    this.box.hidden = false;
    this.box.style.left = `${top.offsetLeft}px`;
    this.box.style.top = `${top.offsetTop}px`;
    this.box.style.width = `${last.offsetLeft + last.offsetWidth * (1 + extraCols) - top.offsetLeft}px`;
    this.box.style.height = `${last.offsetTop + last.offsetHeight * (1 + extraRows) - top.offsetTop}px`;
  }
}
