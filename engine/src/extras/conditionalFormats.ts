// Conditional formatting rules: "if a cell in this range matches, colour it".
// Rules are checked in order; the first match wins (as in Sheets).

export type ConditionType =
  | "greater" | "greaterOrEqual" | "less" | "lessOrEqual" | "equal" | "notEqual"
  | "between" | "contains" | "notContains" | "startsWith" | "endsWith"
  | "empty" | "notEmpty" | "formula"
  /** Not a colour-if rule: draws a bar in each number cell, as long as the value (see dataBars.ts). */
  | "dataBar";

export interface CellStyle {
  /** Background colour, e.g. "#d9ead3" (for a data bar rule, the bar's colour). */
  fill?: string;
  /** Text colour. */
  text?: string;
  bold?: boolean;
  italic?: boolean;
  strike?: boolean;
}

export interface ConditionalRule {
  range: string;
  type: ConditionType;
  /** The value to compare with, as typed: "10", "abc", or a formula "=B1". For "formula", the formula itself. */
  value?: string;
  /** Upper bound for "between". */
  value2?: string;
  style: CellStyle;
}

export class ConditionalFormatList {
  rules: ConditionalRule[] = [];
  private onChange: () => void;

  constructor(onChange: () => void = () => {}) {
    this.onChange = onChange;
  }

  add(rule: ConditionalRule): number {
    this.rules.push(structuredClone(rule));
    this.onChange();
    return this.rules.length - 1;
  }

  update(index: number, rule: ConditionalRule): void {
    if (!this.rules[index]) throw new Error(`No conditional format rule #${index + 1}`);
    this.rules[index] = structuredClone(rule);
    this.onChange();
  }

  remove(index: number): void {
    if (!this.rules[index]) throw new Error(`No conditional format rule #${index + 1}`);
    this.rules.splice(index, 1);
    this.onChange();
  }

  /** Moves a rule up or down the priority order. */
  move(index: number, to: number): void {
    const [r] = this.rules.splice(index, 1);
    if (!r) throw new Error(`No conditional format rule #${index + 1}`);
    this.rules.splice(Math.max(0, Math.min(to, this.rules.length)), 0, r);
    this.onChange();
  }

  replaceAll(rules: ConditionalRule[]): void {
    this.rules = structuredClone(rules);
    this.onChange();
  }

  list(): ConditionalRule[] {
    return structuredClone(this.rules);
  }
}
