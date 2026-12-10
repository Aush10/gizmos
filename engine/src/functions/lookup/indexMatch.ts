// INDEX (pick an item by position) and MATCH (find an item's position).

import type { FunctionSpec } from "../functionSpec.ts";
import type { Value } from "../../values/valueTypes.ts";
import { toArray } from "../../coerce/toArray.ts";
import { err, ErrorValue, firstError } from "../../values/errorValue.ts";
import { numArg } from "../helpers/readArgs.ts";
import { findExact, findClosest, forEachKey, describeKey } from "./findMatch.ts";

export const indexMatchFunctions: FunctionSpec[] = [
  {
    name: "INDEX",
    syntax: "INDEX(range, [row], [column])",
    description: "The item at a row and column. 0 means the whole row or column.",
    minArgs: 1, maxArgs: 3,
    call: ([range, rowArg, colArg]) => {
      const a = toArray(range);
      const rr = numArg(rowArg ?? null, 0), cc = numArg(colArg ?? null, 0);
      const bad = firstError(a, rr, cc);
      if (bad) return bad;
      const arr = a as Exclude<typeof a, ErrorValue>;
      let r = Math.trunc(rr as number), c = Math.trunc(cc as number);
      // A single row with one number given: treat it as the column, e.g. INDEX(A1:E1, 3)
      if (arr.height === 1 && colArg === undefined && r > 0) { c = r; r = 1; }
      if (r < 0 || c < 0 || r > arr.height || c > arr.width) {
        return err("#REF!", `INDEX position is outside the range (${arr.height} rows x ${arr.width} columns)`);
      }
      if (r === 0 && c === 0) return arr;
      if (r === 0) return arr.getColumn(c - 1);
      if (c === 0) return arr.width === 1 ? arr.get(r - 1, 0) : arr.getRow(r - 1);
      return arr.get(r - 1, c - 1);
    },
  },
  {
    name: "MATCH",
    syntax: "MATCH(search_key, range, [search_type])",
    description: "Position of a key in a row/column. search_type: 1 sorted ascending (default), 0 exact, -1 sorted descending.",
    minArgs: 2, maxArgs: 3,
    call: ([key, range, type]) => {
      const a = toArray(range), t = numArg(type, 1);
      const bad = firstError(a, t);
      if (bad) return bad;
      const arr = a as Exclude<typeof a, ErrorValue>;
      if (arr.width !== 1 && arr.height !== 1) return err("#N/A", "MATCH range must be a single row or column");
      const values = arr.flat();
      return forEachKey(key, (k): Value => {
        const pos =
          t === 0 ? findExact(values, k, { wildcards: true })
          : (t as number) > 0 ? findClosest(values, k, "atOrBelow")
          : findClosest(values, k, "atOrAbove");
        return pos < 0 ? err("#N/A", `Did not find ${describeKey(k)} in MATCH`) : pos + 1;
      });
    },
  },
  {
    name: "ROWS", syntax: "ROWS(range)", description: "Number of rows.", minArgs: 1, maxArgs: 1,
    call: ([v]) => {
      const a = toArray(v);
      return a instanceof ErrorValue ? a : a.height;
    },
  },
  {
    name: "COLUMNS", syntax: "COLUMNS(range)", description: "Number of columns.", minArgs: 1, maxArgs: 1,
    call: ([v]) => {
      const a = toArray(v);
      return a instanceof ErrorValue ? a : a.width;
    },
  },
];
