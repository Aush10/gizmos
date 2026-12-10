// Typing in the formula bar edits the active cell; Enter saves, Escape cancels.

import type { AppState } from "../state/appState.ts";

export function wireFormulaBar(input: HTMLInputElement, cellEditor: HTMLInputElement, state: AppState): void {
  input.addEventListener("focus", () => {
    if (!state.edit) state.dispatch({ type: "startEdit", where: "bar" });
  });
  input.addEventListener("input", () => {
    if (!state.edit) state.dispatch({ type: "startEdit", where: "bar" });
    state.dispatch({ type: "editText", text: input.value });
  });
  cellEditor.addEventListener("input", () => state.dispatch({ type: "editText", text: cellEditor.value }));
  input.addEventListener("blur", () => {
    if (state.edit?.where === "bar") state.dispatch({ type: "commitEdit", then: "stay" });
  });
}
