// REDUCE(initial, array, LAMBDA(acc, value, ...)): folds an array into one value.
// SCAN(initial, array, LAMBDA(acc, value, ...)): same, but keeps every running result.

import type { FunctionSpec } from "../functionSpec.ts";
import type { Scalar, Value } from "../../values/valueTypes.ts";
import { ErrorValue } from "../../values/errorValue.ts";
import { toArray } from "../../coerce/toArray.ts";
import { toScalar } from "../../coerce/toScalar.ts";
import { requireLambda } from "../helpers/requireLambda.ts";

export const reduceFunctions: FunctionSpec[] = [
  {
    name: "REDUCE", syntax: "REDUCE(initial_value, array, LAMBDA(accumulator, current_value, ...))",
    description: "Combines all items into one result.", minArgs: 3, maxArgs: 3,
    call: ([init, array, f], cc) => {
      const fn = requireLambda(f, "REDUCE", 2);
      if (fn instanceof ErrorValue) return fn;
      const arr = toArray(array);
      if (arr instanceof ErrorValue) return arr;
      let acc: Value = init;
      for (const v of arr.flat()) acc = cc.apply(fn, [acc, v]);
      return acc;
    },
  },
  {
    name: "SCAN", syntax: "SCAN(initial_value, array, LAMBDA(accumulator, current_value, ...))",
    description: "Running results of combining items (like a running total).", minArgs: 3, maxArgs: 3,
    call: ([init, array, f], cc) => {
      const fn = requireLambda(f, "SCAN", 2);
      if (fn instanceof ErrorValue) return fn;
      const arr = toArray(array);
      if (arr instanceof ErrorValue) return arr;
      let acc: Value = init;
      return arr.map((v): Scalar => {
        acc = cc.apply(fn, [acc, v]);
        return toScalar(acc);
      });
    },
  },
];
