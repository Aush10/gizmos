// Which cells a formula uses, for the cell tracker. Named ranges and named functions are followed
// down to the real cells behind them. Works on half-typed formulas too.

import type { Token } from "../lexer/tokenTypes.ts";
import type { Workbook } from "../workbook/workbook.ts";
import { tokenize } from "../lexer/tokenize.ts";
import { parseBlock, blockToText, type CellBlock } from "../edits/cellBlock.ts";
import { localNames } from "./localNames.ts";

export interface UsedCells {
  /** Plain address, without $ signs: "A1" or "A1:B3". */
  address: string;
  block: CellBlock;
  /** The other workspace it's in, if the formula said one (Budget!A1). */
  sheet: string | null;
  /** The named range or function in the formula that led here, if any. */
  via: string | null;
}

/** Every cell or range `text` uses, in the order it's written, each listed once. Empty if it isn't a formula. */
export function usedCells(wb: Workbook, text: string): UsedCells[] {
  if (!text.trimStart().startsWith("=")) return [];
  const found = new Map<string, UsedCells>();
  const followed = new Set<string>();

  const scan = (formula: string, via: string | null, params: string[]) => {
    const tokens = readTokens(formula);
    const local = localNames(tokens);
    for (const p of params) local.add(p.toUpperCase());
    tokens.forEach((t, i) => {
      if (t.type === "ref" || t.type === "range") {
        const before = tokens[i - 1];
        add(t.text, before?.type === "sheet" ? before.text : null, via);
      } else if (t.type === "ident" && !local.has(t.text.toUpperCase())) follow(t.text, via);
    });
  };

  const add = (ref: string, sheet: string | null, via: string | null) => {
    let block: CellBlock;
    try {
      block = parseBlock(ref);
    } catch {
      return; // something like A0
    }
    const address = blockToText(block);
    const other = sheet && sheet.toUpperCase() !== wb.name.toUpperCase() ? sheet : null;
    const key = `${other?.toUpperCase() ?? ""}!${address}`;
    if (!found.has(key)) found.set(key, { address, block, sheet: other, via });
  };

  const follow = (name: string, via: string | null) => {
    const key = name.toUpperCase();
    if (followed.has(key)) return;
    const range = wb.namedRanges.get(name);
    const fn = range ? undefined : wb.namedFunctions.get(name) ?? wb.library?.get(name);
    if (!range && !fn) return;
    followed.add(key);
    if (range) scan(range.refersTo, via ?? range.name, []);
    else if (fn) scan(fn.body, via ?? fn.name, fn.params);
  };

  scan(text.trimStart().slice(1), null, []);
  return [...found.values()];
}

/** Splits a formula into tokens; while text is still missing its closing quote, reads the part before it. */
function readTokens(formula: string): Token[] {
  const body = formula.replace(/^\s*=/, "");
  try {
    return tokenize(body);
  } catch (e) {
    const pos = (e as { pos?: number }).pos;
    if (!pos) return [];
    try {
      return tokenize(body.slice(0, pos));
    } catch {
      return [];
    }
  }
}
