// REGEXMATCH, REGEXEXTRACT, REGEXREPLACE
// Uses JavaScript regular expressions, which match Google's RE2 for everyday patterns.

import type { FunctionSpec } from "../functionSpec.ts";
import { defineScalar } from "../helpers/defineScalar.ts";
import { textArg } from "../helpers/readArgs.ts";
import { ArrayValue } from "../../values/arrayValue.ts";
import { err, ErrorValue, firstError } from "../../values/errorValue.ts";

function compile(pattern: string, flags = ""): RegExp | ErrorValue {
  try {
    return new RegExp(pattern, flags);
  } catch {
    return err("#VALUE!", `"${pattern}" is not a valid regular expression`);
  }
}

export const regexFunctions: FunctionSpec[] = [
  defineScalar(
    { name: "REGEXMATCH", description: "TRUE if text matches a pattern.", syntax: "REGEXMATCH(text, pattern)", minArgs: 2, maxArgs: 2 },
    ([t, p]) => {
      const s = textArg(t), pat = textArg(p);
      const bad = firstError(s, pat);
      if (bad) return bad;
      const re = compile(pat as string);
      return re instanceof ErrorValue ? re : re.test(s as string);
    },
  ),
  defineScalar(
    { name: "REGEXEXTRACT", description: "The part of text that matches a pattern (capture groups spill across).", syntax: "REGEXEXTRACT(text, pattern)", minArgs: 2, maxArgs: 2 },
    ([t, p]) => {
      const s = textArg(t), pat = textArg(p);
      const bad = firstError(s, pat);
      if (bad) return bad;
      const re = compile(pat as string);
      if (re instanceof ErrorValue) return re;
      const m = re.exec(s as string);
      if (!m) return err("#N/A", "REGEXEXTRACT found no match");
      if (m.length <= 2) return m[1] ?? m[0];
      return ArrayValue.row(m.slice(1).map((g) => g ?? ""));
    },
  ),
  defineScalar(
    { name: "REGEXREPLACE", description: "Replaces every match of a pattern ($1 refers to a group).", syntax: "REGEXREPLACE(text, pattern, replacement)", minArgs: 3, maxArgs: 3 },
    ([t, p, r]) => {
      const s = textArg(t), pat = textArg(p), rep = textArg(r);
      const bad = firstError(s, pat, rep);
      if (bad) return bad;
      const re = compile(pat as string, "g");
      return re instanceof ErrorValue ? re : (s as string).replace(re, rep as string);
    },
  ),
];
