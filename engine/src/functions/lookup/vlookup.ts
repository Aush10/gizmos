// VLOOKUP: find a key in the first column, return a value from another column.
// HLOOKUP: same idea sideways (first row, return from another row).

import type { FunctionSpec } from "../functionSpec.ts";
import type { Value } from "../../values/valueTypes.ts";
import { toArray } from "../../coerce/toArray.ts";
import { err, ErrorValue } from "../../values/errorValue.ts";
import { numArg, boolArg } from "../helpers/readArgs.ts";
import { findExact, findClosest, forEachKey, describeKey } from "./findMatch.ts";

function tableLookup(name: "VLOOKUP" | "HLOOKUP"): FunctionSpec {
  const vertical = name === "VLOOKUP";
  return {
    name,
    syntax: `${name}(search_key, range, index, [is_sorted])`,
    description: vertical
      ? "Finds a key in the first column and returns the value in column `index`."
      : "Finds a key in the first row and returns the value in row `index`.",
    minArgs: 3, maxArgs: 4,
    call: ([key, range, index, sorted]) => {
      const table = toArray(range);
      if (table instanceof ErrorValue) return table;
      const idx = numArg(index), isSorted = boolArg(sorted, true);
      if (idx instanceof ErrorValue) return idx;
      if (isSorted instanceof ErrorValue) return isSorted;
      const limit = vertical ? table.width : table.height;
      const i = Math.trunc(idx);
      if (i < 1 || i > limit) return err("#REF!", `${name} index ${i} is outside the range (1 to ${limit})`);
      const keys = (vertical ? table.getColumn(0) : table.getRow(0)).flat();
      return forEachKey(key, (k): Value => {
        const pos = isSorted ? findClosest(keys, k, "atOrBelow") : findExact(keys, k, { wildcards: true });
        if (pos < 0) return err("#N/A", `Did not find ${describeKey(k)} in ${name}`);
        return vertical ? table.get(pos, i - 1) : table.get(i - 1, pos);
      });
    },
  };
}

export const vlookupFunctions: FunctionSpec[] = [tableLookup("VLOOKUP"), tableLookup("HLOOKUP")];
