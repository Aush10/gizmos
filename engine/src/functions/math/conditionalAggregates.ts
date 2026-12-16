// COUNTIF, COUNTIFS, SUMIF, SUMIFS, AVERAGEIF, AVERAGEIFS, COUNTBLANK
// Conditions look like 5, ">3", "<>done" or "app*" (wildcards).

import type { FunctionSpec } from "../functionSpec.ts";
import type { Value } from "../../values/valueTypes.ts";
import { ArrayValue } from "../../values/arrayValue.ts";
import { err, ErrorValue } from "../../values/errorValue.ts";
import { toArray } from "../../coerce/toArray.ts";
import { toScalar } from "../../coerce/toScalar.ts";
import { parseCriterion } from "../helpers/criteria.ts";

/** Which positions pass every (range, condition) pair. */
function matchingPositions(pairs: Value[]): boolean[] | ErrorValue {
  let pass: boolean[] | null = null;
  for (let i = 0; i < pairs.length; i += 2) {
    const range = toArray(pairs[i]);
    if (range instanceof ErrorValue) return range;
    const test = parseCriterion(toScalar(pairs[i + 1]));
    const values = range.flat();
    if (pass && pass.length !== values.length) return err("#VALUE!", "All condition ranges must be the same size");
    pass = values.map((v, j) => (pass ? pass[j] : true) && test(v));
  }
  return pass ?? [];
}

/** Numbers at the matching positions of `target`. */
function pick(target: Value, pass: boolean[]): number[] | ErrorValue {
  const arr = toArray(target);
  if (arr instanceof ErrorValue) return arr;
  const values = arr.flat();
  if (values.length !== pass.length) return err("#VALUE!", "The range to add up must be the same size as the condition range");
  return values.filter((v, i) => pass[i] && typeof v === "number") as number[];
}

const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);
const avg = (ns: number[]) => (ns.length ? sum(ns) / ns.length : err("#DIV/0!", "No matching numbers to average"));

function pairsCheck(name: string, pairs: Value[]): ErrorValue | null {
  return pairs.length % 2 === 0 ? null : err("#N/A", `${name} needs range/condition pairs`);
}

export const conditionalAggregateFunctions: FunctionSpec[] = [
  {
    name: "COUNTIF", syntax: "COUNTIF(range, condition)", description: "Counts cells that meet a condition.",
    minArgs: 2, maxArgs: 2,
    call: (args) => {
      const pass = matchingPositions(args);
      return pass instanceof ErrorValue ? pass : pass.filter(Boolean).length;
    },
  },
  {
    name: "COUNTIFS", syntax: "COUNTIFS(range1, condition1, [range2, condition2, ...])", description: "Counts positions that meet every condition.",
    minArgs: 2, maxArgs: Infinity,
    call: (args) => {
      const pass = pairsCheck("COUNTIFS", args) ?? matchingPositions(args);
      return pass instanceof ErrorValue ? pass : pass.filter(Boolean).length;
    },
  },
  {
    name: "SUMIF", syntax: "SUMIF(range, condition, [sum_range])", description: "Adds the cells that meet a condition.",
    minArgs: 2, maxArgs: 3,
    call: ([range, cond, sumRange]) => {
      const pass = matchingPositions([range, cond]);
      if (pass instanceof ErrorValue) return pass;
      const ns = pick(sumRange ?? range, pass);
      return ns instanceof ErrorValue ? ns : sum(ns);
    },
  },
  {
    name: "SUMIFS", syntax: "SUMIFS(sum_range, range1, condition1, [range2, condition2, ...])", description: "Adds the cells that meet every condition.",
    minArgs: 3, maxArgs: Infinity,
    call: ([sumRange, ...pairs]) => {
      const pass = pairsCheck("SUMIFS", pairs) ?? matchingPositions(pairs);
      if (pass instanceof ErrorValue) return pass;
      const ns = pick(sumRange, pass);
      return ns instanceof ErrorValue ? ns : sum(ns);
    },
  },
  {
    name: "AVERAGEIF", syntax: "AVERAGEIF(range, condition, [average_range])", description: "Average of the cells that meet a condition.",
    minArgs: 2, maxArgs: 3,
    call: ([range, cond, avgRange]) => {
      const pass = matchingPositions([range, cond]);
      if (pass instanceof ErrorValue) return pass;
      const ns = pick(avgRange ?? range, pass);
      return ns instanceof ErrorValue ? ns : avg(ns);
    },
  },
  {
    name: "AVERAGEIFS", syntax: "AVERAGEIFS(average_range, range1, condition1, [range2, condition2, ...])", description: "Average of the cells that meet every condition.",
    minArgs: 3, maxArgs: Infinity,
    call: ([avgRange, ...pairs]) => {
      const pass = pairsCheck("AVERAGEIFS", pairs) ?? matchingPositions(pairs);
      if (pass instanceof ErrorValue) return pass;
      const ns = pick(avgRange, pass);
      return ns instanceof ErrorValue ? ns : avg(ns);
    },
  },
  {
    name: "COUNTBLANK", syntax: "COUNTBLANK(range)", description: "Counts empty cells.", minArgs: 1, maxArgs: 1,
    call: ([range]) => {
      const a = toArray(range);
      return a instanceof ErrorValue ? a : (a as ArrayValue).flat().filter((v) => v === null || v === "").length;
    },
  },
];
