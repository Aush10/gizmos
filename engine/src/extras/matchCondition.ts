// Decides whether one cell matches a conditional format rule.
// Comparison values may be formulas (=B1); a "formula" rule is written for the range's top-left cell
// and shifted for each other cell, just like Sheets' "custom formula is".

import type { ConditionalRule } from "./conditionalFormats.ts";
import type { Scalar, Value } from "../values/valueTypes.ts";
import { ErrorValue } from "../values/errorValue.ts";
import { compareValues } from "../compare/compareValues.ts";
import { toScalar } from "../coerce/toScalar.ts";
import { toBool } from "../coerce/toBool.ts";
import { toText } from "../coerce/toText.ts";
import { parseNumber } from "../coerce/parseNumber.ts";
import { shiftFormula } from "../edits/shiftFormula.ts";

export interface RuleContext {
  evaluateFormula(text: string): Value;
}

/** dRow/dCol: how far this cell is from the rule range's top-left cell. */
export function matchCondition(rule: ConditionalRule, cell: Scalar, dRow: number, dCol: number, ctx: RuleContext): boolean {
  const operand = (raw: string | undefined): Scalar => {
    if (raw === undefined) return null;
    if (raw.trimStart().startsWith("=")) return toScalar(ctx.evaluateFormula(shiftFormula(raw, dRow, dCol)));
    return parseNumber(raw) ?? raw;
  };
  if (cell instanceof ErrorValue && rule.type !== "formula" && rule.type !== "notEmpty") return false;
  const text = (v: Scalar) => (toText(v) as string).toLowerCase();

  switch (rule.type) {
    case "empty": return cell === null || cell === "";
    case "notEmpty": return !(cell === null || cell === "");
    case "greater": return cell !== null && compareValues(cell, operand(rule.value)) > 0;
    case "greaterOrEqual": return cell !== null && compareValues(cell, operand(rule.value)) >= 0;
    case "less": return cell !== null && compareValues(cell, operand(rule.value)) < 0;
    case "lessOrEqual": return cell !== null && compareValues(cell, operand(rule.value)) <= 0;
    case "equal": return compareValues(cell, operand(rule.value)) === 0;
    case "notEqual": return compareValues(cell, operand(rule.value)) !== 0;
    case "between": {
      if (cell === null) return false;
      const lo = operand(rule.value), hi = operand(rule.value2);
      return compareValues(cell, lo) >= 0 && compareValues(cell, hi) <= 0;
    }
    case "contains": return cell !== null && text(cell).includes(text(operand(rule.value)));
    case "notContains": return !text(cell).includes(text(operand(rule.value)));
    case "startsWith": return cell !== null && text(cell).startsWith(text(operand(rule.value)));
    case "endsWith": return cell !== null && text(cell).endsWith(text(operand(rule.value)));
    case "dataBar": return false; // bars are drawn by dataBars.ts, they don't colour the cell
    case "formula": {
      const f = rule.value ?? "";
      const v = toScalar(ctx.evaluateFormula(shiftFormula(f.trimStart().startsWith("=") ? f : "=" + f, dRow, dCol)));
      const b = toBool(v);
      return b === true;
    }
  }
}
