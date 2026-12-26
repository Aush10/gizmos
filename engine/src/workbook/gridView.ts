// A snapshot of everything a UI needs to draw the grid.

import type { Scalar } from "../values/valueTypes.ts";
import type { Workbook } from "./workbook.ts";
import type { CellStyle } from "../extras/conditionalFormats.ts";
import { ErrorValue } from "../values/errorValue.ts";
import { toA1 } from "../parser/cellAddress.ts";
import { styleForCell } from "../extras/styleForCell.ts";
import { dataBarScales, dataBarAt, type DataBar } from "../extras/dataBars.ts";
import { gridConfig, configStyleAt } from "../config/gridConfig.ts";
import { barsAt, type CellBars } from "../config/barEdges.ts";
import { validationChoices, checkAgainstRule } from "../extras/validation.ts";

export interface CellView {
  address: string;
  /** What the user typed (empty for spilled cells). */
  input: string;
  value: Scalar;
  display: string;
  /** True when the value came from a formula's spill, not this cell. */
  spilled: boolean;
  /** Explanation when the value is an error. */
  error: string | null;
  /** Draw as a tick box (ticked when value is TRUE). */
  checkbox: boolean;
  /** Dropdown choices, or null if the cell has no dropdown. */
  dropdown: string[] | null;
  /** Why the value isn't allowed by the cell's dropdown (non-strict rules only), else null. */
  warning: string | null;
  /** Colours from configuration cells and conditional formatting, or null. */
  style: CellStyle | null;
  /** A data bar to draw behind the value, or null. */
  bar: DataBar | null;
  /** True for a configuration cell (starts with ^^). */
  config: boolean;
  /** Bars drawn round the cell by ^^ bargrid, or null. */
  bars: CellBars | null;
}

export function buildGridView(wb: Workbook): CellView[][] {
  const rules = wb.conditionalFormats.rules;
  const scales = dataBarScales(rules, wb);
  const config = gridConfig(wb);
  const out: CellView[][] = [];
  for (let r = 0; r < wb.rows; r++) {
    const row: CellView[] = [];
    for (let c = 0; c < wb.cols; c++) {
      const address = toA1(r, c);
      const entry = wb.entryAt(r, c);
      const extras = wb.extras.get(r, c);
      const value = wb.valueAt(r, c);
      const rule = extras?.validation;
      row.push({
        address,
        input: entry?.raw ?? "",
        value,
        display: wb.displayAt(r, c),
        spilled: !entry && value !== null,
        error: value instanceof ErrorValue ? value.message || value.code : config.problems.get(address) ?? null,
        checkbox: !!extras?.checkbox,
        dropdown: rule ? validationChoices(rule, wb) : null,
        warning: rule ? checkAgainstRule(rule, entry?.raw ?? "", wb) : null,
        style: configStyleAt(config, r, c, rules.length ? styleForCell(rules, r, c, value, wb) : null),
        bar: scales.length ? dataBarAt(scales, r, c, value) : null,
        config: entry?.kind === "config",
        bars: config.bars.length ? barsAt(config.bars, r, c) : null,
      });
    }
    out.push(row);
  }
  return out;
}
