// XLOOKUP(search_key, lookup_range, result_range, [missing_value], [match_mode], [search_mode])
// match_mode: 0 exact (default), 1 exact or next larger, -1 exact or next smaller, 2 wildcards
// search_mode: 1 first to last (default), -1 last to first

import type { FunctionSpec } from "../functionSpec.ts";
import type { Value } from "../../values/valueTypes.ts";
import { toArray } from "../../coerce/toArray.ts";
import { err, ErrorValue, firstError } from "../../values/errorValue.ts";
import { numArg } from "../helpers/readArgs.ts";
import { findExact, findClosest, forEachKey, describeKey } from "./findMatch.ts";

export const xlookupFunctions: FunctionSpec[] = [
  {
    name: "XLOOKUP",
    syntax: "XLOOKUP(search_key, lookup_range, result_range, [missing_value], [match_mode], [search_mode])",
    description: "Finds a key in one row/column and returns the matching item from another.",
    minArgs: 3, maxArgs: 6,
    call: ([key, lookupRange, resultRange, missing, matchMode, searchMode]) => {
      const look = toArray(lookupRange), res = toArray(resultRange);
      const mm = numArg(matchMode, 0), sm = numArg(searchMode, 1);
      const bad = firstError(look, res, mm, sm);
      if (bad) return bad;
      const lk = look as Exclude<typeof look, ErrorValue>, rs = res as Exclude<typeof res, ErrorValue>;
      const vertical = lk.width === 1;
      if (!vertical && lk.height !== 1) return err("#VALUE!", "XLOOKUP lookup_range must be a single row or column");
      const len = vertical ? lk.height : lk.width;
      if ((vertical ? rs.height : rs.width) !== len) {
        return err("#VALUE!", "XLOOKUP lookup_range and result_range must be the same length");
      }
      const values = lk.flat();
      return forEachKey(key, (k): Value => {
        const reverse = (sm as number) < 0;
        let pos = findExact(values, k, { reverse, wildcards: mm === 2 });
        if (pos < 0 && mm === 1) pos = findClosest(values, k, "atOrAbove");
        if (pos < 0 && mm === -1) pos = findClosest(values, k, "atOrBelow");
        if (pos < 0) return missing !== undefined ? missing : err("#N/A", `Did not find ${describeKey(k)} in XLOOKUP`);
        const hit = vertical ? rs.getRow(pos) : rs.getColumn(pos);
        return hit.height === 1 && hit.width === 1 ? hit.get(0, 0) : hit;
      });
    },
  },
];
