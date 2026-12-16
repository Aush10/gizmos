// SEQUENCE, RANDARRAY: build new arrays that spill into neighbouring cells.

import type { FunctionSpec } from "../functionSpec.ts";
import { ArrayValue } from "../../values/arrayValue.ts";
import { err, firstError } from "../../values/errorValue.ts";
import { numArg } from "../helpers/readArgs.ts";

const MAX_CELLS = 10_000;

function size(rows: number, cols: number, name: string) {
  const r = Math.trunc(rows), c = Math.trunc(cols);
  if (r < 1 || c < 1) return err("#VALUE!", `${name} rows and columns must be at least 1`);
  if (r * c > MAX_CELLS) return err("#NUM!", `${name} result is too large`);
  return { r, c };
}

export const generateFunctions: FunctionSpec[] = [
  {
    name: "SEQUENCE", syntax: "SEQUENCE(rows, [columns], [start], [step])",
    description: "A grid of counting numbers.", minArgs: 1, maxArgs: 4,
    call: ([rows, cols, start, step]) => {
      const r = numArg(rows), c = numArg(cols, 1), s = numArg(start, 1), st = numArg(step, 1);
      const bad = firstError(r, c, s, st);
      if (bad) return bad;
      const dims = size(r as number, c as number, "SEQUENCE");
      if ("code" in dims) return dims;
      return ArrayValue.fill(dims.r, dims.c, (i, j) => (s as number) + (i * dims.c + j) * (st as number));
    },
  },
  {
    name: "RANDARRAY", syntax: "RANDARRAY([rows], [columns])",
    description: "A grid of random numbers from 0 up to 1.", minArgs: 0, maxArgs: 2,
    call: ([rows, cols], cc) => {
      const r = numArg(rows, 1), c = numArg(cols, 1);
      const bad = firstError(r, c);
      if (bad) return bad;
      const dims = size(r as number, c as number, "RANDARRAY");
      if ("code" in dims) return dims;
      return ArrayValue.fill(dims.r, dims.c, () => cc.random());
    },
  },
];
