// The autocomplete list under the cell editor or formula bar. Arrow keys pick, Tab (or a click) inserts.

import type { AppState } from "../state/appState.ts";
import { suggest, applySuggestion, catalogFor, type SuggestionList } from "../state/autocomplete.ts";
import { el } from "./elements.ts";

export class SuggestionBox {
  box: HTMLElement;
  private state: AppState;
  private input: HTMLInputElement | null = null;
  private list: SuggestionList | null = null;
  private index = 0;

  constructor(state: AppState) {
    this.state = state;
    this.box = el("div", "suggestions");
    this.box.hidden = true;
  }

  /** Call after the text in `input` changes. */
  update(input: HTMLInputElement): void {
    this.input = input;
    const caret = input.selectionStart ?? input.value.length;
    this.list = suggest(input.value, caret, catalogFor(this.state.wb));
    this.index = 0;
    this.draw();
  }

  hide(): void {
    this.list = null;
    this.draw();
  }

  /** Handles arrow/Tab/Escape while the list is showing. Returns true if it used the key. */
  handleKey(e: KeyboardEvent): boolean {
    if (!this.list || this.box.hidden) return false;
    const n = this.list.items.length;
    if (e.key === "ArrowDown") this.index = (this.index + 1) % n;
    else if (e.key === "ArrowUp") this.index = (this.index - 1 + n) % n;
    else if (e.key === "Tab") this.pick(this.index);
    else if (e.key === "Escape") this.hide();
    else return false;
    e.preventDefault();
    this.draw();
    return true;
  }

  private pick(i: number): void {
    if (!this.list || !this.input) return;
    const input = this.input;
    const { text, caret } = applySuggestion(input.value, input.selectionStart ?? input.value.length, this.list, this.list.items[i]);
    input.value = text;
    input.setSelectionRange(caret, caret);
    this.state.dispatch({ type: "editText", text });
    this.hide();
    input.focus();
  }

  private draw(): void {
    const show = !!this.list && !!this.input && this.state.edit !== null;
    this.box.hidden = !show;
    if (!show) return;
    this.box.replaceChildren(...this.list!.items.map((s, i) => {
      const item = el("div", "suggestion" + (i === this.index ? " current" : ""));
      item.append(el("code", "", s.syntax), el("span", "kind", s.kind === "function" || s.kind === "setting" ? "" : s.kind), el("div", "desc", s.description));
      item.addEventListener("mousedown", (e) => { e.preventDefault(); this.pick(i); });
      return item;
    }));
    const r = this.input!.getBoundingClientRect();
    this.box.style.left = `${Math.max(4, Math.min(r.left, window.innerWidth - 300))}px`;
    this.box.style.top = `${r.bottom + 2}px`;
  }
}
