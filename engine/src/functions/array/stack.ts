// VSTACK (stack ranges top to bottom) and HSTACK (put ranges side by side).
// Shorter pieces are padded with #N/A, like Sheets.

import type { FunctionSpec } from "../functionSpec.ts";
import type { Value } from "../../values/valueTypes.ts";
import { ArrayValue } from "../../values/arrayValue.ts";
import { err, ErrorValue } from "../../values/errorValue.ts";
import { toArray } from "../../coerce/toArray.ts";

function toArrays(args: Value[]): ArrayValue[] | ErrorValue {
  const out: ArrayValue[] = [];
  for (const a of args) {
    const arr = toArray(a);
    if (arr instanceof ErrorValue) return arr;
    out.push(arr);
  }
  return out;
}

const pad = () => err("#N/A", "No value here: the stacked ranges are different sizes");

export const stackFunctions: FunctionSpec[] = [
  {
    name: "VSTACK", syntax: "VSTACK(range1, [range2, ...])", description: "Stacks ranges on top of each other.",
    minArgs: 1, maxArgs: Infinity,
    call: (args) => {
      const parts = toArrays(args);
      if (parts instanceof ErrorValue) return parts;
      const width = Math.max(...parts.map((p) => p.width));
      return new ArrayValue(parts.flatMap((p) => p.rows.map((row) => [...row, ...Array.from({ length: width - row.length }, pad)])));
    },
  },
  {
    name: "HSTACK", syntax: "HSTACK(range1, [range2, ...])", description: "Puts ranges side by side.",
    minArgs: 1, maxArgs: Infinity,
    call: (args) => {
      const parts = toArrays(args);
      if (parts instanceof ErrorValue) return parts;
      const height = Math.max(...parts.map((p) => p.height));
      return new ArrayValue(
        Array.from({ length: height }, (_, r) => parts.flatMap((p) => (r < p.height ? p.rows[r] : Array.from({ length: p.width }, pad)))),
      );
    },
  },
];
