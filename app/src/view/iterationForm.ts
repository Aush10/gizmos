// The "Iterative calculation" part of the grid-size panel: lets formulas loop back on themselves
// (e.g. A1 = A1+1) and sets how many times Gizmo recalculates them (1 to 5).

import type { AppState } from "../state/appState.ts";
import { MAX_ITERATIONS } from "../engine.ts";
import { el } from "./elements.ts";

export function buildIterationForm(state: AppState): HTMLElement {
  const box = el("div", "iteration-form");
  const toggle = el("input");
  toggle.type = "checkbox";
  toggle.checked = state.wb.iteration.enabled;
  toggle.setAttribute("aria-label", "Iterative calculation");
  const count = el("input");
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

  const row = el("label", "iteration-toggle");
  row.append(toggle, " Iterative calculation");
  box.append(row, el("label", "", "Max iterations"), count, error);
  return box;
}
