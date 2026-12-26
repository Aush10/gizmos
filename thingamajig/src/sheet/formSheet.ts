// The four columns as a small spreadsheet with its own maths: A = field, B = what it's for, C = fill with, D = in it now.
// Works with no Gizmo at all; when Gizmo is linked, its workspaces are extra sheets formulas can use.

import { SheetLinks, Workbook, ErrorValue } from "../engine.ts";
import type { SharedCells } from "../gizmo/cellsTypes.ts";
import { gizmoSheets } from "../gizmo/gizmoSheets.ts";
import { NOT_LINKED, readGizmoCell } from "../gizmo/readGizmoCell.ts";
import { readReference } from "./readReference.ts";
import { asValue, isCode } from "./asValue.ts";
import { problem, type Resolved } from "./resolved.ts";

export interface FormRow { selector: string; purpose: string; entry: string; current: string }

const FILL_COLUMN = 2;

export class FormSheet {
  private rows: FormRow[];
  private gizmo: SharedCells | null;
  private sheet: Workbook;

  constructor(rows: FormRow[], gizmo: SharedCells | null) {
    this.rows = rows;
    this.gizmo = gizmo;
    this.sheet = new Workbook("(this form)", 1, 4);
    this.sheet.rows = Math.max(rows.length, 1); // forms can be longer than Gizmo's 50-row grids
    const links = new SheetLinks();
    links.add(this.sheet);
    if (gizmo) for (const s of gizmoSheets(gizmo)) links.add(s);
    rows.forEach((row, i) => {
      this.sheet.setValue(`A${i + 1}`, row.selector);
      this.sheet.setValue(`B${i + 1}`, row.purpose);
      if (isCode(row.entry)) this.sheet.setValue(`C${i + 1}`, row.entry);
      else this.sheet.setCell(`C${i + 1}`, row.entry);
      this.sheet.setValue(`D${i + 1}`, asValue(row.current)); // never run as a formula: it comes from the web page
    });
  }

  /** What will go into this row's field. */
  resolve(index: number): Resolved {
    const { entry } = this.rows[index];
    if (entry.startsWith("'=")) return { kind: "value", value: entry.slice(1), calculated: false };
    if (entry !== "" && !entry.startsWith("=")) return { kind: "value", value: entry, calculated: false };
    return this.plainReference(entry) ?? this.worked(index);
  }

  /** A lone reference copies the text exactly, so 007 stays 007. */
  private plainReference(entry: string, seen: string[] = []): Resolved | null {
    const ref = readReference(entry);
    if (!ref) return null;
    if (ref.workspace !== null) return readGizmoCell(ref.workspace, ref.address, this.gizmo);
    const column = ref.address[0];
    if (/^[AB]\d/.test(ref.address)) {
      return problem(`Column ${column} here is only a description. For a Gizmo cell, type =Gizmo!${ref.address}`);
    }
    const row = this.rows[Number(ref.address.slice(1)) - 1];
    if (!row || !/^[CD]\d/.test(ref.address)) return null;
    const text = column === "D" ? row.current : row.entry;
    if (column === "C" && /^=/.test(text) && !seen.includes(ref.address)) return this.plainReference(text, [...seen, ref.address]);
    if (column === "C" && (text === "" || /^'?=/.test(text))) return null; // worked out by the engine
    return text === "" ? problem(`${ref.address} is empty.`) : { kind: "value", value: text, calculated: true };
  }

  private worked(index: number): Resolved {
    const value = this.sheet.valueAt(index, FILL_COLUMN);
    if (value instanceof ErrorValue) {
      return problem(this.explain(value));
    }
    const text = this.sheet.displayAt(index, FILL_COLUMN);
    return text === "" ? { kind: "blank" } : { kind: "value", value: text, calculated: true };
  }

  /** The engine's own reasons talk about Gizmo's grid, so say the common ones in this window's terms. */
  private explain(error: ErrorValue): string {
    if (!this.gizmo && error.message.startsWith("Unresolved sheet name")) return NOT_LINKED;
    if (error.message.startsWith("Circular dependency")) return "This formula loops back to itself.";
    if (error.message.includes("doesn't fit in the grid")) return "This list needs more rows below it.";
    return error.message || error.code;
  }
}
