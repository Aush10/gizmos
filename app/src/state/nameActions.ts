// Named ranges and named functions, added and removed from the window.
// Workspace names go through undo; library functions are shared by every workspace and saved separately.

import type { Workbook, EditHistory } from "../engine.ts";

export type NameAction =
  | { type: "defineName"; name: string; refersTo: string; oldName?: string }
  | { type: "removeName"; name: string }
  | { type: "defineFunction"; name: string; params: string[]; body: string; library?: boolean; oldName?: string }
  | { type: "removeFunction"; name: string; library?: boolean };

/** Carries out a name action. Returns true when the shared library changed (so it needs saving). */
export function runNameAction(a: NameAction, wb: Workbook, history: EditHistory): boolean {
  switch (a.type) {
    case "defineName":
      history.record(`Name ${a.name}`, () => {
        if (a.oldName && a.oldName.toUpperCase() !== a.name.toUpperCase()) wb.removeNamedRange(a.oldName);
        wb.defineNamedRange(a.name.trim(), a.refersTo);
      });
      return false;
    case "removeName":
      history.record(`Remove ${a.name}`, () => wb.removeNamedRange(a.name));
      return false;
    case "defineFunction": {
      const params = a.params.map((p) => p.trim()).filter(Boolean);
      if (a.library) {
        const lib = wb.library;
        if (!lib) throw new Error("No shared library is loaded");
        if (a.oldName && a.oldName.toUpperCase() !== a.name.toUpperCase()) lib.remove(a.oldName);
        lib.define(a.name.trim(), params, a.body);
        wb.recalculate();
        return true;
      }
      history.record(`Function ${a.name}`, () => {
        if (a.oldName && a.oldName.toUpperCase() !== a.name.toUpperCase()) wb.removeNamedFunction(a.oldName);
        wb.defineNamedFunction(a.name.trim(), params, a.body);
      });
      return false;
    }
    case "removeFunction":
      if (a.library) {
        wb.library?.remove(a.name);
        wb.recalculate();
        return true;
      }
      history.record(`Remove ${a.name}`, () => wb.removeNamedFunction(a.name));
      return false;
  }
}
