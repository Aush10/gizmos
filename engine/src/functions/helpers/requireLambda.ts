// Checks that an argument is a LAMBDA (or named function) and explains if not.

import { LambdaValue } from "../../values/lambdaValue.ts";
import { err, ErrorValue } from "../../values/errorValue.ts";
import type { Value } from "../../values/valueTypes.ts";

export function requireLambda(v: Value, fnName: string, params: number): LambdaValue | ErrorValue {
  if (v instanceof ErrorValue) return v;
  if (!(v instanceof LambdaValue)) {
    return err("#VALUE!", `The last argument of ${fnName} must be a LAMBDA`);
  }
  if (v.params.length !== params) {
    return err("#N/A", `The LAMBDA in ${fnName} must take ${params} parameter(s), but takes ${v.params.length}`);
  }
  return v;
}
