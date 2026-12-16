// Saves, lists, opens and deletes workspaces, plus the shared function library.
// Each workspace is one "<name>.gizmo.json" file; the library is "library.gizmo-lib.json".

import type { StorageAdapter } from "./storageAdapter.ts";
import type { Workbook } from "../workbook/workbook.ts";
import { NamedFunctionTable } from "../workbook/namedFunctions.ts";
import { workbookToFile, workbookFromFile } from "./workspaceFormat.ts";
import { libraryToFile, libraryFromFile } from "./libraryFormat.ts";
import { SheetLinks } from "../workbook/sheetLinks.ts";

const EXT = ".gizmo.json";
const LIBRARY_FILE = "library.gizmo-lib.json";

/** Turns a workspace name into a safe file name. */
export function fileNameFor(name: string): string {
  const safe = name.trim().replace(/[^A-Za-z0-9 _.-]/g, "_").replace(/\s+/g, " ") || "Untitled";
  return safe + EXT;
}

export class WorkspaceStore {
  storage: StorageAdapter;
  constructor(storage: StorageAdapter) {
    this.storage = storage;
  }

  async list(): Promise<string[]> {
    const files = (await this.storage.list()).filter((f) => f.endsWith(EXT));
    return files.map((f) => f.slice(0, -EXT.length)).sort((a, b) => a.localeCompare(b));
  }

  async save(wb: Workbook): Promise<void> {
    await this.storage.write(fileNameFor(wb.name), JSON.stringify(workbookToFile(wb), null, 2));
  }

  async open(name: string, library: NamedFunctionTable | null = null): Promise<Workbook> {
    const text = await this.storage.read(fileNameFor(name));
    if (text === null) throw new Error(`No saved workspace called "${name}"`);
    return workbookFromFile(JSON.parse(text), library);
  }

  /** Opens every saved workspace, linked so they can reference each other (Budget!A1). */
  async openAll(library: NamedFunctionTable | null = null): Promise<SheetLinks> {
    const links = new SheetLinks();
    for (const name of await this.list()) links.add(await this.open(name, library));
    return links;
  }

  async delete(name: string): Promise<void> {
    await this.storage.remove(fileNameFor(name));
  }

  async loadLibrary(): Promise<NamedFunctionTable> {
    const text = await this.storage.read(LIBRARY_FILE);
    return text === null ? new NamedFunctionTable() : libraryFromFile(JSON.parse(text));
  }

  async saveLibrary(lib: NamedFunctionTable): Promise<void> {
    await this.storage.write(LIBRARY_FILE, JSON.stringify(libraryToFile(lib), null, 2));
  }
}
