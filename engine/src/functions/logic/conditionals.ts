// IF, IFS. Lazy: only the branch that's needed is calculated
// (unless the condition is an array, then both branches are used element by element).

import type { FunctionSpec } from "../functionSpec.ts";
import { ArrayValue } from "../../values/arrayValue.ts";
import { err, ErrorValue } from "../../values/errorValue.ts";
import { toBool } from "../../coerce/toBool.ts";
import { broadcast } from "../../evaluator/broadcast.ts";

export const conditionalFunctions: FunctionSpec[] = [
  {
    name: "IF", syntax: "IF(condition, value_if_true, [value_if_false])",
    description: "Picks a value depending on a condition.", minArgs: 2, maxArgs: 3,
    callLazy: (args, cc) => {
      const cond = cc.evaluate(args[0]);
      const whenFalse = () => (args[2] ? cc.evaluate(args[2]) : false);
      if (cond instanceof ArrayValue) {
        return broadcast([cond, cc.evaluate(args[1]), whenFalse()], ([c, t, f]) => {
          const b = toBool(c);
          return b instanceof ErrorValue ? b : b ? t : f;
        });
      }
      const b = toBool(cond);
      if (b instanceof ErrorValue) return b;
      return b ? cc.evaluate(args[1]) : whenFalse();
    },
  },
  {
    name: "IFS", syntax: "IFS(condition1, value1, [condition2, value2, ...])",
    description: "Returns the value for the first condition that is TRUE.", minArgs: 2, maxArgs: Infinity,
    callLazy: (args, cc) => {
      if (args.length % 2 !== 0) return err("#N/A", "IFS needs condition/value pairs");
      for (let i = 0; i < args.length; i += 2) {
        const b = toBool(cc.evaluate(args[i]));
        if (b instanceof ErrorValue) return b;
        if (b) return cc.evaluate(args[i + 1]);
      }
      return err("#N/A", "No IFS condition was TRUE");
    },
  },
];
