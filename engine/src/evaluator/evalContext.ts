// What the evaluator needs from the outside world (the workbook supplies this).

import type { Value } from "../values/valueTypes.ts";

export interface EvalContext {
  /** Value of one cell (zero-based), optionally on another sheet. */
  getCell(row: number, col: number, sheet?: string): Value;
  /** Values of a rectangular block of cells, optionally on another sheet. */
  getRange(r1: number, c1: number, r2: number, c2: number, sheet?: string): Value;
  /** Named range or named function, or undefined if the name isn't defined. */
  resolveName(name: string): Value | undefined;
  /** Random number in [0, 1). Swappable so tests can be repeatable. */
  random(): number;
  /** The current time. Swappable so tests can fix "today". */
  now(): Date;
  /** Current LAMBDA nesting depth, used to stop runaway recursion. */
  callDepth: number;
}
