// Sheets-style boolean coercion: 0/empty -> FALSE, other numbers -> TRUE, "true"/"false" text.

import { toScalar } from "./toScalar.ts";
import { err, ErrorValue } from "../values/errorValue.ts";
import type { Value } from "../values/valueTypes.ts";

export function toBool(v: Value): boolean | ErrorValue {
  const s = toScalar(v);
  if (s === null) return false;
  if (typeof s === "boolean") return s;
  if (typeof s === "number") return s !== 0;
  if (s instanceof ErrorValue) return s;
  const u = s.toUpperCase();
  if (u === "TRUE") return true;
  if (u === "FALSE" || u === "") return false;
  return err("#VALUE!", `"${s}" can't be read as TRUE or FALSE`);
}
