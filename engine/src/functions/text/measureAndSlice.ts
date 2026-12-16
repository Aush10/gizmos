// LEN, LEFT, RIGHT, MID

import type { FunctionSpec } from "../functionSpec.ts";
import { defineScalar } from "../helpers/defineScalar.ts";
import { numArg, textArg } from "../helpers/readArgs.ts";
import { err, firstError } from "../../values/errorValue.ts";

export const sliceFunctions: FunctionSpec[] = [
  defineScalar(
    { name: "LEN", description: "Number of characters in text.", syntax: "LEN(text)", minArgs: 1, maxArgs: 1 },
    ([t]) => {
      const s = textArg(t);
      return typeof s === "string" ? [...s].length : s;
    },
  ),
  defineScalar(
    { name: "LEFT", description: "Characters from the start of text.", syntax: "LEFT(text, [count])", minArgs: 1, maxArgs: 2 },
    ([t, n]) => {
      const s = textArg(t), k = numArg(n, 1);
      const bad = firstError(s, k);
      if (bad) return bad;
      if ((k as number) < 0) return err("#VALUE!", "LEFT count can't be negative");
      return [...(s as string)].slice(0, Math.trunc(k as number)).join("");
    },
  ),
  defineScalar(
    { name: "RIGHT", description: "Characters from the end of text.", syntax: "RIGHT(text, [count])", minArgs: 1, maxArgs: 2 },
    ([t, n]) => {
      const s = textArg(t), k = numArg(n, 1);
      const bad = firstError(s, k);
      if (bad) return bad;
      if ((k as number) < 0) return err("#VALUE!", "RIGHT count can't be negative");
      const chars = [...(s as string)];
      return chars.slice(Math.max(0, chars.length - Math.trunc(k as number))).join("");
    },
  ),
  defineScalar(
    { name: "MID", description: "Characters from the middle of text.", syntax: "MID(text, start, count)", minArgs: 3, maxArgs: 3 },
    ([t, st, n]) => {
      const s = textArg(t), start = numArg(st), k = numArg(n);
      const bad = firstError(s, start, k);
      if (bad) return bad;
      if ((start as number) < 1) return err("#VALUE!", "MID start must be 1 or more");
      if ((k as number) < 0) return err("#VALUE!", "MID count can't be negative");
      const from = Math.trunc(start as number) - 1;
      return [...(s as string)].slice(from, from + Math.trunc(k as number)).join("");
    },
  ),
];
