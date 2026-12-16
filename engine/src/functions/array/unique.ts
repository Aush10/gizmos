// UNIQUE(range, [by_column], [exactly_once]): removes duplicate rows (or columns).

import type { FunctionSpec } from "../functionSpec.ts";
import type { Scalar } from "../../values/valueTypes.ts";
import { ArrayValue } from "../../values/arrayValue.ts";
import { ErrorValue, firstError } from "../../values/errorValue.ts";
import { toArray } from "../../coerce/toArray.ts";
import { boolArg } from "../helpers/readArgs.ts";

const keyOf = (line: Scalar[]) =>
  JSON.stringify(line.map((v) => (v instanceof ErrorValue ? `#${v.code}` : [typeof v, v])));

export const uniqueFunctions: FunctionSpec[] = [
  {
    name: "UNIQUE", syntax: "UNIQUE(range, [by_column], [exactly_once])",
    description: "Removes duplicates. exactly_once=TRUE keeps only items that appear once.",
    minArgs: 1, maxArgs: 3,
    call: ([range, byCol, once]) => {
      const a = toArray(range), bc = boolArg(byCol), eo = boolArg(once);
      const bad = firstError(a, bc, eo);
      if (bad) return bad;
      const arr = a as ArrayValue;
      const lines = bc ? arr.rows[0].map((_, c) => arr.getColumn(c).flat()) : arr.rows;
      const counts = new Map<string, number>();
      for (const l of lines) counts.set(keyOf(l), (counts.get(keyOf(l)) ?? 0) + 1);
      const seen = new Set<string>();
      const kept = lines.filter((l) => {
        const k = keyOf(l);
        if (seen.has(k) || (eo && counts.get(k)! > 1)) return false;
        seen.add(k);
        return true;
      });
      if (kept.length === 0) return new ArrayValue([[null]]);
      const result = new ArrayValue(kept.map((l) => l.slice()));
      return bc ? ArrayValue.fill(result.width, result.height, (r, c) => result.get(c, r)) : result;
    },
  },
];
