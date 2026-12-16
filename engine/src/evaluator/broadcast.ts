// Runs a scalar operation over arrays element by element (like ARRAYFORMULA).
// A single row or column stretches to match; mismatched sizes give #N/A in the gaps.

import { ArrayValue } from "../values/arrayValue.ts";
import { err } from "../values/errorValue.ts";
import { toScalar } from "../coerce/toScalar.ts";
import type { Scalar, Value } from "../values/valueTypes.ts";

export function broadcast(args: Value[], fn: (scalars: Scalar[]) => Value): Value {
  const arrays = args.filter((a): a is ArrayValue => a instanceof ArrayValue);
  if (arrays.length === 0) return fn(args.map(toScalar));
  if (arrays.every((a) => a.height === 1 && a.width === 1)) {
    return fn(args.map(toScalar));
  }
  const h = Math.max(...arrays.map((a) => a.height));
  const w = Math.max(...arrays.map((a) => a.width));
  return ArrayValue.fill(h, w, (r, c) =>
    toScalar(fn(args.map((a) => elementAt(a, r, c)))),
  );
}

function elementAt(v: Value, r: number, c: number): Scalar {
  if (!(v instanceof ArrayValue)) return toScalar(v);
  const rr = v.height === 1 ? 0 : r;
  const cc = v.width === 1 ? 0 : c;
  if (rr >= v.height || cc >= v.width) return err("#N/A", "Array sizes don't match");
  return v.get(rr, cc);
}
