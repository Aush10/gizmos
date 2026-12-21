// Works out what a column 3 entry will put in the field: typed text as it is, or a Gizmo cell's value.

import type { SharedCells } from "./cellsTypes.ts";
import { readReference } from "./readReference.ts";

export type Resolved =
  | { kind: "blank" }
  | { kind: "value"; value: string; fromGizmo: boolean }
  | { kind: "problem"; text: string };

export function resolveValue(entry: string, cells: SharedCells | null): Resolved {
  if (entry === "") return { kind: "blank" };
  if (entry.startsWith("'=")) return { kind: "value", value: entry.slice(1), fromGizmo: false };
  if (!entry.startsWith("=")) return { kind: "value", value: entry, fromGizmo: false };
  const ref = readReference(entry);
  if (!ref) return problem("Use one cell, like =A1 or =Budget!B2. Do the maths in Gizmo.");
  if (!cells) return problem("Gizmo isn't linked.");
  const wanted = ref.workspace ?? cells.active;
  const workspace = cells.workspaces.find((w) => w.name.toLowerCase() === wanted.toLowerCase());
  if (!workspace) return problem(`Gizmo has no workspace called ${wanted}.`);
  const cell = workspace.cells[ref.address];
  if (!cell || cell.text === "") return problem(`${ref.address} is empty in ${workspace.name}.`);
  if (cell.error) return problem(`${ref.address} shows ${cell.text} in ${workspace.name}.`);
  return { kind: "value", value: cell.text, fromGizmo: true };
}

function problem(text: string): Resolved {
  return { kind: "problem", text };
}
