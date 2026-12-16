// LOOKUP (the older "flat" lookup). Expects sorted data; finds the closest value at or below the key.
//   LOOKUP(key, search_range, result_range)  - search one row/column, return from another
//   LOOKUP(key, table)                       - search the first row/column, return from the last

import type { FunctionSpec } from "../functionSpec.ts";
import type { Value } from "../../values/valueTypes.ts";
import { toArray } from "../../coerce/toArray.ts";
import { err, ErrorValue } from "../../values/errorValue.ts";
import { findClosest, forEachKey, describeKey } from "./findMatch.ts";

export const lookupFunctions: FunctionSpec[] = [
  {
    name: "LOOKUP",
    syntax: "LOOKUP(search_key, search_range_or_table, [result_range])",
    description: "Finds the closest match at or below the key in sorted data.",
    minArgs: 2, maxArgs: 3,
    call: ([key, searchRange, resultRange]) => {
      const search = toArray(searchRange);
      if (search instanceof ErrorValue) return search;
      let keys, results;
      if (resultRange !== undefined) {
        const res = toArray(resultRange);
        if (res instanceof ErrorValue) return res;
        keys = search.flat();
        results = res.flat();
      } else if (search.width > search.height) {
        keys = search.getRow(0).flat();
        results = search.getRow(search.height - 1).flat();
      } else {
        keys = search.getColumn(0).flat();
        results = search.getColumn(search.width - 1).flat();
      }
      return forEachKey(key, (k): Value => {
        const pos = findClosest(keys, k, "atOrBelow");
        if (pos < 0) return err("#N/A", `Did not find ${describeKey(k)} in LOOKUP`);
        return pos < results.length ? results[pos] : err("#N/A", "LOOKUP result_range is too short");
      });
    },
  },
];
