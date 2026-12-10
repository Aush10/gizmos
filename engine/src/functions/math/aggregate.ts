// SUM, AVERAGE, MIN, MAX, PRODUCT, COUNT, COUNTA

import type { FunctionSpec } from "../functionSpec.ts";
import type { Value } from "../../values/valueTypes.ts";
import { collectNumbers, collectScalars } from "../helpers/collectValues.ts";
import { err, ErrorValue } from "../../values/errorValue.ts";

function overNumbers(name: string, description: string, reduce: (ns: number[]) => Value): FunctionSpec {
  return {
    name, description, syntax: `${name}(value1, [value2, ...])`, minArgs: 1, maxArgs: Infinity,
    call: (args) => {
      const ns = collectNumbers(args);
      return ns instanceof ErrorValue ? ns : reduce(ns);
    },
  };
}

export const aggregateFunctions: FunctionSpec[] = [
  overNumbers("SUM", "Adds numbers.", (ns) => ns.reduce((a, b) => a + b, 0)),
  overNumbers("PRODUCT", "Multiplies numbers.", (ns) => ns.reduce((a, b) => a * b, 1)),
  overNumbers("AVERAGE", "Average of numbers.", (ns) =>
    ns.length ? ns.reduce((a, b) => a + b, 0) / ns.length : err("#DIV/0!", "AVERAGE has no numbers to average")),
  overNumbers("MIN", "Smallest number.", (ns) => (ns.length ? Math.min(...ns) : 0)),
  overNumbers("MAX", "Largest number.", (ns) => (ns.length ? Math.max(...ns) : 0)),
  overNumbers("COUNT", "Counts numbers.", (ns) => ns.length),
  {
    name: "COUNTA", description: "Counts non-empty values.", syntax: "COUNTA(value1, [value2, ...])",
    minArgs: 1, maxArgs: Infinity,
    call: (args) => collectScalars(args).filter((v) => v !== null).length,
  },
];
