// The grid-size button ("5×5"). Its panel sets rows and columns, and iterative calculation.

import type { AppState } from "../state/appState.ts";
import { MAX_ROWS, MAX_COLS } from "../engine.ts";
import { el } from "./elements.ts";
import { openPopover } from "./popover.ts";
import { buildIterationForm } from "./iterationForm.ts";

export function openSizeMenu(button: HTMLElement, state: AppState): void {
  openPopover(button, (panel, close) => {
    const form = el("form", "size-form");
    const number = (label: string, value: number, max: number) => {
      const input = el("input");
      input.type = "number";
      input.min = "1";
      input.max = String(max);
      input.value = String(value);
      input.setAttribute("aria-label", label);
      return input;
    };
    const rows = number("Rows", state.wb.rows, MAX_ROWS), cols = number("Columns", state.wb.cols, MAX_COLS);
    const error = el("div", "form-error");
    form.append(el("label", "", "Rows"), rows, el("label", "", "Columns"), cols, el("button", "primary", "Apply"), error);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      state.dispatch({ type: "resize", rows: Number(rows.value), cols: Number(cols.value) });
      if (state.message?.kind === "error") error.textContent = state.message.text;
      else close();
    });
    panel.append(form, buildIterationForm(state));
  }, "size-menu");
}
