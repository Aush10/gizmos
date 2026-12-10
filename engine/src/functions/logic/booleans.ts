// AND, OR, XOR, NOR, XNOR, NOT

import type { FunctionSpec } from "../functionSpec.ts";
import { defineScalar } from "../helpers/defineScalar.ts";
import { collectScalars } from "../helpers/collectValues.ts";
import { toBool } from "../../coerce/toBool.ts";
import { ErrorValue } from "../../values/errorValue.ts";
import type { Value } from "../../values/valueTypes.ts";

/** Reads every argument as TRUE/FALSE (empty cells are skipped) and combines them with `decide`. */
function combine(name: string, decide: (trueCount: number, total: number) => boolean, description: string): FunctionSpec {
  return {
    name, description, syntax: `${name}(value1, [value2, ...])`, minArgs: 1, maxArgs: Infinity,
    call: (args: Value[]) => {
      let trues = 0, total = 0;
      for (const v of collectScalars(args)) {
        if (v === null) continue;
        const b = toBool(v);
        if (b instanceof ErrorValue) return b;
        total++;
        if (b) trues++;
      }
      return decide(trues, total);
    },
  };
}

export const booleanFunctions: FunctionSpec[] = [
  combine("AND", (t, n) => t === n, "TRUE if every value is TRUE."),
  combine("OR", (t) => t > 0, "TRUE if any value is TRUE."),
  combine("XOR", (t) => t % 2 === 1, "TRUE if an odd number of values are TRUE."),
  combine("NOR", (t) => t === 0, "TRUE if no value is TRUE (not in Sheets; same as NOT(OR(...)))."),
  combine("XNOR", (t) => t % 2 === 0, "TRUE if an even number of values are TRUE (not in Sheets; same as NOT(XOR(...)))."),
  defineScalar(
    { name: "NOT", description: "Flips TRUE and FALSE.", syntax: "NOT(value)", minArgs: 1, maxArgs: 1 },
    ([v]) => {
      const b = toBool(v ?? null);
      return b instanceof ErrorValue ? b : !b;
    },
  ),
];
