// A workspace: a small grid of cells plus its named ranges and named functions.
// Any change clears the calculation cache, so values are always current.

import type { Scalar, Value } from "../values/valueTypes.ts";
import { parseA1, toA1 } from "../parser/cellAddress.ts";
import { parseFormula } from "../parser/parseFormula.ts";
import { evaluate } from "../evaluator/evaluate.ts";
import { toScalar } from "../coerce/toScalar.ts";
import { ErrorValue } from "../values/errorValue.ts";
import { MAX_ROWS, MAX_COLS } from "./gridLimits.ts";
import { parseCellInput, type CellEntry, type ConfigEntry } from "./cellInput.ts";
import { NamedRangeTable } from "./namedRanges.ts";
import { NamedFunctionTable } from "./namedFunctions.ts";
import { Calculator } from "./calculator.ts";
import { iterate } from "./iterate.ts";
import { loopRequest } from "./loopRequest.ts";
import { checkIteration, defaultIteration, type IterationSettings } from "./iterationSettings.ts";
import { buildGridView, type CellView } from "./gridView.ts";
import type { SheetLinks } from "./sheetLinks.ts";
import { ExtrasTable } from "../extras/extrasTable.ts";
import { ConditionalFormatList } from "../extras/conditionalFormats.ts";
import { checkAgainstRule } from "../extras/validation.ts";
import { gridConfig } from "../config/gridConfig.ts";
import { displayCell } from "../format/displayCell.ts";
import "../functions/allFunctions.ts";

export { MAX_ROWS, MAX_COLS };

export class Workbook {
  name: string;
  rows: number;
  cols: number;
  namedRanges = new NamedRangeTable();
  namedFunctions = new NamedFunctionTable();
  /** Other open sheets this one can reference as Name!A1 (set by SheetLinks.add). */
  links: SheetLinks | null = null;
  /** Shared named functions available in every workspace. */
  library: NamedFunctionTable | null;
  /** Random source; replace in tests for repeatable results. */
  random: () => number = Math.random;
  /** Clock for TODAY/NOW; replace in tests. */
  now: () => Date = () => new Date();
  /** Number formats, checkboxes and dropdowns (see extras/). */
  extras = new ExtrasTable(() => this.changed());
  /** Conditional formatting rules (first match wins). */
  conditionalFormats = new ConditionalFormatList(() => this.changed());
  /** Iterative calculation (off by default: loops show #REF!). Change with setIteration. */
  iteration: IterationSettings = defaultIteration();
  private cells = new Map<string, CellEntry>();
  private calc: Calculator | null = null;

  constructor(name = "Untitled", rows = 5, cols = 5, library: NamedFunctionTable | null = null) {
    checkSize(rows, cols);
    this.name = name;
    this.rows = rows;
    this.cols = cols;
    this.library = library;
  }

  // ---- cells ----

  /** Puts what the user typed into a cell. Throws if a strict dropdown rule doesn't allow it. */
  setCell(address: string, raw: string, opts: { skipValidation?: boolean } = {}): void {
    const p = this.locate(address);
    const rule = this.extras.get(p.row, p.col)?.validation;
    if (rule?.strict && !opts.skipValidation) {
      const why = checkAgainstRule(rule, raw, this);
      if (why) throw new Error(why);
    }
    const entry = parseCellInput(raw);
    const key = toA1(p.row, p.col);
    if (entry) this.cells.set(key, entry);
    else this.cells.delete(key);
    this.changed();
  }

  clearCell(address: string): void {
    this.setCell(address, "");
  }

  getInput(address: string): string {
    const p = this.locate(address);
    return this.entryAt(p.row, p.col)?.raw ?? "";
  }

  /** The scalar shown in a cell (for a spilling formula, its top-left value). */
  getValue(address: string): Scalar {
    const p = this.locate(address);
    return this.valueAt(p.row, p.col);
  }

  /** A formula's full result, including the whole array if it spills. */
  getResult(address: string): Value {
    const p = this.locate(address);
    const entry = this.entryAt(p.row, p.col);
    return entry?.kind === "formula" ? this.calculator().finalResultAt(p.row, p.col) : this.valueAt(p.row, p.col);
  }

  getDisplay(address: string): string {
    const p = this.locate(address);
    return this.displayAt(p.row, p.col);
  }

  /** Cell text as shown, using the cell's number format if it has one. */
  displayAt(row: number, col: number): string {
    const entry = this.entryAt(row, col);
    if (entry?.kind === "config") return entry.raw; // it has no value, so show what was typed
    return displayCell(this.valueAt(row, col), entry?.format ?? null, this.extras.get(row, col)?.numberFormat);
  }

  /** Why a cell shows an error (or a configuration cell isn't working), or null. */
  explain(address: string): string | null {
    const p = this.locate(address);
    if (this.entryAt(p.row, p.col)?.kind === "config") return gridConfig(this).problems.get(toA1(p.row, p.col)) ?? null;
    const v = this.getValue(address);
    return v instanceof ErrorValue ? v.message || v.code : null;
  }

  /** Calculate a formula without putting it in a cell (a quick-calc bar). */
  evaluateFormula(text: string): Value {
    return evaluate(parseFormula(text), this.calculator());
  }

  /** Re-roll RAND, RANDBETWEEN and RANDARRAY. */
  recalculate(): void {
    this.changed();
  }

  grid(): CellView[][] {
    return buildGridView(this);
  }

  /** All cells with content: address -> what was typed. */
  inputs(): Record<string, string> {
    return Object.fromEntries([...this.cells].map(([k, e]) => [k, e.raw]));
  }

  // ---- grid size ----

  /** Changes the grid size. Refuses to cut off cells that have content. */
  resize(rows: number, cols: number): void {
    checkSize(rows, cols);
    const lost = [...this.cells.keys()].filter((k) => {
      const p = parseA1(k)!;
      return p.row >= rows || p.col >= cols;
    });
    if (lost.length) throw new Error(`Resizing would remove cells with content: ${lost.join(", ")}`);
    this.rows = rows;
    this.cols = cols;
    this.extras.trim(rows, cols);
    this.changed();
  }

  // ---- iterative calculation ----

  /** Turns iterative calculation on/off or changes its limit, e.g. { enabled: true, maxIterations: 3 }. */
  setIteration(settings: Partial<IterationSettings>): void {
    this.iteration = checkIteration({ ...this.iteration, ...settings });
    this.changed();
  }

  // ---- names ----

  defineNamedRange(name: string, refersTo: string, description = ""): void {
    if (this.namedFunctions.has(name)) throw new Error(`"${name}" is already a named function`);
    this.namedRanges.define(name, refersTo, description);
    this.changed();
  }

  removeNamedRange(name: string): boolean {
    const ok = this.namedRanges.remove(name);
    this.changed();
    return ok;
  }

  defineNamedFunction(name: string, params: string[], body: string, description = ""): void {
    if (this.namedRanges.has(name)) throw new Error(`"${name}" is already a named range`);
    this.namedFunctions.define(name, params, body, description);
    this.changed();
  }

  removeNamedFunction(name: string): boolean {
    const ok = this.namedFunctions.remove(name);
    this.changed();
    return ok;
  }

  // ---- used by the calculator and grid view ----

  entryAt(row: number, col: number): CellEntry | undefined {
    return this.cells.get(toA1(row, col));
  }

  hasContent(row: number, col: number): boolean {
    return this.cells.has(toA1(row, col));
  }

  valueAt(row: number, col: number): Scalar {
    return toScalar(this.calculator().getCell(row, col));
  }

  /** Formula cells in reading order (row by row). */
  formulaCells(): { row: number; col: number }[] {
    const out: { row: number; col: number }[] = [];
    for (const [k, e] of this.cells) if (e.kind === "formula") out.push(parseA1(k)!);
    return out.sort((a, b) => a.row - b.row || a.col - b.col);
  }

  /** Configuration cells (starting with ^^) in reading order. */
  configCells(): { row: number; col: number; entry: ConfigEntry }[] {
    const out: { row: number; col: number; entry: ConfigEntry }[] = [];
    for (const [k, entry] of this.cells) if (entry.kind === "config") out.push({ ...parseA1(k)!, entry });
    return out.sort((a, b) => a.row - b.row || a.col - b.col);
  }

  /** Current calculation snapshot; rebuilt after any change here or in a linked sheet. */
  calculator(): Calculator {
    if (!this.calc || this.calc.linkVersion !== (this.links?.version ?? 0)) {
      if (this.iteration.enabled || this.hasLoopRequest()) iterate(this, (c) => (this.calc = c));
      else this.calc = new Calculator(this);
    }
    return this.calc!;
  }

  /** True if any formula is wrapped in IT(...) / ITERATE(...), so loops may need extra passes. */
  private hasLoopRequest(): boolean {
    for (const e of this.cells.values()) if (e.kind === "formula" && loopRequest(e.ast) !== null) return true;
    return false;
  }

  /** Renames the workspace (and updates how other sheets refer to it). */
  rename(newName: string): void {
    if (this.links) this.links.rename(this, newName);
    else this.name = newName;
    this.changed();
  }

  private changed(): void {
    this.calc = null;
    this.links?.bump();
  }

  private locate(address: string) {
    const p = parseA1(address.trim());
    if (!p) throw new Error(`"${address}" is not a cell address`);
    if (p.row >= this.rows || p.col >= this.cols) {
      throw new Error(`${address.toUpperCase()} is outside the ${this.rows}x${this.cols} grid`);
    }
    return p;
  }
}

function checkSize(rows: number, cols: number): void {
  if (!Number.isInteger(rows) || rows < 1 || rows > MAX_ROWS) throw new Error(`Rows must be 1 to ${MAX_ROWS}`);
  if (!Number.isInteger(cols) || cols < 1 || cols > MAX_COLS) throw new Error(`Columns must be 1 to ${MAX_COLS}`);
}
