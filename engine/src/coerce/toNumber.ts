// Sheets-style number coercion: empty->0, TRUE->1, "12"->12, other text -> #VALUE!.

import { toScalar } from "./toScalar.ts";
import { parseNumber } from "./parseNumber.ts";
import { err, ErrorValue } from "../values/errorValue.ts";
import type { Value } from "../values/valueTypes.ts";

export function toNumber(v: Value): number | ErrorValue {
  const s = toScalar(v);
  if (s === null) return 0;
  if (typeof s === "number") return s;
  if (typeof s === "boolean") return s ? 1 : 0;
  if (s instanceof ErrorValue) return s;
  if (s === "") return 0;
  const n = parseNumber(s);
  return n === null ? err("#VALUE!", `"${s}" is text and can't be used as a number`) : n;
}
