// The JSON shape of the shared function library (named functions usable in every workspace).

import { NamedFunctionTable } from "../workbook/namedFunctions.ts";
import type { SavedNamedFunction } from "./workspaceFormat.ts";

export const LIBRARY_FORMAT = "gizmo-library";

export interface LibraryFile {
  format: typeof LIBRARY_FORMAT;
  version: number;
  namedFunctions: SavedNamedFunction[];
}

export function libraryToFile(lib: NamedFunctionTable): LibraryFile {
  return {
    format: LIBRARY_FORMAT,
    version: 1,
    namedFunctions: lib.list().map(({ name, params, body, description }) => ({ name, params, body, description })),
  };
}

export function libraryFromFile(data: unknown): NamedFunctionTable {
  const f = data as LibraryFile;
  if (!f || f.format !== LIBRARY_FORMAT) throw new Error("This file is not a Gizmo function library");
  const lib = new NamedFunctionTable();
  for (const fn of f.namedFunctions ?? []) lib.define(fn.name, fn.params, fn.body, fn.description ?? "");
  return lib;
}
