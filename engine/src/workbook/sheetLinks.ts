// Lets open workspaces reference each other, e.g. =Budget!B2 or ='My Sheet'!A1:A5.
// Any change in any linked sheet bumps `version`, so every sheet recalculates.

import type { Workbook } from "./workbook.ts";

export class SheetLinks {
  version = 0;
  private sheets = new Map<string, Workbook>();

  add(wb: Workbook): void {
    const key = wb.name.toUpperCase();
    const existing = this.sheets.get(key);
    if (existing && existing !== wb) throw new Error(`A sheet called "${wb.name}" is already open`);
    this.sheets.set(key, wb);
    wb.links = this;
    this.bump();
  }

  remove(name: string): void {
    const wb = this.get(name);
    if (!wb) return;
    this.sheets.delete(name.toUpperCase());
    wb.links = null;
    this.bump();
  }

  get(name: string): Workbook | undefined {
    return this.sheets.get(name.toUpperCase());
  }

  list(): Workbook[] {
    return [...this.sheets.values()].sort((a, b) => a.name.localeCompare(b.name));
  }

  rename(wb: Workbook, newName: string): void {
    const clash = this.get(newName);
    if (clash && clash !== wb) throw new Error(`A sheet called "${newName}" is already open`);
    this.sheets.delete(wb.name.toUpperCase());
    wb.name = newName;
    this.sheets.set(newName.toUpperCase(), wb);
    this.bump();
  }

  bump(): void {
    this.version++;
  }
}
