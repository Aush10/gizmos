// Evaluates a binary operator, element-wise if either side is an array.

import { broadcast } from "./broadcast.ts";
import { applyOperator } from "./operators.ts";
import type { Value } from "../values/valueTypes.ts";

export function evalBinary(op: string, left: Value, right: Value): Value {
  return broadcast([left, right], ([a, b]) => applyOperator(op, a, b));
}
