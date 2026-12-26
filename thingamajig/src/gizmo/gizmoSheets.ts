// Turns the cells Gizmo shares into sheets that formulas here can use, like =Budget!B2*2.
// =Gizmo!A1 means whichever workspace is showing in Gizmo.

import { ErrorValue, Workbook } from "../engine.ts";
import { asValue } from "../sheet/asValue.ts";
import type { SharedCell, SharedCells } from "./cellsTypes.ts";

export const SHOWING_NOW = "Gizmo";
const ROWS = 50;
const COLS = 26;

export function gizmoSheets(shared: SharedCells): Workbook[] {
  const sheets = shared.workspaces.map((w) => makeSheet(w.name, w.cells));
  const showing = shared.workspaces.find((w) => w.name === shared.active);
  const nameTaken = shared.workspaces.some((w) => w.name.toLowerCase() === SHOWING_NOW.toLowerCase());
  if (showing && !nameTaken) sheets.push(makeSheet(SHOWING_NOW, showing.cells));
  return sheets;
}

function makeSheet(name: string, cells: Record<string, SharedCell>): Workbook {
  const sheet = new Workbook(name, ROWS, COLS);
  for (const [address, cell] of Object.entries(cells)) {
    if (cell.error) sheet.setValue(address, new ErrorValue(cell.text as ErrorValue["code"], `${address} shows ${cell.text} in Gizmo.`));
    else sheet.setValue(address, cell.value ?? asValue(cell.text));
  }
  return sheet;
}
