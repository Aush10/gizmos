// Number formats, checkboxes, dropdowns, colour rules and data bars, applied to the selected cells from the window.
// Every one of them goes through undo.

import {
  setNumberFormat, setCheckbox, setDropdown, type Workbook, type EditHistory, type Validation, type ConditionalRule,
} from "../engine.ts";

export type ExtrasAction =
  | { type: "setFormat"; format: string | null }
  | { type: "setCheckbox"; on: boolean }
  | { type: "setDropdown"; rule: Validation | null }
  | { type: "addRule"; rule: Omit<ConditionalRule, "range"> & { range?: string } }
  | { type: "removeRule"; index: number }
  | { type: "clearExtras" };

export function runExtrasAction(a: ExtrasAction, wb: Workbook, history: EditHistory, range: string): void {
  switch (a.type) {
    case "setFormat":
      history.record(`Format ${range}`, () => setNumberFormat(wb, range, a.format));
      return;
    case "setCheckbox":
      history.record(`${a.on ? "Checkbox" : "Remove checkbox"} ${range}`, () => setCheckbox(wb, range, a.on));
      return;
    case "setDropdown":
      if (a.rule?.kind === "list" && a.rule.items.length === 0) throw new Error("Add at least one choice");
      if (a.rule?.kind === "range") wb.evaluateFormula("=" + a.rule.range); // throws on a bad range
      history.record(`Dropdown ${range}`, () => setDropdown(wb, range, a.rule));
      return;
    case "addRule":
      history.record(`${a.rule.type === "dataBar" ? "Data bars" : "Colour rule"} ${a.rule.range ?? range}`, () =>
        wb.conditionalFormats.add({ ...a.rule, range: a.rule.range ?? range }));
      return;
    case "removeRule":
      history.record(wb.conditionalFormats.rules[a.index]?.type === "dataBar" ? "Remove data bars" : "Remove colour rule", () => wb.conditionalFormats.remove(a.index));
      return;
    case "clearExtras":
      history.record(`Clear formatting ${range}`, () => wb.extras.clear(range));
      return;
  }
}
