// IT / ITERATE: marks a formula as allowed to loop back on itself (Gizmo extra, not in Sheets).
// =IT(C1+1) recalculates the loop 3 times; =IT(C1+1, 5) up to 5. The calculator does the looping
// (see workbook/iterate.ts); the function itself just returns its value.

import type { FunctionSpec } from "../functionSpec.ts";
import { err } from "../../values/errorValue.ts";
import { MAX_ITERATIONS } from "../../workbook/iterationSettings.ts";

function loopFunction(name: string): FunctionSpec {
  return {
    name, syntax: `${name}(formula, [times])`, minArgs: 1, maxArgs: 2,
    description: `Lets this formula refer to itself; recalculates the loop 3 times, or [times] (1 to ${MAX_ITERATIONS}).`,
    callLazy: (args, cc) => {
      const times = args[1];
      if (times && (times.kind !== "number" || !Number.isInteger(times.value) || times.value < 1 || times.value > MAX_ITERATIONS)) {
        return err("#VALUE!", `${name}: times must be a plain whole number from 1 to ${MAX_ITERATIONS}`);
      }
      return cc.evaluate(args[0]);
    },
  };
}

export const iterateFunctions: FunctionSpec[] = [loopFunction("IT"), loopFunction("ITERATE")];
