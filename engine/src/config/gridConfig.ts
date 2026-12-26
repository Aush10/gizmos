// Everything the configuration cells ask for, worked out once per redraw.
// Cells are read row by row; where two disagree, the later one wins. BG always sits underneath.

import type { Workbook } from "../workbook/workbook.ts";
import type { CellStyle } from "../extras/conditionalFormats.ts";
import type { CellBlock } from "../edits/cellBlock.ts";
import type { ConfigColour } from "./configTypes.ts";
import type { BarGrid } from "./barEdges.ts";
import { toA1 } from "../parser/cellAddress.ts";
import { findArea } from "./findArea.ts";
import { readableText } from "./readableText.ts";

interface Paint { fill: ConfigColour; text?: ConfigColour }

export interface GridConfig {
  background: Paint | null;
  areas: (Paint & { block: CellBlock })[];
  bars: BarGrid[];
  /** Address -> why that configuration cell isn't working. */
  problems: Map<string, string>;
}

export function gridConfig(wb: Workbook): GridConfig {
  const out: GridConfig = { background: null, areas: [], bars: [], problems: new Map() };
  for (const { row, col, entry } of wb.configCells()) {
    if (entry.problem) out.problems.set(toA1(row, col), entry.problem);
    for (const c of entry.commands) {
      try {
        if (c.name === "color" && c.what === "BG") out.background = c;
        else if (c.name === "color" && c.what !== "BG") {
          const block = findArea(c.what, wb, row, col);
          if (block) out.areas.push({ block, fill: c.fill, text: c.text });
        } else if (c.name === "bargrid") {
          const block = c.area ? findArea(c.area, wb, row, col) : { r1: 0, c1: 0, r2: wb.rows - 1, c2: wb.cols - 1 };
          if (block) out.bars.push({ block, rows: c.rows, cols: c.cols, bar: { colour: c.colour, thickness: c.thickness } });
        }
      } catch (e) {
        out.problems.set(toA1(row, col), (e as Error).message);
      }
    }
  }
  return out;
}

/** One cell's colours: configuration colours, with a matching colour rule (if any) on top. */
export function configStyleAt(config: GridConfig, row: number, col: number, rule: CellStyle | null): CellStyle | null {
  const inside = ({ block: b }: { block: CellBlock }) => row >= b.r1 && row <= b.r2 && col >= b.c1 && col <= b.c2;
  const paint = config.areas.filter(inside).at(-1) ?? config.background;
  if (!paint) return rule;
  const fill = rule?.fill ?? paint.fill ?? undefined;
  const text = rule?.text ?? paint.text ?? (fill && readableText(fill));
  const style = { ...rule, ...(fill && { fill }), ...(text && { text }) };
  return Object.keys(style).length ? style : null;
}
