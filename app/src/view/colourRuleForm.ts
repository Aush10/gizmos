// The form for a conditional colour rule on the selected cells, plus the rules already there.

import type { AppState } from "../state/appState.ts";
import { parseBlock, type ConditionType } from "../engine.ts";
import { el } from "./elements.ts";

const TYPES: [ConditionType, string, number][] = [
  ["greater", "is greater than", 1], ["greaterOrEqual", "is at least", 1], ["less", "is less than", 1],
  ["lessOrEqual", "is at most", 1], ["equal", "is equal to", 1], ["notEqual", "is not equal to", 1],
  ["between", "is between", 2], ["contains", "text contains", 1], ["notContains", "text doesn't contain", 1],
  ["startsWith", "text starts with", 1], ["endsWith", "text ends with", 1], ["empty", "is empty", 0],
  ["notEmpty", "is not empty", 0], ["formula", "custom formula is", 1],
];

const COLOURS = ["#f4cccc", "#fce5cd", "#fff2cc", "#d9ead3", "#d0e0e3", "#cfe2f3", "#d9d2e9", "#ead1dc"];

export function colourRuleForm(state: AppState, close: () => void): HTMLElement {
  const box = el("div", "rule-form");
  const existing = state.wb.conditionalFormats.rules
    .map((r, i) => ({ r, i }))
    .filter(({ r }) => r.type !== "dataBar" && overlaps(r.range, state.selectionText));
  for (const { r, i } of existing) {
    const row = el("div", "name-row");
    const swatch = el("span", "swatch");
    swatch.style.background = r.style.fill ?? "transparent";
    const label = TYPES.find((t) => t[0] === r.type)?.[1] ?? r.type;
    const remove = el("button", "icon", "🗑");
    remove.title = "Remove rule";
    remove.addEventListener("click", () => { close(); state.dispatch({ type: "removeRule", index: i }); });
    row.append(swatch, el("code", "", `${r.range}: ${label} ${r.value ?? ""}${r.value2 ? " and " + r.value2 : ""}`), remove);
    box.appendChild(row);
  }

  const form = el("form");
  const type = el("select");
  type.setAttribute("aria-label", "Condition");
  for (const [v, t] of TYPES) { const o = el("option", "", t); o.value = v; type.appendChild(o); }
  const v1 = el("input"), v2 = el("input");
  v1.setAttribute("aria-label", "Value");
  v2.setAttribute("aria-label", "Second value");
  const showInputs = () => {
    const n = TYPES.find((t) => t[0] === type.value)![2];
    v1.hidden = n < 1;
    v2.hidden = n < 2;
    v1.placeholder = type.value === "formula" ? `=${state.selectionText.split(":")[0]}>10` : "value or =A1";
  };
  type.addEventListener("change", showInputs);
  showInputs();
  let fill = COLOURS[0];
  const swatches = el("div", "swatches");
  for (const c of COLOURS) {
    const s = el("button", "swatch" + (c === fill ? " on" : ""));
    s.type = "button";
    s.style.background = c;
    s.title = c;
    s.addEventListener("click", () => { fill = c; swatches.querySelectorAll(".swatch").forEach((x) => x.classList.toggle("on", x === s)); });
    swatches.appendChild(s);
  }
  const boldLabel = el("label", "check");
  const bold = el("input");
  bold.type = "checkbox";
  boldLabel.append(bold, " Bold");
  const error = el("div", "form-error");
  form.append(el("label", "", "Colour cells when the value"), type, v1, v2, swatches, boldLabel, el("button", "primary", "Add rule"), error);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const rule = { type: type.value as ConditionType, value: v1.hidden ? undefined : v1.value, value2: v2.hidden ? undefined : v2.value, style: { fill, bold: bold.checked || undefined } };
    state.dispatch({ type: "addRule", rule });
    if (state.message?.kind === "error") error.textContent = state.message.text;
    else close();
  });
  box.appendChild(form);
  return box;
}

export function overlaps(a: string, b: string): boolean {
  try {
    const p = parseBlock(a), q = parseBlock(b);
    return p.r1 <= q.r2 && q.r1 <= p.r2 && p.c1 <= q.c2 && q.c1 <= p.c2;
  } catch {
    return false;
  }
}
