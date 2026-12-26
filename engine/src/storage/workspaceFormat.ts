// The JSON shape of a saved workspace, and conversion to and from a Workbook.

import { Workbook } from "../workbook/workbook.ts";
import type { NamedFunctionTable } from "../workbook/namedFunctions.ts";
import type { CellExtras } from "../extras/cellExtras.ts";
import type { ConditionalRule } from "../extras/conditionalFormats.ts";
import { defaultIteration, type IterationSettings } from "../workbook/iterationSettings.ts";
import type { Scalar } from "../values/valueTypes.ts";
import { parseA1 } from "../parser/cellAddress.ts";

export const WORKSPACE_FORMAT = "gizmo-workspace";
/** 1: cells and names. 2: adds cell extras and conditional formats (version 1 files still open). */
export const WORKSPACE_VERSION = 2;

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
  /** Address -> number format / checkbox / dropdown. */
  extras?: Record<string, CellExtras>;
  conditionalFormats?: ConditionalRule[];
  /** Iterative calculation settings (older files without it open with it off). */
  iteration?: IterationSettings;
  /** Formulas' last values, so loops carry on after reopening (see loopMemory.ts). */
  loopValues?: Record<string, Scalar>;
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
    extras: wb.extras.toRecord(),
    conditionalFormats: wb.conditionalFormats.list(),
    iteration: { ...wb.iteration },
    loopValues: wb.loopMemory.toRecord(),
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
  loadExtras(wb, f);
  for (const [addr, raw] of Object.entries(f.cells ?? {})) wb.setCell(addr, raw, { skipValidation: true });
  wb.loopMemory.load(f.loopValues);
  return wb;
}

/** Puts a file's extras and conditional formats onto a workbook (replacing what's there). */
export function loadExtras(wb: Workbook, f: WorkspaceFile): void {
  for (const [addr, e] of Object.entries(f.extras ?? {})) {
    const p = parseA1(addr);
    if (p && p.row < wb.rows && p.col < wb.cols) wb.extras.set(p.row, p.col, e);
  }
  wb.conditionalFormats.replaceAll(f.conditionalFormats ?? []);
  wb.setIteration(f.iteration ?? defaultIteration());
}
