// IFERROR, IFNA: replace errors with a fallback value.

import type { FunctionSpec } from "../functionSpec.ts";
import type { Node } from "../../parser/astNodes.ts";
import type { CallContext } from "../functionSpec.ts";
import type { Value } from "../../values/valueTypes.ts";
import { ArrayValue } from "../../values/arrayValue.ts";
import { ErrorValue } from "../../values/errorValue.ts";
import { toScalar } from "../../coerce/toScalar.ts";

function catcher(name: string, matches: (e: ErrorValue) => boolean, description: string): FunctionSpec {
  return {
    name, description, syntax: `${name}(value, [value_if_error])`, minArgs: 1, maxArgs: 2,
    callLazy: (args: Node[], cc: CallContext): Value => {
      const v = cc.evaluate(args[0]);
      const fallback = () => (args[1] ? cc.evaluate(args[1]) : null);
      if (v instanceof ArrayValue) {
        let alt: Value | undefined;
        return v.map((x) => {
          if (!(x instanceof ErrorValue) || !matches(x)) return x;
          alt ??= fallback();
          return toScalar(alt);
        });
      }
      return v instanceof ErrorValue && matches(v) ? fallback() : v;
    },
  };
}

export const errorHandlingFunctions: FunctionSpec[] = [
  catcher("IFERROR", () => true, "Uses a fallback value if the first value is any error."),
  catcher("IFNA", (e) => e.code === "#N/A", "Uses a fallback value if the first value is #N/A."),
];
