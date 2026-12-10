// Builds a function that works on single values and automatically
// repeats over arrays (so ROUND(A1:A3) gives three results).
// Errors in any argument are passed straight through unless passErrors is set.

import type { FunctionSpec, CallContext } from "../functionSpec.ts";
import type { Scalar, Value } from "../../values/valueTypes.ts";
import { broadcast } from "../../evaluator/broadcast.ts";
import { firstError } from "../../values/errorValue.ts";

type Meta = Omit<FunctionSpec, "call" | "callLazy">;
type Impl = (args: (Scalar | undefined)[], cc: CallContext) => Value;

export function defineScalar(meta: Meta, impl: Impl, opts: { passErrors?: boolean } = {}): FunctionSpec {
  return {
    ...meta,
    call: (args, cc) =>
      broadcast(args, (scalars) => {
        if (!opts.passErrors) {
          const e = firstError(...scalars);
          if (e) return e;
        }
        return impl(scalars, cc);
      }),
  };
}
