// Small converters for reading function arguments, with defaults for omitted ones.

import { toNumber } from "../../coerce/toNumber.ts";
import { toText } from "../../coerce/toText.ts";
import { toBool } from "../../coerce/toBool.ts";
import type { ErrorValue } from "../../values/errorValue.ts";
import type { Value } from "../../values/valueTypes.ts";

/** Number argument, or `fallback` when the argument was left out entirely. */
export function numArg(v: Value | undefined, fallback = 0): number | ErrorValue {
  return v === undefined ? fallback : toNumber(v);
}

export function textArg(v: Value | undefined, fallback = ""): string | ErrorValue {
  return v === undefined ? fallback : toText(v);
}

export function boolArg(v: Value | undefined, fallback = false): boolean | ErrorValue {
  return v === undefined ? fallback : toBool(v);
}
