// Works out cell values for one snapshot of a workbook. Results are cached until the workbook
// changes, and circular references are caught (or, with iterative calculation on, read from
// the previous pass; see iterate.ts). This is the EvalContext the evaluator talks to.

import type { Value } from "../values/valueTypes.ts";
import type { EvalContext } from "../evaluator/evalContext.ts";
import type { Workbook } from "./workbook.ts";
import { ArrayValue } from "../values/arrayValue.ts";
import { LambdaValue } from "../values/lambdaValue.ts";
import { err, ErrorValue } from "../values/errorValue.ts";
import { toScalar } from "../coerce/toScalar.ts";
import { toA1, parseA1 } from "../parser/cellAddress.ts";
import { evaluate } from "../evaluator/evaluate.ts";
import { checkSpill, spilledValueAt } from "./spill.ts";
import { resolveSpillConflict } from "./spillConflict.ts";
import { loopRequest } from "./loopRequest.ts";
import { noteSpillReach } from "./spillSize.ts";

export class Calculator implements EvalContext {
  wb: Workbook;
  callDepth = 0;
  /** The linked-sheets version this snapshot was built for (see sheetLinks.ts). */
  linkVersion: number;
  /** True once a formula looped back on itself during this pass (iterative calculation only). */
  hitCycle = false;
  /** How many passes the loops found so far ask for (from IT(..., n) or the workspace setting). */
  passesWanted = 1;
  /** Results from the previous iterative pass, read by formulas that loop back on themselves. */
  private previous: ReadonlyMap<string, Value> | null;
  private results = new Map<string, Value>();
  private inProgress = new Set<string>();
  /** Cells being worked out, outermost first (to find which cells form a loop). */
  private chain: string[] = [];
  private namesInProgress = new Set<string>();
  private finals = new Map<string, Value>();
  private checkingConflicts = new Set<string>();
  /** How big the grid would need to be to show every array result worked out so far (see spillSize.ts). */
  spillReach = { rows: 0, cols: 0 };

  constructor(wb: Workbook, previous: ReadonlyMap<string, Value> | null = null) {
    this.wb = wb;
    this.previous = previous;
    this.linkVersion = wb.links?.version ?? 0;
  }

  random(): number {
    return this.wb.random();
  }

  now(): Date {
    return this.wb.now();
  }

  /** The value a reference to this cell sees. */
  getCell(row: number, col: number, sheet?: string): Value {
    if (sheet) {
      const target = this.sheetCalculator(sheet);
      if (target !== this) return target instanceof ErrorValue ? target : target.getCell(row, col);
    }
    if (row >= this.wb.rows || col >= this.wb.cols) {
      return err("#REF!", `${toA1(row, col)} is outside the ${this.wb.rows}x${this.wb.cols} grid`);
    }
    const entry = this.wb.entryAt(row, col);
    if (entry?.kind === "value") return entry.value;
    if (entry?.kind === "config") return null; // counts as blank in formulas
    if (entry?.kind === "badFormula") return entry.error;
    if (entry?.kind === "formula") return toScalar(this.finalResultAt(row, col));
    return this.spillAt(row, col) ?? null;
  }

  getRange(r1: number, c1: number, r2: number, c2: number, sheet?: string): Value {
    if (sheet) {
      const target = this.sheetCalculator(sheet);
      if (target !== this) return target instanceof ErrorValue ? target : target.getRange(r1, c1, r2, c2);
    }
    if (r2 >= this.wb.rows || c2 >= this.wb.cols) {
      return err("#REF!", `${toA1(r1, c1)}:${toA1(r2, c2)} goes outside the ${this.wb.rows}x${this.wb.cols} grid`);
    }
    return ArrayValue.fill(r2 - r1 + 1, c2 - c1 + 1, (r, c) => toScalar(this.getCell(r1 + r, c1 + c)));
  }

  /** Full result of the formula in a cell (may be an array that spills). */
  resultAt(row: number, col: number): Value {
    const key = toA1(row, col);
    const cached = this.results.get(key);
    if (cached !== undefined) return cached;
    if (this.inProgress.has(key)) return this.loopValue(key);
    const entry = this.wb.entryAt(row, col);
    if (entry?.kind !== "formula") return null;

    this.inProgress.add(key);
    this.chain.push(key);
    let result: Value;
    try {
      result = evaluate(entry.ast, this);
    } finally {
      this.inProgress.delete(key);
      this.chain.pop();
    }
    if (result instanceof LambdaValue) result = err("#VALUE!", "A LAMBDA needs arguments, e.g. LAMBDA(x, x*2)(5)");
    noteSpillReach(this.spillReach, result, row, col);
    result = checkSpill(result, row, col, this.wb);
    this.results.set(key, result);
    return result;
  }

  /** A formula's result after checking its spill doesn't overlap an earlier formula's spill. */
  finalResultAt(row: number, col: number): Value {
    const key = toA1(row, col);
    const cached = this.finals.get(key);
    if (cached !== undefined) return cached;
    // Looping back into a cell still being worked out: don't cache the stand-in value.
    if (this.inProgress.has(key)) return this.loopValue(key);
    const raw = this.resultAt(row, col);
    // A conflict check that loops back to itself keeps the plain result (first one wins).
    if (this.checkingConflicts.has(key)) return raw;
    this.checkingConflicts.add(key);
    let result: Value;
    try {
      result = resolveSpillConflict(raw, row, col, {
        formulaCells: () => this.wb.formulaCells(),
        rawResult: (r, c) => this.resultAt(r, c),
      });
    } finally {
      this.checkingConflicts.delete(key);
    }
    this.finals.set(key, result);
    return result;
  }

  /** Every formula cell's final result, worked out now (used between iterative passes). */
  computeAll(): Map<string, Value> {
    const out = new Map<string, Value>();
    for (const f of this.wb.formulaCells()) out.set(toA1(f.row, f.col), this.finalResultAt(f.row, f.col));
    return out;
  }

  /** What a formula sees when it loops back to a cell still being worked out. */
  private loopValue(key: string): Value {
    const passes = this.loopPasses(key);
    if (passes === null) {
      return err("#REF!", `Circular dependency detected involving ${key}. To allow it, wrap the formula in IT(...) or turn on Iterative calc under the grid-size button`);
    }
    this.hitCycle = true;
    this.passesWanted = Math.max(this.passesWanted, passes);
    return this.previous?.get(key) ?? 0;
  }

  /** Passes a loop back to `key` may run: the most any IT(...) in the loop asks for, or the workspace setting. */
  private loopPasses(key: string): number | null {
    const loop = this.chain.slice(this.chain.indexOf(key));
    let passes: number | null = this.wb.iteration.enabled ? this.wb.iteration.maxIterations : null;
    for (const cell of loop) {
      const entry = this.wb.entryAt(...rowCol(cell));
      const wanted = entry?.kind === "formula" ? loopRequest(entry.ast) : null;
      if (wanted !== null) passes = Math.max(passes ?? 0, wanted);
    }
    return passes;
  }

  /** Value spilled into an empty cell by a formula above/left of it, if any. */
  spillAt(row: number, col: number): Value | undefined {
    for (const f of this.wb.formulaCells()) {
      if (f.row > row || f.col > col || (f.row === row && f.col === col)) continue;
      const v = spilledValueAt(this.finalResultAt(f.row, f.col), f.row, f.col, row, col);
      if (v !== undefined) return v;
    }
    return undefined;
  }

  /** The calculator for another linked sheet (or this one if the name is our own). */
  private sheetCalculator(name: string): Calculator | ErrorValue {
    if (name.toUpperCase() === this.wb.name.toUpperCase()) return this;
    const other = this.wb.links?.get(name);
    return other ? other.calculator() : err("#REF!", `Unresolved sheet name '${name}'`);
  }

  resolveName(name: string): Value | undefined {
    const range = this.wb.namedRanges.get(name);
    if (range) {
      const key = range.name.toUpperCase();
      if (this.namesInProgress.has(key)) return err("#REF!", `Named range ${range.name} refers to itself`);
      this.namesInProgress.add(key);
      try {
        return evaluate(range.ast, this);
      } finally {
        this.namesInProgress.delete(key);
      }
    }
    return this.wb.namedFunctions.toLambda(name) ?? this.wb.library?.toLambda(name);
  }
}

function rowCol(key: string): [number, number] {
  const p = parseA1(key)!;
  return [p.row, p.col];
}
