// ABS, SQRT, POWER, MOD, PI

import type { FunctionSpec } from "../functionSpec.ts";
import { defineScalar } from "../helpers/defineScalar.ts";
import { numArg } from "../helpers/readArgs.ts";
import { err, ErrorValue, firstError } from "../../values/errorValue.ts";

export const arithmeticFunctions: FunctionSpec[] = [
  defineScalar(
    { name: "ABS", description: "Absolute value.", syntax: "ABS(value)", minArgs: 1, maxArgs: 1 },
    ([v]) => {
      const x = numArg(v);
      return x instanceof ErrorValue ? x : Math.abs(x);
    },
  ),
  defineScalar(
    { name: "SQRT", description: "Square root.", syntax: "SQRT(value)", minArgs: 1, maxArgs: 1 },
    ([v]) => {
      const x = numArg(v);
      if (x instanceof ErrorValue) return x;
      return x < 0 ? err("#NUM!", "SQRT of a negative number") : Math.sqrt(x);
    },
  ),
  defineScalar(
    { name: "POWER", description: "A number raised to a power.", syntax: "POWER(base, exponent)", minArgs: 2, maxArgs: 2 },
    ([b, e]) => {
      const x = numArg(b), y = numArg(e);
      const bad = firstError(x, y);
      if (bad) return bad;
      const r = Math.pow(x as number, y as number);
      return Number.isFinite(r) ? r : err("#NUM!", "Result is not a real number");
    },
  ),
  defineScalar(
    { name: "MOD", description: "Remainder after division (sign follows the divisor).", syntax: "MOD(dividend, divisor)", minArgs: 2, maxArgs: 2 },
    ([a, b]) => {
      const x = numArg(a), y = numArg(b);
      const bad = firstError(x, y);
      if (bad) return bad;
      if (y === 0) return err("#DIV/0!", "MOD divisor is zero");
      return (x as number) - (y as number) * Math.floor((x as number) / (y as number));
    },
  ),
  { name: "PI", description: "The number pi.", syntax: "PI()", minArgs: 0, maxArgs: 0, call: () => Math.PI },
];
