// CONCATENATE, TEXTJOIN

import type { FunctionSpec } from "../functionSpec.ts";
import { collectScalars } from "../helpers/collectValues.ts";
import { toText } from "../../coerce/toText.ts";
import { toBool } from "../../coerce/toBool.ts";
import { ErrorValue } from "../../values/errorValue.ts";
import type { Scalar } from "../../values/valueTypes.ts";

function joinAll(values: Scalar[], sep: string, skipEmpty: boolean): string | ErrorValue {
  const parts: string[] = [];
  for (const v of values) {
    const s = toText(v);
    if (s instanceof ErrorValue) return s;
    if (skipEmpty && s === "") continue;
    parts.push(s);
  }
  return parts.join(sep);
}

export const joinFunctions: FunctionSpec[] = [
  {
    name: "CONCATENATE", description: "Joins text together (same as &).", syntax: "CONCATENATE(text1, [text2, ...])",
    minArgs: 1, maxArgs: Infinity,
    call: (args) => joinAll(collectScalars(args), "", false),
  },
  {
    name: "TEXTJOIN", description: "Joins text with a separator.", syntax: "TEXTJOIN(separator, ignore_empty, text1, [text2, ...])",
    minArgs: 3, maxArgs: Infinity,
    call: ([sep, skip, ...rest]) => {
      const s = toText(sep), k = toBool(skip);
      if (s instanceof ErrorValue) return s;
      if (k instanceof ErrorValue) return k;
      return joinAll(collectScalars(rest), s, k);
    },
  },
];
