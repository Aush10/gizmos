// Sheets-style text coercion: empty->"", TRUE->"TRUE", numbers without float noise.

import { toScalar } from "./toScalar.ts";
import { formatNumber } from "../format/formatNumber.ts";
import { ErrorValue } from "../values/errorValue.ts";
import type { Value } from "../values/valueTypes.ts";

export function toText(v: Value): string | ErrorValue {
  const s = toScalar(v);
  if (s === null) return "";
  if (typeof s === "string") return s;
  if (typeof s === "boolean") return s ? "TRUE" : "FALSE";
  if (s instanceof ErrorValue) return s;
  return formatNumber(s);
}
