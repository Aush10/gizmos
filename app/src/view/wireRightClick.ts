// Right-click anywhere that isn't a cell or a text box opens the Gizmo menu.
// (Cells have their own menu, see wireMouse.ts; text boxes keep the usual copy/paste menu.)

import type { AppState } from "../state/appState.ts";

export function wireRightClick(root: HTMLElement, state: AppState, open: (x: number, y: number) => void): void {
  root.addEventListener("contextmenu", (e) => {
    if (e.defaultPrevented || e.target instanceof HTMLInputElement) return;
    e.preventDefault();
    if (state.edit) state.dispatch({ type: "commitEdit", then: "stay" });
    if (state.edit) return; // the edit was refused; stay on it
    open(e.clientX, e.clientY);
  });
}
