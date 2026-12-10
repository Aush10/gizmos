// FIND (case-sensitive), SEARCH (case-insensitive), SUBSTITUTE

import type { FunctionSpec } from "../functionSpec.ts";
import { defineScalar } from "../helpers/defineScalar.ts";
import { numArg, textArg } from "../helpers/readArgs.ts";
import { err, firstError } from "../../values/errorValue.ts";

function finder(name: string, caseSensitive: boolean, description: string): FunctionSpec {
  return defineScalar(
    { name, description, syntax: `${name}(search_for, text, [starting_at])`, minArgs: 2, maxArgs: 3 },
    ([needle, hay, from]) => {
      const n = textArg(needle), h = textArg(hay), start = numArg(from, 1);
      const bad = firstError(n, h, start);
      if (bad) return bad;
      const hs = caseSensitive ? (h as string) : (h as string).toLowerCase();
      const ns = caseSensitive ? (n as string) : (n as string).toLowerCase();
      if ((start as number) < 1) return err("#VALUE!", `${name} starting_at must be 1 or more`);
      const i = hs.indexOf(ns, Math.trunc(start as number) - 1);
      return i < 0 ? err("#VALUE!", `${name} didn't find "${n}"`) : i + 1;
    },
  );
}

export const searchFunctions: FunctionSpec[] = [
  finder("FIND", true, "Position of text inside other text (case-sensitive)."),
  finder("SEARCH", false, "Position of text inside other text (ignores case)."),
  defineScalar(
    { name: "SUBSTITUTE", description: "Replaces text with new text.", syntax: "SUBSTITUTE(text, search_for, replace_with, [occurrence])", minArgs: 3, maxArgs: 4 },
    ([t, s, r, o]) => {
      const text = textArg(t), find = textArg(s), repl = textArg(r), occ = numArg(o, 0);
      const bad = firstError(text, find, repl, occ);
      if (bad) return bad;
      const parts = (text as string).split(find as string);
      if (find === "" || parts.length === 1) return text as string;
      if (occ === 0) return parts.join(repl as string);
      const k = Math.trunc(occ as number);
      if (k > parts.length - 1) return text as string;
      return parts.slice(0, k).join(find as string) + repl + parts.slice(k).join(find as string);
    },
  ),
];
