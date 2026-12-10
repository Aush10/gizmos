// Terminal commands for editing: fill, copy, cut, paste, undo, redo.
// Every change goes through the workspace's undo history.

import type { Session } from "./session.ts";
import { EditHistory } from "../edits/editHistory.ts";
import { autofill } from "../edits/autofill.ts";
import { copyCells, pasteCells } from "../edits/copyPaste.ts";
import { printGrid } from "./printGrid.ts";

const histories = new WeakMap<object, EditHistory>();

/** The undo history for the current workspace (created on first use). */
export function historyFor(s: Session): EditHistory {
  let h = histories.get(s.wb);
  if (!h) histories.set(s.wb, (h = new EditHistory(s.wb)));
  return h;
}

/** Handles an editing command, or returns null if `cmd` isn't one. */
export function runEditCommand(cmd: string, rest: string, s: Session): string | null {
  const h = historyFor(s);
  switch (cmd) {
    case "fill": {
      const [from, to] = rest.split(/\s+/);
      if (!from || !to) return "Usage: fill A1:A2 A1:A10";
      h.record(`Fill ${to}`, () => autofill(s.wb, from, to));
      return printGrid(s.wb);
    }
    case "copy":
    case "cut":
      if (!rest) return `Usage: ${cmd} A1:B2`;
      s.clipboard = copyCells(s.wb, rest, cmd === "cut");
      return `${cmd === "cut" ? "Cut" : "Copied"} ${rest.toUpperCase()}`;
    case "paste": {
      const clip = s.clipboard;
      if (!clip) return "Nothing copied yet";
      if (!rest) return "Usage: paste C1";
      h.record(`Paste ${rest}`, () => pasteCells(s.wb, clip, rest));
      if (clip.cut) s.clipboard = null;
      return printGrid(s.wb);
    }
    case "undo": {
      const what = h.undo();
      return what ? `Undid: ${what}\n${printGrid(s.wb)}` : "Nothing to undo";
    }
    case "redo": {
      const what = h.redo();
      return what ? `Redid: ${what}\n${printGrid(s.wb)}` : "Nothing to redo";
    }
  }
  return null;
}
