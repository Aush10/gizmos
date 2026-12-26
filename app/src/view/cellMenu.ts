// The right-click menu for the selected cells: clipboard, number format, checkbox, dropdown, colour rules, data bars.

import type { AppState } from "../state/appState.ts";
import { FORMAT_PRESETS } from "../engine.ts";
import { menuCopy, menuPaste } from "./menuClipboard.ts";
import { el } from "./elements.ts";
import { openPopoverAt, inlineForm } from "./popover.ts";
import { dropdownForm } from "./dropdownForm.ts";
import { colourRuleForm } from "./colourRuleForm.ts";
import { dataBarForm } from "./dataBarForm.ts";

const FORMAT_LABELS: [string, string | null][] = [
  ["Automatic", null], ["Number  1,234.50", "number"], ["Whole number  1,235", "integer"], ["Percent  12.50%", "percent"],
  ["Currency  $1,234.50", "currency"], ["Date  12/9/2026", "date"], ["Time  6:00:00 PM", "time"], ["Scientific  1.23E+03", "scientific"],
];

export function openCellMenu(state: AppState, x: number, y: number): void {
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
    };

    const cell = state.activeCell;
    panel.appendChild(el("div", "menu-title", state.selectionText));
    item("Cut", () => { close(); void menuCopy(state, "cut"); });
    item("Copy", () => { close(); void menuCopy(state, "copy"); });
    item("Paste", () => { close(); void menuPaste(state); });
    item("Fill down", act({ type: "fillFrom", direction: "down" }));
    item("Fill right", act({ type: "fillFrom", direction: "right" }));
    panel.appendChild(el("hr"));
    item("Number format ▸", sub("Number format", () => formatList(state, close)));
    item(cell.checkbox ? "Remove checkboxes" : "Insert checkboxes", act({ type: "setCheckbox", on: !cell.checkbox }));
    item(cell.dropdown ? "Edit dropdown…" : "Dropdown list…", sub("Dropdown", () => dropdownForm(state, close)));
    item("Colour rule…", sub("Colour rule", () => colourRuleForm(state, close)));
    item("Data bars…", sub("Data bars", () => dataBarForm(state, close)));
    panel.appendChild(el("hr"));
    item("Clear contents", act({ type: "clear" }));
    item("Clear formatting", act({ type: "clearExtras" }));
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
