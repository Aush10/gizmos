// The text box that appears over a cell while you type in it.

import type { GridDom } from "./buildGrid.ts";
import type { AppState } from "../state/appState.ts";

export function placeCellEditor(input: HTMLInputElement, dom: GridDom, state: AppState): void {
  const editing = state.edit?.where === "cell";
  if (!editing) {
    if (!input.hidden) input.hidden = true;
    return;
  }
  const td = dom.cells[state.sel.active.row][state.sel.active.col];
  const wasHidden = input.hidden;
  input.hidden = false;
  input.style.left = `${td.offsetLeft}px`;
  input.style.top = `${td.offsetTop}px`;
  input.style.minWidth = `${td.offsetWidth}px`;
  input.style.height = `${td.offsetHeight}px`;
  if (input.value !== state.edit!.text) input.value = state.edit!.text;
  if (wasHidden) {
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  }
}
