// Gathers values for aggregate functions (SUM, MIN, AVERAGE...) the way Sheets does:
// inside ranges only real numbers count; values typed directly as arguments are converted.

import { ArrayValue } from "../../values/arrayValue.ts";
import { ErrorValue } from "../../values/errorValue.ts";
import { LambdaValue } from "../../values/lambdaValue.ts";
import { toNumber } from "../../coerce/toNumber.ts";
import type { Scalar, Value } from "../../values/valueTypes.ts";

export function collectNumbers(args: Value[]): number[] | ErrorValue {
  const out: number[] = [];
  for (const a of args) {
    if (a instanceof ArrayValue) {
      for (const v of a.flat()) {
        if (v instanceof ErrorValue) return v;
        if (typeof v === "number") out.push(v);
      }
    } else if (a !== null) {
      const n = toNumber(a);
      if (n instanceof ErrorValue) return n;
      out.push(n);
    }
  }
  return out;
}

/** Every scalar from every argument, flattened row by row. */
export function collectScalars(args: Value[]): Scalar[] {
  const out: Scalar[] = [];
  for (const a of args) {
    if (a instanceof ArrayValue) out.push(...a.flat());
    else if (!(a instanceof LambdaValue)) out.push(a);
  }
  return out;
}
