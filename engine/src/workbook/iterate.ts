// Iterative calculation: when formulas loop back on themselves (allowed by IT(...) or the
// workspace setting), recalculate the whole grid a few times. Each pass, a cell that is still being worked out reads its value from the
// pass before (on the first pass, its value from the last calculation, or 0). Stops at the iteration limit or once values settle.

import type { Workbook } from "./workbook.ts";
import type { Value } from "../values/valueTypes.ts";
import { Calculator } from "./calculator.ts";
import { toScalar } from "../coerce/toScalar.ts";
import { ErrorValue } from "../values/errorValue.ts";

/**
 * Runs the passes and returns the final values. `install` makes each pass the workbook's current
 * calculator while it runs. `start` is what loops read on the first pass (their last values).
 */
export function iterate(wb: Workbook, install: (calc: Calculator) => void, start: Map<string, Value> = new Map()): Map<string, Value> {
  const { threshold } = wb.iteration;
  let calc = new Calculator(wb, start);
  install(calc);
  let values = calc.computeAll();
  // The first pass finds the loops and how many passes they ask for.
  const passes = calc.passesWanted;
  for (let pass = 1; pass < passes && calc.hitCycle; pass++) {
    const next = new Calculator(wb, values);
    install(next);
    const nextValues = next.computeAll();
    const settled = hasSettled(values, nextValues, threshold);
    calc = next;
    values = nextValues;
    if (settled) break;
  }
  return values;
}

/** True when no cell changed by more than the threshold between two passes. */
export function hasSettled(before: Map<string, Value>, after: Map<string, Value>, threshold: number): boolean {
  for (const [key, v] of after) {
    const a = toScalar(before.get(key) ?? null);
    const b = toScalar(v);
    if (typeof a === "number" && typeof b === "number") {
      if (Math.abs(a - b) > threshold) return false;
    } else if (a instanceof ErrorValue && b instanceof ErrorValue) {
      if (a.code !== b.code) return false;
    } else if (a !== b) return false;
  }
  return true;
}
