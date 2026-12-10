// All saved workspaces, open at once and linked so formulas can say Budget!A1.
// Creating, renaming and deleting also keep the saved files in step.

import { Workbook, WorkspaceStore, SheetLinks, NamedFunctionTable } from "../engine.ts";

export class Workspaces {
  store: WorkspaceStore;
  links: SheetLinks;
  library: NamedFunctionTable;

  private constructor(store: WorkspaceStore, links: SheetLinks, library: NamedFunctionTable) {
    this.store = store;
    this.links = links;
    this.library = library;
  }

  /** Opens everything saved. If nothing is saved yet, starts one empty 5x5 workspace. */
  static async load(store: WorkspaceStore): Promise<Workspaces> {
    const library = await store.loadLibrary();
    const links = await store.openAll(library);
    const ws = new Workspaces(store, links, library);
    if (links.list().length === 0) await ws.create("Untitled");
    return ws;
  }

  names(): string[] {
    return this.links.list().map((w) => w.name);
  }

  get(name: string): Workbook | undefined {
    return this.links.get(name);
  }

  first(): Workbook {
    return this.links.list()[0];
  }

  /** A name not used yet: "Sheet 2", "Sheet 3"... */
  freeName(base = "Sheet"): string {
    for (let i = 1; ; i++) {
      const name = i === 1 && base !== "Sheet" ? base : `${base} ${i}`;
      if (!this.links.get(name)) return name;
    }
  }

  async create(name = this.freeName(), rows = 5, cols = 5): Promise<Workbook> {
    const clean = checkName(name);
    if (this.links.get(clean)) throw new Error(`There's already a workspace called "${clean}"`);
    const wb = new Workbook(clean, rows, cols, this.library);
    this.links.add(wb);
    await this.store.save(wb);
    return wb;
  }

  async rename(wb: Workbook, newName: string): Promise<void> {
    const clean = checkName(newName);
    const old = wb.name;
    if (clean === old) return;
    wb.rename(clean); // throws if the name is taken
    await this.store.save(wb);
    if (old.toLowerCase() !== clean.toLowerCase()) await this.store.delete(old);
  }

  /** Deletes a workspace and returns the one to show next. The last workspace can't be deleted. */
  async remove(name: string): Promise<Workbook> {
    if (this.links.list().length <= 1) throw new Error("Can't delete the only workspace");
    await this.store.delete(name);
    this.links.remove(name);
    return this.first();
  }

  async saveLibrary(): Promise<void> {
    await this.store.saveLibrary(this.library);
  }
}

function checkName(name: string): string {
  const clean = name.trim().replace(/\s+/g, " ");
  if (!clean) throw new Error("A workspace needs a name");
  if (/[!'"]/.test(clean)) throw new Error("Workspace names can't contain ! ' or \"");
  if (clean.length > 40) throw new Error("Keep workspace names under 40 characters");
  return clean;
}
