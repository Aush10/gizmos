// Keeps a fresh copy of Gizmo's cells while the window is showing.

import type { SharedCells } from "../gizmo/cellsTypes.ts";
import { fetchCells } from "../gizmo/fetchCells.ts";

const EVERY_MS = 1000;

export class GizmoLink {
  cells: SharedCells | null = null;
  private onChange: () => void;

  constructor(onChange: () => void) {
    this.onChange = onChange;
    const loop = async () => {
      if (!document.hidden) await this.refresh();
      setTimeout(loop, EVERY_MS);
    };
    void loop();
    window.addEventListener("focus", () => void this.refresh());
  }

  async refresh(): Promise<void> {
    this.cells = await fetchCells();
    this.onChange();
  }
}
