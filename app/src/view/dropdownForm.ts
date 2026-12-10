// The form for a dropdown list: choices typed as a list, or taken from a range; reject or just warn.

import type { AppState } from "../state/appState.ts";
import { el } from "./elements.ts";

export function dropdownForm(state: AppState, close: () => void): HTMLElement {
  const form = el("form", "dropdown-form");
  const current = state.activeCell.dropdown ? state.wb.extras.get(state.sel.active.row, state.sel.active.col)?.validation : undefined;
  const source = el("select");
  source.setAttribute("aria-label", "Choices from");
  for (const [v, t] of [["list", "A list I type"], ["range", "A range of cells"]]) {
    const o = el("option", "", t);
    o.value = v;
    source.appendChild(o);
  }
  source.value = current?.kind ?? "list";
  const text = el("input");
  text.setAttribute("aria-label", "Choices");
  text.value = current ? (current.kind === "list" ? current.items.join(", ") : current.range) : "";
  const hint = el("div", "hint");
  const setHint = () => { text.placeholder = source.value === "list" ? "Yes, No, Maybe" : "D1:D10 or a named range"; hint.textContent = source.value === "list" ? "Separate choices with commas." : ""; };
  setHint();
  source.addEventListener("change", setHint);
  const strictLabel = el("label", "check");
  const strict = el("input");
  strict.type = "checkbox";
  strict.checked = current?.strict ?? true;
  strictLabel.append(strict, " Reject other values");
  const error = el("div", "form-error");
  const ok = el("button", "primary", "Save");
  form.append(el("label", "", "Choices from"), source, text, hint, strictLabel, ok);
  if (current) {
    const remove = el("button", "", "Remove dropdown");
    remove.type = "button";
    remove.addEventListener("click", () => { close(); state.dispatch({ type: "setDropdown", rule: null }); });
    form.appendChild(remove);
  }
  form.appendChild(error);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const rule = source.value === "list"
      ? { kind: "list" as const, items: text.value.split(",").map((s) => s.trim()).filter(Boolean), strict: strict.checked }
      : { kind: "range" as const, range: text.value.trim().replace(/^=/, ""), strict: strict.checked };
    state.dispatch({ type: "setDropdown", rule });
    if (state.message?.kind === "error") error.textContent = state.message.text;
    else close();
  });
  setTimeout(() => text.focus());
  return form;
}
