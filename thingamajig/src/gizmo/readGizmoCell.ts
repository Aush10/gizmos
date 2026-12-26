// Looks up one Gizmo cell exactly as Gizmo shows it, for entries that are just a reference, like =Budget!B2.

import type { SharedCells } from "./cellsTypes.ts";
import { SHOWING_NOW } from "./gizmoSheets.ts";
import { problem, type Resolved } from "../sheet/resolved.ts";

export const NOT_LINKED = "To use Gizmo's cells, open Gizmo and click 🔗.";

export function readGizmoCell(workspace: string, address: string, cells: SharedCells | null): Resolved {
  if (!cells) return problem(NOT_LINKED);
  const find = (name: string) => cells.workspaces.find((w) => w.name.toLowerCase() === name.toLowerCase());
  const sheet = find(workspace) ?? (workspace.toLowerCase() === SHOWING_NOW.toLowerCase() ? find(cells.active) : undefined);
  if (!sheet) return problem(`Gizmo has no workspace called ${workspace}.`);
  const cell = sheet.cells[address];
  if (!cell || cell.text === "") return problem(`${address} is empty in ${sheet.name}.`);
  if (cell.error) return problem(`${address} shows ${cell.text} in ${sheet.name}.`);
  return { kind: "value", value: cell.text, calculated: true };
}
