// One row of the grid: draws the four columns and keeps the "will fill with" hint up to date.

import type { PageField } from "./pageLink.ts";
import type { SharedCells } from "../gizmo/cellsTypes.ts";
import { resolveValue, type Resolved } from "../gizmo/resolveValue.ts";

export class RowView {
  field: PageField;
  root = document.createElement("tr");
  input = document.createElement("input");
  private hint = make("div", "hint");
  private now = make("td", "now");
  private note = make("div", "note");
  private current = make("div", "current");

  constructor(field: PageField, onShow: (field: PageField) => void) {
    this.field = field;
    const where = make("button", "where", field.selector);
    where.title = `${field.selector}\nClick to see it on the page`;
    where.addEventListener("click", () => onShow(field));
    this.input.spellcheck = false;
    this.input.autocomplete = "off";
    if (field.kind === "password") this.input.type = "password";
    this.input.setAttribute("aria-label", `Fill ${field.purpose} with`);
    this.now.append(this.current, this.note);
    this.root.append(cell(where), cell(make("span", "", field.purpose)), cell(this.input, this.hint), this.now);
    this.showCurrent(field.current);
  }

  resolve(cells: SharedCells | null): Resolved {
    return resolveValue(this.input.value, cells);
  }

  paintHint(cells: SharedCells | null): void {
    const r = this.resolve(cells);
    this.hint.textContent = r.kind === "problem" ? r.text : r.kind === "value" && r.fromGizmo ? r.value : "";
    this.hint.classList.toggle("bad", r.kind === "problem");
  }

  showCurrent(text: string): void {
    this.current.textContent = text;
    this.current.title = text;
  }

  showNote(text: string, state: "ok" | "bad" | ""): void {
    this.note.textContent = text;
    this.root.dataset.state = state;
  }
}

function make<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text = ""): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  return el;
}

function cell(...children: HTMLElement[]): HTMLTableCellElement {
  const td = document.createElement("td");
  td.append(...children);
  return td;
}
