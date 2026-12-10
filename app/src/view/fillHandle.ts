// The little square at the bottom-right of the selection; drag it to autofill.

import type { GridDom } from "./buildGrid.ts";
import type { AppState } from "../state/appState.ts";
import { selectedBlock } from "../state/selection.ts";

export function placeFillHandle(handle: HTMLElement, dom: GridDom, state: AppState): void {
  const b = selectedBlock(state.sel);
  const td = dom.cells[b.r2]?.[b.c2];
  if (!td || state.edit) { handle.hidden = true; return; }
  handle.hidden = false;
  handle.style.left = `${td.offsetLeft + td.offsetWidth - 4}px`;
  handle.style.top = `${td.offsetTop + td.offsetHeight - 4}px`;
}
