// While typing a formula, clicking a cell inserts its address (drag for a range), like Sheets.
// Returns a handler for mousedown that says whether it used the click.

import type { AppState } from "../state/appState.ts";
import { canInsertRef, insertRef } from "../state/referenceInsert.ts";
import { toA1Range } from "./toA1Range.ts";

interface RefSession { start: number; length: number; row: number; col: number; textAfter: string }

export function referenceClicks(state: AppState, editor: HTMLInputElement, bar: HTMLInputElement) {
  let session: RefSession | null = null;
  let dragging = false;
  const inputFor = () => (state.edit?.where === "bar" ? bar : editor);

  const put = (row: number, col: number, endRow: number, endCol: number) => {
    const input = inputFor();
    const ref = toA1Range(row, col, endRow, endCol);
    const caret = input.selectionStart ?? input.value.length;
    const replace = session && session.textAfter === input.value && caret === session.start + session.length ? session.length : 0;
    const r = insertRef(input.value, caret, ref, replace);
    input.value = r.text;
    input.setSelectionRange(r.caret, r.caret);
    session = { start: r.start, length: ref.length, row, col, textAfter: r.text };
    if (state.edit) state.edit.quick = false; // arrows now edit text, as in Sheets after pointing
    state.dispatch({ type: "editText", text: r.text });
    input.focus();
  };

  return {
    /** Mousedown on a cell while editing: insert a reference if the caret is in a spot for one. */
    down(row: number, col: number): boolean {
      if (!state.edit) return false;
      const input = inputFor();
      const caret = input.selectionStart ?? input.value.length;
      const replacing = session && session.textAfter === input.value && caret === session.start + session.length;
      if (!replacing && !canInsertRef(input.value, caret)) { session = null; return false; }
      put(row, col, row, col);
      dragging = true;
      return true;
    },
    over(row: number, col: number): boolean {
      if (!dragging || !session) return false;
      put(session.row, session.col, row, col);
      return true;
    },
    up(): void {
      dragging = false;
    },
  };
}
