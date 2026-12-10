// ROUND, ROUNDUP, ROUNDDOWN, INT

import type { FunctionSpec } from "../functionSpec.ts";
import { defineScalar } from "../helpers/defineScalar.ts";
import { numArg } from "../helpers/readArgs.ts";
import { ErrorValue } from "../../values/errorValue.ts";

type Mode = "nearest" | "up" | "down";

/** Rounds to `places` decimals. "up" = away from zero, "down" = toward zero (as in Sheets). */
export function roundTo(x: number, places: number, mode: Mode): number {
  const p = Math.trunc(places);
  const f = Math.pow(10, p);
  const scaled = parseFloat((Math.abs(x) * f).toPrecision(15)); // removes float noise like 2.675 -> 267.49999
  const r = mode === "nearest" ? Math.round(scaled) : mode === "up" ? Math.ceil(scaled) : Math.floor(scaled);
  return (Math.sign(x) * r) / f;
}

function rounder(name: string, mode: Mode, description: string): FunctionSpec {
  return defineScalar(
    { name, description, syntax: `${name}(value, [places])`, minArgs: 1, maxArgs: 2 },
    ([v, p]) => {
      const x = numArg(v), places = numArg(p, 0);
      if (x instanceof ErrorValue) return x;
      if (places instanceof ErrorValue) return places;
      return roundTo(x, places, mode);
    },
  );
}

export const roundingFunctions: FunctionSpec[] = [
  rounder("ROUND", "nearest", "Rounds to a number of decimal places."),
  rounder("ROUNDUP", "up", "Rounds away from zero."),
  rounder("ROUNDDOWN", "down", "Rounds toward zero."),
  defineScalar(
    { name: "INT", description: "Rounds down to the nearest whole number.", syntax: "INT(value)", minArgs: 1, maxArgs: 1 },
    ([v]) => {
      const x = numArg(v);
      return x instanceof ErrorValue ? x : Math.floor(x);
    },
  ),
];
