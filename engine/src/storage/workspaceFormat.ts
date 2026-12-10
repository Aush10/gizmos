// The JSON shape of a saved workspace, and conversion to and from a Workbook.

import { Workbook } from "../workbook/workbook.ts";
import type { NamedFunctionTable } from "../workbook/namedFunctions.ts";

export const WORKSPACE_FORMAT = "gizmo-workspace";
export const WORKSPACE_VERSION = 1;

export interface SavedNamedRange { name: string; refersTo: string; description?: string }
export interface SavedNamedFunction { name: string; params: string[]; body: string; description?: string }

export interface WorkspaceFile {
  format: typeof WORKSPACE_FORMAT;
  version: number;
  name: string;
  rows: number;
  cols: number;
  /** Address -> exactly what was typed, e.g. { "A1": "5", "B1": "=A1*2" } */
  cells: Record<string, string>;
  namedRanges: SavedNamedRange[];
  namedFunctions: SavedNamedFunction[];
}

export function workbookToFile(wb: Workbook): WorkspaceFile {
  return {
    format: WORKSPACE_FORMAT,
    version: WORKSPACE_VERSION,
    name: wb.name,
    rows: wb.rows,
    cols: wb.cols,
    cells: wb.inputs(),
    namedRanges: wb.namedRanges.list().map(({ name, refersTo, description }) => ({ name, refersTo, description })),
    namedFunctions: wb.namedFunctions.list().map(({ name, params, body, description }) => ({ name, params, body, description })),
  };
}

export function workbookFromFile(data: unknown, library: NamedFunctionTable | null = null): Workbook {
  const f = data as WorkspaceFile;
  if (!f || f.format !== WORKSPACE_FORMAT) throw new Error("This file is not a Gizmo workspace");
  if (f.version > WORKSPACE_VERSION) throw new Error(`Workspace was saved by a newer Gizmo (version ${f.version})`);
  const wb = new Workbook(f.name, f.rows, f.cols, library);
  // Functions and ranges first so cells can use them.
  for (const fn of f.namedFunctions ?? []) wb.defineNamedFunction(fn.name, fn.params, fn.body, fn.description ?? "");
  for (const r of f.namedRanges ?? []) wb.defineNamedRange(r.name, r.refersTo, r.description ?? "");
  for (const [addr, raw] of Object.entries(f.cells ?? {})) wb.setCell(addr, raw);
  return wb;
}
