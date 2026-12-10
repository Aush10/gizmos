// The list that opens under a dropdown cell. Picking an item puts it in the cell.

import type { AppState } from "../state/appState.ts";
import type { GridDom } from "./buildGrid.ts";
import { el } from "./elements.ts";

export function openDropdown(menu: HTMLElement, dom: GridDom, state: AppState, row: number, col: number): void {
  const cell = state.grid[row][col];
  if (!cell.dropdown) return;
  const td = dom.cells[row][col];
  menu.replaceChildren(...cell.dropdown.map((choice) => {
    const item = el("div", "choice" + (choice.toLowerCase() === cell.input.toLowerCase() ? " current" : ""), choice);
    item.addEventListener("mousedown", (e) => {
      e.preventDefault();
      closeDropdown(menu);
      state.dispatch({ type: "pickChoice", value: choice });
    });
    return item;
  }));
  if (!cell.dropdown.length) menu.appendChild(el("div", "choice empty", "(no choices)"));
  menu.style.left = `${td.offsetLeft}px`;
  menu.style.top = `${td.offsetTop + td.offsetHeight}px`;
  menu.style.minWidth = `${td.offsetWidth}px`;
  menu.hidden = false;
}

export function closeDropdown(menu: HTMLElement): void {
  menu.hidden = true;
}
