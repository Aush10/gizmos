// The Names panel: lists named ranges and named functions (this workspace and the shared library),
// with forms to add, change and remove them.

import type { AppState } from "../state/appState.ts";
import { el } from "./elements.ts";

/** Redraws the panel, but only when the names changed (so half-typed forms aren't wiped). */
export function renderNamesPanel(panel: HTMLElement, state: AppState, onClose: () => void): void {
  const wb = state.wb;
  const signature = JSON.stringify([wb.name, wb.namedRanges.list().map((r) => [r.name, r.refersTo]),
    wb.namedFunctions.list().map((f) => [f.name, f.params, f.body]), wb.library?.list().map((f) => [f.name, f.params, f.body])]);
  if (panel.dataset.signature === signature) return;
  panel.dataset.signature = signature;
  const header = el("div", "panel-header");
  const close = el("button", "icon", "✕");
  close.title = "Close";
  close.addEventListener("click", onClose);
  header.append(el("strong", "", "Names"), close);

  const section = (title: string) => {
    const s = el("section");
    s.appendChild(el("h3", "", title));
    return s;
  };

  const ranges = section("Named ranges");
  for (const r of wb.namedRanges.list()) ranges.appendChild(row(`${r.name} = ${r.refersTo}`, () => state.dispatch({ type: "removeName", name: r.name })));
  ranges.appendChild(nameForm("e.g. rate", "e.g. B1:B4 or 0.2", (name, refersTo) => state.dispatch({ type: "defineName", name, refersTo }), state));

  const fns = section("Named functions");
  for (const f of wb.namedFunctions.list()) fns.appendChild(row(`${f.name}(${f.params.join(", ")}) = ${f.body}`, () => state.dispatch({ type: "removeFunction", name: f.name })));
  const lib = section("Library (every workspace)");
  for (const f of wb.library?.list() ?? []) lib.appendChild(row(`${f.name}(${f.params.join(", ")}) = ${f.body}`, () => state.dispatch({ type: "removeFunction", name: f.name, library: true })));
  fns.appendChild(functionForm(state));

  panel.replaceChildren(header, ranges, fns, lib);
}

function row(text: string, onRemove: () => void): HTMLElement {
  const r = el("div", "name-row");
  const remove = el("button", "icon", "🗑");
  remove.title = "Remove";
  remove.addEventListener("click", onRemove);
  r.append(el("code", "", text), remove);
  return r;
}

function nameForm(namePh: string, valuePh: string, onAdd: (a: string, b: string) => void, state: AppState): HTMLElement {
  const form = el("form", "name-form");
  const name = el("input"), value = el("input");
  name.placeholder = namePh;
  value.placeholder = valuePh;
  name.setAttribute("aria-label", "Name");
  value.setAttribute("aria-label", "Refers to");
  form.append(name, el("span", "", "="), value, el("button", "primary", "Add"));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    onAdd(name.value.trim(), value.value.trim());
    if (state.message?.kind !== "error") { name.value = ""; value.value = ""; }
  });
  return form;
}

const FN_DEF = /^\s*([A-Za-z_][\w.]*)\s*\(([^)]*)\)\s*=\s*(.+)$/;

function functionForm(state: AppState): HTMLElement {
  const form = el("form", "name-form fn-form");
  const def = el("input");
  def.placeholder = "e.g. MARKUP(price, pct) = price*(1+pct)";
  def.setAttribute("aria-label", "Function definition");
  const libLabel = el("label", "check");
  const lib = el("input");
  lib.type = "checkbox";
  libLabel.append(lib, " library");
  libLabel.title = "Save in the shared library so every workspace can use it";
  form.append(def, libLabel, el("button", "primary", "Add"));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const m = FN_DEF.exec(def.value);
    if (!m) return state.dispatch({ type: "showMessage", kind: "error", text: "Write it like NAME(a, b) = a*b" });
    state.dispatch({ type: "defineFunction", name: m[1], params: m[2].split(","), body: m[3], library: lib.checked });
    if (state.message?.kind !== "error") def.value = "";
  });
  return form;
}
