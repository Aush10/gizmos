// The extras (number format, checkbox, validation) of every cell in a workspace.

import type { CellExtras } from "./cellExtras.ts";
import { isEmptyExtras } from "./cellExtras.ts";
import { toA1, parseA1 } from "../parser/cellAddress.ts";
import { parseBlock } from "../edits/cellBlock.ts";

export class ExtrasTable {
  private cells = new Map<string, CellExtras>();
  private onChange: () => void;

  constructor(onChange: () => void = () => {}) {
    this.onChange = onChange;
  }

  get(row: number, col: number): CellExtras | undefined {
    return this.cells.get(toA1(row, col));
  }

  /** Merges `patch` into every cell of `range` ("A1:B3"). A field set to undefined is removed. */
  apply(range: string, patch: Partial<CellExtras>): void {
    const b = parseBlock(range);
    for (let r = b.r1; r <= b.r2; r++) for (let c = b.c1; c <= b.c2; c++) this.put(r, c, { ...this.get(r, c), ...patch });
    this.onChange();
  }

  /** Replaces a cell's extras outright (used by paste, autofill and loading). */
  set(row: number, col: number, extras: CellExtras | undefined): void {
    this.put(row, col, extras ?? {});
    this.onChange();
  }

  clear(range: string): void {
    const b = parseBlock(range);
    for (let r = b.r1; r <= b.r2; r++) for (let c = b.c1; c <= b.c2; c++) this.cells.delete(toA1(r, c));
    this.onChange();
  }

  clearAll(): void {
    this.cells.clear();
    this.onChange();
  }

  /** Drops extras outside a new grid size. */
  trim(rows: number, cols: number): void {
    for (const k of [...this.cells.keys()]) {
      const p = parseA1(k)!;
      if (p.row >= rows || p.col >= cols) this.cells.delete(k);
    }
  }

  /** Address -> extras, for saving. */
  toRecord(): Record<string, CellExtras> {
    return Object.fromEntries([...this.cells].sort(([a], [b]) => a.localeCompare(b)));
  }

  private put(row: number, col: number, e: CellExtras): void {
    const clean = Object.fromEntries(Object.entries(e).filter(([, v]) => v !== undefined)) as CellExtras;
    if (isEmptyExtras(clean)) this.cells.delete(toA1(row, col));
    else this.cells.set(toA1(row, col), clean);
  }
}
