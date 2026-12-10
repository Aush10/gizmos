// The dashed border around cells you've copied or cut, until you paste a cut, type, or press Escape.

import type { GridDom } from "./buildGrid.ts";
import type { AppState } from "../state/appState.ts";

export function placeCopyMarker(marker: HTMLElement, dom: GridDom, state: AppState): void {
  const b = state.copiedBlock;
  const a = b && dom.cells[b.r1]?.[b.c1], z = b && dom.cells[b.r2]?.[b.c2];
  if (!a || !z) { marker.hidden = true; return; }
  marker.hidden = false;
  marker.style.left = `${a.offsetLeft}px`;
  marker.style.top = `${a.offsetTop}px`;
  marker.style.width = `${z.offsetLeft + z.offsetWidth - a.offsetLeft}px`;
  marker.style.height = `${z.offsetTop + z.offsetHeight - a.offsetTop}px`;
}
