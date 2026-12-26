// Keeps a fresh copy of Gizmo's cells while the window is showing. Gizmo is optional, so this looks for it quietly.

import type { SharedCells } from "../gizmo/cellsTypes.ts";
import { fetchCells } from "../gizmo/fetchCells.ts";

const LINKED_MS = 1000;
const LOOKING_MS = 5000;

export class GizmoLink {
  cells: SharedCells | null = null;
  private onChange: () => void;

  constructor(onChange: () => void) {
    this.onChange = onChange;
    const loop = async () => {
      if (!document.hidden) await this.refresh();
      setTimeout(loop, this.cells ? LINKED_MS : LOOKING_MS);
    };
    void loop();
    window.addEventListener("focus", () => void this.refresh());
  }

  async refresh(): Promise<void> {
    const latest = await fetchCells();
    // Only pass on real changes, so RAND and NOW don't jump about while you look at them.
    if (JSON.stringify(latest) === JSON.stringify(this.cells)) return;
    this.cells = latest;
    this.onChange();
  }
}
