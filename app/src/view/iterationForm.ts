// The "Iterative calculation" row at the bottom of the grid-size panel: lets formulas loop back on
// themselves (e.g. A1 = A1+1) and sets how many times Gizmo recalculates them (1 to 5).
// Kept to one short row so it fits in the small desktop window.

import type { AppState } from "../state/appState.ts";
import { MAX_ITERATIONS } from "../engine.ts";
import { el } from "./elements.ts";

export function buildIterationForm(state: AppState): HTMLElement {
  const box = el("div", "iteration-form");
  const toggle = el("input");
  toggle.type = "checkbox";
  toggle.checked = state.wb.iteration.enabled;
  toggle.id = "iteration-toggle";
  toggle.setAttribute("aria-label", "Iterative calculation");
  const count = el("input", "iteration-count");
  count.type = "number";
  count.min = "1";
  count.max = String(MAX_ITERATIONS);
  count.value = String(state.wb.iteration.maxIterations);
  count.disabled = !toggle.checked;
  count.setAttribute("aria-label", "Max iterations");
  count.title = `How many times to recalculate loops (1 to ${MAX_ITERATIONS})`;
  const error = el("div", "form-error");

  const apply = () => {
    count.disabled = !toggle.checked;
    error.textContent = "";
    state.dispatch({ type: "setIteration", enabled: toggle.checked, maxIterations: Number(count.value) });
    if (state.message?.kind === "error") error.textContent = state.message.text;
  };
  toggle.addEventListener("change", apply);
  count.addEventListener("change", apply);

  const label = el("label", "iteration-label", "Iterative calc, up to");
  label.htmlFor = toggle.id;
  const row = el("div", "iteration-row");
  row.append(toggle, label, count, el("span", "iteration-label", "times"));
  box.append(row, error);
  return box;
}
