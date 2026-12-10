// ARRAYFORMULA, TRANSPOSE, FLATTEN
// Note: in Gizmo every formula already works on arrays, so ARRAYFORMULA just passes its value through.

import type { FunctionSpec } from "../functionSpec.ts";
import { ArrayValue } from "../../values/arrayValue.ts";
import { ErrorValue } from "../../values/errorValue.ts";
import { toArray } from "../../coerce/toArray.ts";
import { collectScalars } from "../helpers/collectValues.ts";

export const reshapeFunctions: FunctionSpec[] = [
  {
    name: "ARRAYFORMULA", syntax: "ARRAYFORMULA(formula)",
    description: "Kept for Sheets compatibility; Gizmo formulas already work on whole arrays.",
    minArgs: 1, maxArgs: 1,
    call: ([v]) => v,
  },
  {
    name: "TRANSPOSE", syntax: "TRANSPOSE(range)", description: "Swaps rows and columns.",
    minArgs: 1, maxArgs: 1,
    call: ([v]) => {
      const a = toArray(v);
      if (a instanceof ErrorValue) return a;
      return ArrayValue.fill(a.width, a.height, (r, c) => a.get(c, r));
    },
  },
  {
    name: "FLATTEN", syntax: "FLATTEN(range1, [range2, ...])", description: "Puts every value into one column.",
    minArgs: 1, maxArgs: Infinity,
    call: (args) => ArrayValue.column(collectScalars(args)),
  },
];
