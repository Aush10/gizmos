// DATE(year, month, day) and DATEVALUE(text)

import type { FunctionSpec } from "../functionSpec.ts";
import { defineScalar } from "../helpers/defineScalar.ts";
import { numArg } from "../helpers/readArgs.ts";
import { err, firstError } from "../../values/errorValue.ts";
import { serialFromParts, parseDateText } from "./serialDate.ts";

export const buildDateFunctions: FunctionSpec[] = [
  defineScalar(
    { name: "DATE", description: "A date from year, month and day (extra months/days roll over).", syntax: "DATE(year, month, day)", minArgs: 3, maxArgs: 3 },
    ([y, m, d]) => {
      const yy = numArg(y), mm = numArg(m), dd = numArg(d);
      const bad = firstError(yy, mm, dd);
      if (bad) return bad;
      const year = Math.trunc(yy as number);
      const s = serialFromParts(year < 1900 ? year + 1900 : year, Math.trunc(mm as number), Math.trunc(dd as number));
      return s < 0 ? err("#NUM!", "DATE is before 12/30/1899") : s;
    },
  ),
  defineScalar(
    { name: "DATEVALUE", description: "Reads date text like 2026-12-09 or 12/9/2026.", syntax: "DATEVALUE(date_text)", minArgs: 1, maxArgs: 1 },
    ([t]) => {
      const s = typeof t === "string" ? parseDateText(t) : null;
      return s ?? err("#VALUE!", `DATEVALUE can't read "${String(t)}" as a date`);
    },
  ),
];
