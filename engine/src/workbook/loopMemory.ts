// Remembers each formula's last value between calculations, so loops can carry on from it
// (like Sheets' iterative calculation). E.g. Q16 = IT(IF(Q15=0, Q11, Q16)) follows Q11 while
// Q15 is 0 and holds its last value once Q15 becomes 1. Saved with the workspace.

import type { Scalar, Value } from "../values/valueTypes.ts";
import { toScalar } from "../coerce/toScalar.ts";

export class LoopMemory {
  private values = new Map<string, Value>();

  /** Starting values for the next calculation (a copy, so passes can't change it). */
  snapshot(): Map<string, Value> {
    return new Map(this.values);
  }

  /** Keeps the results of a finished calculation. */
  remember(results: Map<string, Value>): void {
    for (const [key, v] of results) this.values.set(key, v);
  }

  /** A cell's input changed: start its loop fresh. */
  forget(key: string): void {
    this.values.delete(key);
  }

  clear(): void {
    this.values.clear();
  }

  /** Plain values for saving (errors and empty results are left out). */
  toRecord(): Record<string, Scalar> | undefined {
    const out: Record<string, Scalar> = {};
    for (const [key, v] of this.values) {
      const s = toScalar(v);
      if (typeof s === "number" || typeof s === "string" || typeof s === "boolean") out[key] = s;
    }
    return Object.keys(out).length ? out : undefined;
  }

  load(record: Record<string, Scalar> | undefined): void {
    this.values = new Map(Object.entries(record ?? {}));
  }
}
