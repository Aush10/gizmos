// Reads a COUNTIF-style condition such as 5, ">3", "<>done", "app*" into a test function.

import type { Scalar } from "../../values/valueTypes.ts";
import { parseNumber } from "../../coerce/parseNumber.ts";
import { compareValues } from "../../compare/compareValues.ts";
import { hasWildcard, wildcardToRegex } from "./wildcardToRegex.ts";

const OPERATOR = /^(<=|>=|<>|<|>|=)?(.*)$/s;

export function parseCriterion(criterion: Scalar): (v: Scalar) => boolean {
  if (typeof criterion !== "string") {
    return (v) => v !== null && typeof v === typeof criterion && compareValues(v, criterion) === 0;
  }
  const [, op = "=", rawTarget] = OPERATOR.exec(criterion)!;
  const num = parseNumber(rawTarget);
  const upper = rawTarget.toUpperCase();
  const target: Scalar = num ?? (upper === "TRUE" ? true : upper === "FALSE" ? false : rawTarget);

  if ((op === "=" || op === "<>") && typeof target === "string") {
    const re = hasWildcard(target) ? wildcardToRegex(target) : null;
    const eq = (v: Scalar) =>
      target === "" ? v === null || v === "" : typeof v === "string" && (re ? re.test(v) : v.toLowerCase() === target.toLowerCase());
    return op === "=" ? eq : (v) => !eq(v);
  }
  return (v) => {
    if (op === "<>") return !(v !== null && typeof v === typeof target && compareValues(v, target) === 0);
    if (v === null || typeof v !== typeof target) return false;
    const c = compareValues(v, target);
    switch (op) {
      case "=": return c === 0;
      case "<": return c < 0;
      case ">": return c > 0;
      case "<=": return c <= 0;
      default: return c >= 0;
    }
  };
}
