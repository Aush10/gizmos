// UPPER, LOWER, TRIM, VALUE

import type { FunctionSpec } from "../functionSpec.ts";
import { defineScalar } from "../helpers/defineScalar.ts";
import { textArg } from "../helpers/readArgs.ts";
import { toNumber } from "../../coerce/toNumber.ts";

function textOp(name: string, op: (s: string) => string, description: string): FunctionSpec {
  return defineScalar(
    { name, description, syntax: `${name}(text)`, minArgs: 1, maxArgs: 1 },
    ([t]) => {
      const s = textArg(t);
      return typeof s === "string" ? op(s) : s;
    },
  );
}

export const caseFunctions: FunctionSpec[] = [
  textOp("UPPER", (s) => s.toUpperCase(), "Text in capitals."),
  textOp("LOWER", (s) => s.toLowerCase(), "Text in lower case."),
  textOp("TRIM", (s) => s.trim().replace(/ +/g, " "), "Removes extra spaces."),
  defineScalar(
    { name: "VALUE", description: "Turns numeric text into a number.", syntax: "VALUE(text)", minArgs: 1, maxArgs: 1 },
    ([t]) => toNumber(t ?? null),
  ),
];
