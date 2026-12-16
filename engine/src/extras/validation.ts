// Data validation: the dropdown choices for a cell, and whether a typed value is allowed.

import type { Validation } from "./cellExtras.ts";
import type { Value } from "../values/valueTypes.ts";
import { ArrayValue } from "../values/arrayValue.ts";
import { ErrorValue } from "../values/errorValue.ts";
import { displayValue } from "../format/displayValue.ts";

export interface FormulaRunner {
  evaluateFormula(text: string): Value;
}

/** The choices shown in the dropdown. A range rule reads the range (or named range) each time. */
export function validationChoices(rule: Validation, wb: FormulaRunner): string[] {
  if (rule.kind === "list") return rule.items.slice();
  const v = wb.evaluateFormula("=" + rule.range);
  const values = v instanceof ArrayValue ? v.flat() : [v];
  const out: string[] = [];
  for (const x of values) {
    if (x === null || x instanceof ErrorValue) continue;
    const text = displayValue(x as never);
    if (text !== "" && !out.includes(text)) out.push(text);
  }
  return out;
}

/** Null if `raw` is allowed (blank always is), otherwise a message saying why not. */
export function checkAgainstRule(rule: Validation, raw: string, wb: FormulaRunner): string | null {
  const text = raw.trim();
  if (text === "") return null;
  const choices = validationChoices(rule, wb);
  if (choices.some((c) => c.toLowerCase() === text.toLowerCase())) return null;
  const shown = choices.length > 6 ? choices.slice(0, 6).join(", ") + ", ..." : choices.join(", ");
  return `"${text}" isn't one of the allowed values: ${shown}`;
}
