// The bar above the grid: the active cell's address and what's typed in it (editable).

import type { AppState } from "../state/appState.ts";

export interface FormulaBarDom { address: HTMLElement; input: HTMLInputElement }

export function paintFormulaBar(bar: FormulaBarDom, state: AppState): void {
  bar.address.textContent = state.selectionText;
  const text = state.edit ? state.edit.text : state.activeCell.input;
  if (bar.input.value !== text && document.activeElement !== bar.input) bar.input.value = text;
  if (state.edit?.where === "cell" && bar.input.value !== text) bar.input.value = text;
}
