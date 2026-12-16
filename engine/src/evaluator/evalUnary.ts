// Evaluates unary minus/plus and the postfix percent sign.

import { broadcast } from "./broadcast.ts";
import { toNumber } from "../coerce/toNumber.ts";
import type { Value } from "../values/valueTypes.ts";

export function evalUnary(op: string, v: Value): Value {
  return broadcast([v], ([x]) => {
    const n = toNumber(x);
    if (typeof n !== "number") return n;
    return op === "-" ? -n : n;
  });
}

export function evalPercent(v: Value): Value {
  return broadcast([v], ([x]) => {
    const n = toNumber(x);
    return typeof n === "number" ? n / 100 : n;
  });
}
