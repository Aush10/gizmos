// One row of the grid: draws the four columns and keeps the "will fill with" hint up to date.

import type { PageField } from "./pageLink.ts";
import type { FormRow } from "../sheet/formSheet.ts";
import type { Resolved } from "../sheet/resolved.ts";

export class RowView {
  field: PageField;
  /** What this row will send, worked out by FormSheet. */
  resolved: Resolved = { kind: "blank" };
  root = document.createElement("tr");
  input = document.createElement("input");
  private hint = make("div", "hint");
  private now = make("td", "now");
  private note = make("div", "note");
  private current = make("div", "current");

  constructor(field: PageField, number: number, onShow: (field: PageField) => void) {
    this.field = field;
    const where = make("button", "where", field.selector);
    where.title = `${field.selector}\nClick to see it on the page`;
    where.addEventListener("click", () => onShow(field));
    this.input.spellcheck = false;
    this.input.autocomplete = "off";
    if (field.kind === "password") this.input.type = "password";
    this.input.setAttribute("aria-label", `Fill ${field.purpose} with`);
    this.now.append(this.current, this.note);
    this.root.append(make("th", "number", String(number)), cell(where), cell(make("span", "", field.purpose)), cell(this.input, this.hint), this.now);
    this.showCurrent(field.current);
  }

  get formRow(): FormRow {
    return { selector: this.field.selector, purpose: this.field.purpose, entry: this.input.value, current: this.current.textContent ?? "" };
  }

  showResolved(r: Resolved): void {
    this.resolved = r;
    this.hint.textContent = r.kind === "problem" ? r.text : r.kind === "value" && r.calculated ? r.value : "";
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
