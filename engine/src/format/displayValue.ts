// The text a cell shows for a value.

import { toScalar } from "../coerce/toScalar.ts";
import { formatNumber } from "./formatNumber.ts";
import { ErrorValue } from "../values/errorValue.ts";
import type { Value } from "../values/valueTypes.ts";
import type { CellFormat } from "./cellFormat.ts";
import { formatDate } from "./formatDate.ts";

export function displayValue(v: Value, format: CellFormat | null = null): string {
  const s = toScalar(v);
  if (s === null) return "";
  if (typeof s === "number" && format && Number.isFinite(s) && s >= 0) return formatDate(s, format === "datetime");
  if (typeof s === "number") return formatNumber(s);
  if (typeof s === "boolean") return s ? "TRUE" : "FALSE";
  if (s instanceof ErrorValue) return s.code;
  return s;
}
