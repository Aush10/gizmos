// Dropdown cells (data validation from a list or a range).

import type { Workbook } from "../workbook/workbook.ts";
import type { Validation } from "./cellExtras.ts";
import { parseA1 } from "../parser/cellAddress.ts";
import { validationChoices, checkAgainstRule } from "./validation.ts";

/** Adds a dropdown to cells, e.g. setDropdown(wb, "B2:B6", { kind: "list", items: ["Yes", "No"], strict: true }). */
export function setDropdown(wb: Workbook, range: string, rule: Validation | null): void {
  wb.extras.apply(range, { validation: rule ?? undefined });
}

function ruleAt(wb: Workbook, address: string): Validation | undefined {
  const p = parseA1(address.trim());
  return p ? wb.extras.get(p.row, p.col)?.validation : undefined;
}

/** The dropdown choices for a cell, or null if it has no dropdown. */
export function dropdownChoices(wb: Workbook, address: string): string[] | null {
  const rule = ruleAt(wb, address);
  return rule ? validationChoices(rule, wb) : null;
}

/** For a dropdown cell holding a value that isn't allowed: why. Otherwise null. */
export function validationWarning(wb: Workbook, address: string): string | null {
  const rule = ruleAt(wb, address);
  return rule ? checkAgainstRule(rule, wb.getInput(address), wb) : null;
}
