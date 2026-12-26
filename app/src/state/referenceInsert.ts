// Clicking a cell while typing a formula puts its address into the formula (like Sheets),
// as long as the caret is somewhere a reference can go: right after =, an operator, ( or a comma.
// Dragging then grows it into a range.

import { isConfigText } from "../engine.ts";

const REF_SLOT = /(^\s*=|[-+*/^&=<>(,;{[:%]|\b[A-Za-z_][\w.]*!)\s*$/;

/** True when the text before the caret ends where a cell reference could start. */
export function canInsertRef(text: string, caret: number): boolean {
  const before = text.slice(0, caret);
  if (isConfigText(text)) return /[(,]\s*$/.test(before); // ^^ color( and then click the cells to colour
  if (!text.trimStart().startsWith("=")) return false;
  if (((before.match(/"/g) ?? []).length % 2) === 1) return false;
  return REF_SLOT.test(before);
}

/** Puts `ref` at the caret, replacing the `replace` characters just before it (a reference inserted a moment ago). */
export function insertRef(text: string, caret: number, ref: string, replace = 0): { text: string; caret: number; start: number } {
  const start = caret - replace;
  return { text: text.slice(0, start) + ref + text.slice(caret), caret: start + ref.length, start };
}
