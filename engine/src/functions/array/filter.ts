// FILTER(range, condition1, [condition2, ...]): keeps the rows (or columns) where every condition is TRUE.

import type { FunctionSpec } from "../functionSpec.ts";
import { ArrayValue } from "../../values/arrayValue.ts";
import { err, ErrorValue } from "../../values/errorValue.ts";
import { toArray } from "../../coerce/toArray.ts";
import { toBool } from "../../coerce/toBool.ts";

export const filterFunctions: FunctionSpec[] = [
  {
    name: "FILTER", syntax: "FILTER(range, condition1, [condition2, ...])",
    description: "Keeps only the rows or columns that meet the conditions.",
    minArgs: 2, maxArgs: Infinity,
    call: ([range, ...conds]) => {
      const data = toArray(range);
      if (data instanceof ErrorValue) return data;
      const tests: ArrayValue[] = [];
      for (const c of conds) {
        const a = toArray(c);
        if (a instanceof ErrorValue) return a;
        tests.push(a);
      }
      const byRow = tests.every((t) => t.width === 1 && t.height === data.height);
      const byCol = !byRow && tests.every((t) => t.height === 1 && t.width === data.width);
      if (!byRow && !byCol) return err("#VALUE!", "FILTER conditions must be one column as tall as the range, or one row as wide");
      const n = byRow ? data.height : data.width;
      const keep: number[] = [];
      for (let i = 0; i < n; i++) {
        let ok = true;
        for (const t of tests) {
          const b = toBool(byRow ? t.get(i, 0) : t.get(0, i));
          if (b instanceof ErrorValue) return b;
          if (!b) { ok = false; break; }
        }
        if (ok) keep.push(i);
      }
      if (keep.length === 0) return err("#N/A", "FILTER found no matches");
      return byRow
        ? new ArrayValue(keep.map((i) => data.rows[i].slice()))
        : new ArrayValue(data.rows.map((row) => keep.map((i) => row[i])));
    },
  },
];
