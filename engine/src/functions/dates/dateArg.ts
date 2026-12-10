// Reads a function argument as a date serial: accepts date numbers or date text like "2026-12-09".

import type { Value } from "../../values/valueTypes.ts";
import { toScalar } from "../../coerce/toScalar.ts";
import { toNumber } from "../../coerce/toNumber.ts";
import { err, ErrorValue } from "../../values/errorValue.ts";
import { parseDateText } from "./serialDate.ts";

export function dateArg(v: Value | undefined): number | ErrorValue {
  const s = toScalar(v ?? null);
  if (typeof s === "string") {
    const d = parseDateText(s);
    if (d !== null) return d;
  }
  const n = toNumber(s);
  if (n instanceof ErrorValue) return err("#VALUE!", `"${String(s)}" is not a date`);
  return n < 0 ? err("#NUM!", "Dates can't be negative") : Math.floor(n);
}
