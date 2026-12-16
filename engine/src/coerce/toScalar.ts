// Collapses any value to one scalar: arrays give their top-left cell.

import { ArrayValue } from "../values/arrayValue.ts";
import { LambdaValue } from "../values/lambdaValue.ts";
import { err } from "../values/errorValue.ts";
import type { Scalar, Value } from "../values/valueTypes.ts";

export function toScalar(v: Value): Scalar {
  if (v instanceof ArrayValue) return v.get(0, 0);
  if (v instanceof LambdaValue) return err("#VALUE!", "A LAMBDA must be called with arguments");
  return v;
}
