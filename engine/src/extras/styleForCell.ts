// The conditional style for one cell: the style of the first rule whose range contains it and matches.

import type { CellStyle, ConditionalRule } from "./conditionalFormats.ts";
import type { Scalar } from "../values/valueTypes.ts";
import { parseBlock } from "../edits/cellBlock.ts";
import { matchCondition, type RuleContext } from "./matchCondition.ts";

export function styleForCell(rules: ConditionalRule[], row: number, col: number, value: Scalar, ctx: RuleContext): CellStyle | null {
  for (const rule of rules) {
    let b;
    try {
      b = parseBlock(rule.range);
    } catch {
      continue;
    }
    if (row < b.r1 || row > b.r2 || col < b.c1 || col > b.c2) continue;
    if (matchCondition(rule, value, row - b.r1, col - b.c1, ctx)) return rule.style;
  }
  return null;
}
