// The form for data bars on the selected cells: pick a colour, add. Lists bars already there.

import type { AppState } from "../state/appState.ts";
import { DATA_BAR_COLOURS } from "../engine.ts";
import { el } from "./elements.ts";
import { overlaps } from "./colourRuleForm.ts";

export function dataBarForm(state: AppState, close: () => void): HTMLElement {
  const box = el("div", "rule-form");
  state.wb.conditionalFormats.rules.forEach((r, i) => {
    if (r.type !== "dataBar" || !overlaps(r.range, state.selectionText)) return;
    const row = el("div", "name-row");
    const swatch = el("span", "swatch");
    swatch.style.background = r.style.fill ?? DATA_BAR_COLOURS[0];
    const remove = el("button", "icon", "🗑");
    remove.title = "Remove bars";
    remove.addEventListener("click", () => { close(); state.dispatch({ type: "removeRule", index: i }); });
    row.append(swatch, el("code", "", `${r.range}: data bars`), remove);
    box.appendChild(row);
  });

  const form = el("form");
  let fill = DATA_BAR_COLOURS[0];
  const swatches = el("div", "swatches");
  for (const c of DATA_BAR_COLOURS) {
    const s = el("button", "swatch" + (c === fill ? " on" : ""));
    s.type = "button";
    s.style.background = c;
    s.title = c;
    s.addEventListener("click", () => { fill = c; swatches.querySelectorAll(".swatch").forEach((x) => x.classList.toggle("on", x === s)); });
    swatches.appendChild(s);
  }
  form.append(el("label", "", "Draw a bar in each number cell, longest for the biggest"), swatches, el("button", "primary", "Add bars"));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    state.dispatch({ type: "addRule", rule: { type: "dataBar", style: { fill } } });
    close();
  });
  box.appendChild(form);
  return box;
}
