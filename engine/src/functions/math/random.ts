// RAND, RANDBETWEEN (both re-roll whenever the workspace recalculates)

import type { FunctionSpec } from "../functionSpec.ts";
import { defineScalar } from "../helpers/defineScalar.ts";
import { numArg } from "../helpers/readArgs.ts";
import { err, firstError } from "../../values/errorValue.ts";

export const randomFunctions: FunctionSpec[] = [
  { name: "RAND", description: "Random number from 0 up to 1.", syntax: "RAND()", minArgs: 0, maxArgs: 0, call: (_a, cc) => cc.random() },
  defineScalar(
    { name: "RANDBETWEEN", description: "Random whole number between low and high (inclusive).", syntax: "RANDBETWEEN(low, high)", minArgs: 2, maxArgs: 2 },
    ([a, b], cc) => {
      const lo = numArg(a), hi = numArg(b);
      const bad = firstError(lo, hi);
      if (bad) return bad;
      const l = Math.ceil(lo as number), h = Math.floor(hi as number);
      if (l > h) return err("#NUM!", "RANDBETWEEN low is greater than high");
      return l + Math.floor(cc.random() * (h - l + 1));
    },
  ),
];
