// Number formats on cells: setNumberFormat(wb, "B2:B5", "currency") or a code like "0.0%".

import type { Workbook } from "../workbook/workbook.ts";
import { resolveFormat } from "../format/presets.ts";

/** Pass null (or "") to go back to the automatic format. */
export function setNumberFormat(wb: Workbook, range: string, format: string | null): void {
  wb.extras.apply(range, { numberFormat: format ? resolveFormat(format) : undefined });
}
