// Turns a key press into an Action, Sheets-style. Returns null for keys the app leaves alone
// (for example arrow keys while typing in a cell move the text cursor, not the selection).

import type { Action } from "./actions.ts";

export interface KeyInfo {
  key: string;
  shift?: boolean;
  /** Ctrl on Windows/Linux, Cmd on Mac. */
  mod?: boolean;
  alt?: boolean;
}

const ARROWS: Record<string, [number, number]> = {
  ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1],
};

/** `quick`: the edit began by typing over the cell, so arrow keys finish it and move. */
export function keyToAction(k: KeyInfo, editing: boolean, quick = false): Action | null {
  const key = k.key;
  if (editing) {
    if (quick && ARROWS[key] && !k.shift && !k.mod) {
      const [dr, dc] = ARROWS[key];
      return { type: "commitEdit", then: dr > 0 ? "down" : dr < 0 ? "up" : dc > 0 ? "right" : "left" };
    }
    if (key === "Enter" && k.mod) return { type: "commitEdit", then: "fill" }; // the whole selected block
    if (key === "Enter") return { type: "commitEdit", then: k.shift ? "up" : "down" };
    if (key === "Tab") return { type: "commitEdit", then: k.shift ? "left" : "right" };
    if (key === "Escape") return { type: "cancelEdit" };
    return null;
  }
  if (k.mod) {
    const lower = key.toLowerCase();
    if (lower === "z") return { type: k.shift ? "redo" : "undo" };
    if (lower === "y") return { type: "redo" };
    if (lower === "d") return { type: "fillFrom", direction: "down" };
    if (lower === "r" && !k.shift) return { type: "fillFrom", direction: "right" };
    if (key === "Enter") return { type: "fillOrEdit" };
    // Ctrl+C, X and V must be left alone: the browser turns them into the copy, cut and paste events that
    // view/wireClipboard.ts listens for. Claiming the key here stops those events and nothing gets copied.
    return null;
  }
  if (ARROWS[key]) return { type: "move", dRow: ARROWS[key][0], dCol: ARROWS[key][1], extend: !!k.shift };
  if (key === "Tab") return { type: "move", dRow: 0, dCol: k.shift ? -1 : 1 };
  if (key === "Enter") return { type: "fillOrEdit" }; // fills a selected block, or edits the cell
  if (key === "F2") return { type: "startEdit" };
  if (key === "Delete" || key === "Backspace") return { type: "clear" };
  if (key === " ") return { type: "toggleCheckbox" }; // only does something on a checkbox cell
  if (key === "F9") return { type: "recalc" };
  if (key === "Escape") return { type: "cancelEdit" }; // clears the copy marker
  if (key.length === 1 && !k.alt) return { type: "startEdit", initial: key };
  return null;
}
