// The line under the grid: the workspace name, or messages (errors in red), why the active cell shows an error, and selection totals.

import type { AppState } from "../state/appState.ts";
import { selectionStats } from "../state/selectionStats.ts";
import { selectedBlock } from "../state/selection.ts";

export interface StatusDom { message: HTMLElement; stats: HTMLElement }

export function paintStatus(dom: StatusDom, state: AppState): void {
  const cell = state.activeCell;
  const text = state.message?.text ?? cell.error ?? cell.warning ?? `${state.wb.name} · right-click for menus`;
  dom.message.textContent = text;
  dom.message.className = "message " + (state.message?.kind ?? (cell.error || cell.warning ? "error" : ""));
  dom.stats.textContent = selectionStats(state.grid, selectedBlock(state.sel));
}
