// MAP(array1, [array2, ...], LAMBDA): runs the LAMBDA on each item (items line up across arrays).
// MAKEARRAY(rows, columns, LAMBDA(row, col, ...)): builds an array from row/column numbers.

import type { FunctionSpec } from "../functionSpec.ts";
import { ArrayValue } from "../../values/arrayValue.ts";
import { err, ErrorValue, firstError } from "../../values/errorValue.ts";
import { toArray } from "../../coerce/toArray.ts";
import { toScalar } from "../../coerce/toScalar.ts";
import { numArg } from "../helpers/readArgs.ts";
import { requireLambda } from "../helpers/requireLambda.ts";

export const mapFunctions: FunctionSpec[] = [
  {
    name: "MAP", syntax: "MAP(array1, [array2, ...], LAMBDA)",
    description: "Applies a LAMBDA to each item.", minArgs: 2, maxArgs: Infinity,
    call: (args, cc) => {
      const fn = requireLambda(args[args.length - 1], "MAP", args.length - 1);
      if (fn instanceof ErrorValue) return fn;
      const arrays: ArrayValue[] = [];
      for (const a of args.slice(0, -1)) {
        const arr = toArray(a);
        if (arr instanceof ErrorValue) return arr;
        arrays.push(arr);
      }
      const [first] = arrays;
      if (arrays.some((a) => a.height !== first.height || a.width !== first.width)) {
        return err("#VALUE!", "MAP arrays must all be the same size");
      }
      return first.map((_v, r, c) => toScalar(cc.apply(fn, arrays.map((a) => a.get(r, c)))));
    },
  },
  {
    name: "MAKEARRAY", syntax: "MAKEARRAY(rows, columns, LAMBDA(row, col, ...))",
    description: "Builds an array by calling a LAMBDA with each row and column number.", minArgs: 3, maxArgs: 3,
    call: ([rows, cols, f], cc) => {
      const r = numArg(rows), c = numArg(cols);
      const fn = requireLambda(f, "MAKEARRAY", 2);
      const bad = firstError(r, c, fn);
      if (bad) return bad;
      const h = Math.trunc(r as number), w = Math.trunc(c as number);
      if (h < 1 || w < 1) return err("#VALUE!", "MAKEARRAY rows and columns must be at least 1");
      return ArrayValue.fill(h, w, (i, j) => toScalar(cc.apply(fn as Exclude<typeof fn, ErrorValue>, [i + 1, j + 1])));
    },
  },
];
