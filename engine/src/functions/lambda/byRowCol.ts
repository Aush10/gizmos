// BYROW(array, LAMBDA(row, ...)) and BYCOL(array, LAMBDA(column, ...)): one result per row or column.

import type { FunctionSpec } from "../functionSpec.ts";
import { ArrayValue } from "../../values/arrayValue.ts";
import { ErrorValue } from "../../values/errorValue.ts";
import { toArray } from "../../coerce/toArray.ts";
import { toScalar } from "../../coerce/toScalar.ts";
import { requireLambda } from "../helpers/requireLambda.ts";

function byLine(name: "BYROW" | "BYCOL"): FunctionSpec {
  const rows = name === "BYROW";
  return {
    name, syntax: `${name}(array, LAMBDA(${rows ? "row" : "column"}, ...))`,
    description: rows ? "Applies a LAMBDA to each row." : "Applies a LAMBDA to each column.",
    minArgs: 2, maxArgs: 2,
    call: ([array, f], cc) => {
      const fn = requireLambda(f, name, 1);
      if (fn instanceof ErrorValue) return fn;
      const arr = toArray(array);
      if (arr instanceof ErrorValue) return arr;
      if (rows) {
        return ArrayValue.column(arr.rows.map((_r, i) => toScalar(cc.apply(fn, [arr.getRow(i)]))));
      }
      return ArrayValue.row(arr.rows[0].map((_c, j) => toScalar(cc.apply(fn, [arr.getColumn(j)]))));
    },
  };
}

export const byLineFunctions: FunctionSpec[] = [byLine("BYROW"), byLine("BYCOL")];
