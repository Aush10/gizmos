// DAY, MONTH, YEAR, WEEKDAY

import type { FunctionSpec } from "../functionSpec.ts";
import { defineScalar } from "../helpers/defineScalar.ts";
import { numArg } from "../helpers/readArgs.ts";
import { err, ErrorValue } from "../../values/errorValue.ts";
import { dateArg } from "./dateArg.ts";
import { partsFromSerial } from "./serialDate.ts";

function part(name: string, key: "day" | "month" | "year", description: string): FunctionSpec {
  return defineScalar(
    { name, description, syntax: `${name}(date)`, minArgs: 1, maxArgs: 1 },
    ([v]) => {
      const d = dateArg(v);
      return d instanceof ErrorValue ? d : partsFromSerial(d)[key];
    },
  );
}

export const datePartFunctions: FunctionSpec[] = [
  part("DAY", "day", "Day of the month (1-31)."),
  part("MONTH", "month", "Month number (1-12)."),
  part("YEAR", "year", "Year."),
  defineScalar(
    { name: "WEEKDAY", description: "Day of the week. type 1: Sun=1..Sat=7 (default), 2: Mon=1..Sun=7, 3: Mon=0..Sun=6.", syntax: "WEEKDAY(date, [type])", minArgs: 1, maxArgs: 2 },
    ([v, t]) => {
      const d = dateArg(v), type = numArg(t, 1);
      if (d instanceof ErrorValue) return d;
      if (type instanceof ErrorValue) return type;
      const wd = partsFromSerial(d).weekday; // 0 = Sunday
      if (type === 1) return wd + 1;
      if (type === 2) return ((wd + 6) % 7) + 1;
      if (type === 3) return (wd + 6) % 7;
      return err("#NUM!", "WEEKDAY type must be 1, 2 or 3");
    },
  ),
];
