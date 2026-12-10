// Treats any value as an array (scalars become 1x1).

import { ArrayValue } from "../values/arrayValue.ts";
import { LambdaValue } from "../values/lambdaValue.ts";
import { err, ErrorValue } from "../values/errorValue.ts";
import type { Value } from "../values/valueTypes.ts";

export function toArray(v: Value): ArrayValue | ErrorValue {
  if (v instanceof ArrayValue) return v;
  if (v instanceof LambdaValue) return err("#VALUE!", "Expected a range or array, got a LAMBDA");
  return new ArrayValue([[v]]);
}
