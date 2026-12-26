// The right-click menu for the selected cells: clipboard, number format, checkbox, dropdown, colour rules, data bars,
// then the Gizmo menu (workspace, grid size, names...).

import type { AppState } from "../state/appState.ts";
import { FORMAT_PRESETS } from "../engine.ts";
import { el } from "./elements.ts";
import { openPopoverAt, focusFirst, inlineForm } from "./popover.ts";
import { dropdownForm } from "./dropdownForm.ts";
import { colourRuleForm } from "./colourRuleForm.ts";
import { dataBarForm } from "./dataBarForm.ts";
import { addGizmoItems, type GizmoMenuParts } from "./gizmoMenu.ts";

const FORMAT_LABELS: [string, string | null][] = [
  ["Automatic", null], ["Number  1,234.50", "number"], ["Whole number  1,235", "integer"], ["Percent  12.50%", "percent"],
  ["Currency  $1,234.50", "currency"], ["Date  12/9/2026", "date"], ["Time  6:00:00 PM", "time"], ["Scientific  1.23E+03", "scientific"],
];

export function openCellMenu(parts: GizmoMenuParts, x: number, y: number): void {
  const { state } = parts;
  openPopoverAt(x, y, (panel, close) => {
    const item = (text: string, run: () => void, cls = "") => {
      const b = el("button", "menu-item " + cls, text);
      b.addEventListener("click", run);
      panel.appendChild(b);
      return b;
    };
    const act = (a: Parameters<AppState["dispatch"]>[0]) => () => { close(); state.dispatch(a); };
    const sub = (title: string, body: () => HTMLElement) => () => {
      panel.replaceChildren(el("div", "menu-title", `${title} · ${state.selectionText}`), body());
      focusFirst(panel);
    };

    const cell = state.activeCell;
    panel.appendChild(el("div", "menu-title", state.selectionText));
    item("Cut", act({ type: "cut" }), "third");
    item("Copy", act({ type: "copy" }), "third");
    item("Paste", act({ type: "paste" }), "third");
    panel.appendChild(el("hr"));
    item("Number format ▸", sub("Number format", () => formatList(state, close)));
    item(cell.checkbox ? "Remove checkboxes" : "Insert checkboxes", act({ type: "setCheckbox", on: !cell.checkbox }));
    item(cell.dropdown ? "Edit dropdown…" : "Dropdown list…", sub("Dropdown", () => dropdownForm(state, close)));
    item("Colour rule…", sub("Colour rule", () => colourRuleForm(state, close)), "half");
    item("Data bars…", sub("Data bars", () => dataBarForm(state, close)), "half");
    panel.appendChild(el("hr"));
    item("Clear contents", act({ type: "clear" }), "half");
    item("Clear formatting", act({ type: "clearExtras" }), "half");
    panel.appendChild(el("hr"));
    addGizmoItems(panel, close, parts);
  }, "cell-menu");
}

function formatList(state: AppState, close: () => void): HTMLElement {
  const box = el("div");
  for (const [label, name] of FORMAT_LABELS) {
    const b = el("button", "menu-item", label);
    b.addEventListener("click", () => { close(); state.dispatch({ type: "setFormat", format: name }); });
    box.appendChild(b);
  }
  box.appendChild(el("hr"));
  box.appendChild(inlineForm("Custom format code (like 0.0 or yyyy-mm-dd)", FORMAT_PRESETS.number, "Apply", (code) => {
    state.dispatch({ type: "setFormat", format: code });
    close();
  }));
  return box;
}
