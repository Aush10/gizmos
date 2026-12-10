// The text a cell shows, using its number format if it has one ("0.00", "yyyy-mm-dd"...),
// otherwise the automatic display (dates look like dates, numbers lose float noise).

import type { Value } from "../values/valueTypes.ts";
import type { CellFormat } from "./cellFormat.ts";
import { toScalar } from "../coerce/toScalar.ts";
import { ErrorValue } from "../values/errorValue.ts";
import { displayValue } from "./displayValue.ts";
import { formatWithCode } from "./codes/formatWithCode.ts";

export function displayCell(v: Value, inferred: CellFormat | null, numberFormat?: string): string {
  const s = toScalar(v);
  if (numberFormat && s !== null && !(s instanceof ErrorValue)) {
    if (typeof s === "number" && !Number.isFinite(s)) return "#NUM!";
    return formatWithCode(s, numberFormat);
  }
  return displayValue(v, inferred);
}
