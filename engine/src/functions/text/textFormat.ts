// TEXT(number, format): shows a number as text using a format code, e.g. TEXT(0.25, "0%") -> "25%".

import type { FunctionSpec } from "../functionSpec.ts";
import { defineScalar } from "../helpers/defineScalar.ts";
import { textArg } from "../helpers/readArgs.ts";
import { formatWithCode } from "../../format/codes/formatWithCode.ts";
import { parseNumber } from "../../coerce/parseNumber.ts";
import { ErrorValue } from "../../values/errorValue.ts";

export const textFormatFunctions: FunctionSpec[] = [
  defineScalar(
    {
      name: "TEXT", syntax: "TEXT(number, format)",
      description: 'Shows a number as text in a format, e.g. "0.00", "#,##0", "0%", "$0.00", "yyyy-mm-dd".',
      minArgs: 2, maxArgs: 2,
    },
    ([v, f]) => {
      const code = textArg(f);
      if (code instanceof ErrorValue) return code;
      const value = v ?? 0;
      const asNumber = typeof value === "string" ? parseNumber(value) : null;
      return formatWithCode(asNumber ?? (value as number | string | boolean), code);
    },
  ),
];
