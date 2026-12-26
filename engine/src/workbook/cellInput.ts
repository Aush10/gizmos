// Reads what the user typed into a cell: a formula (starts with =), a number, TRUE/FALSE, or text.
// ^^ at the start makes it a configuration cell, like ^^ color(BG, WH): it sets up the grid and has no value.
// Dates like 2026-12-09 or 12/9/2026 become date numbers shown as dates.
// Start with ' to force text, e.g. '=not a formula

import type { Node } from "../parser/astNodes.ts";
import type { Scalar } from "../values/valueTypes.ts";
import { parseFormula } from "../parser/parseFormula.ts";
import { ParseError } from "../parser/parseError.ts";
import { parseNumber } from "../coerce/parseNumber.ts";
import { err, ErrorValue } from "../values/errorValue.ts";
import { parseDateText } from "../functions/dates/serialDate.ts";
import type { CellFormat } from "../format/cellFormat.ts";
import type { ConfigCommand } from "../config/configTypes.ts";
import { isConfigText, parseConfig } from "../config/parseConfig.ts";
import { inferFormat } from "./inferFormat.ts";

/** problem: why the line couldn't be read (commands is then empty), else null. */
export type ConfigEntry = { raw: string; kind: "config"; commands: ConfigCommand[]; problem: string | null; format?: undefined };

export type CellEntry =
  | ConfigEntry
  | { raw: string; kind: "value"; value: Scalar; format?: CellFormat }
  | { raw: string; kind: "formula"; ast: Node; format?: CellFormat }
  | { raw: string; kind: "badFormula"; error: ErrorValue; format?: undefined };

/** Returns null for an empty cell. */
export function parseCellInput(raw: string): CellEntry | null {
  if (raw.trim() === "") return null;
  if (raw.startsWith("'")) return { raw, kind: "value", value: raw.slice(1) };
  if (raw.trimStart().startsWith("=")) return parseFormulaCell(raw);
  if (isConfigText(raw)) return parseConfigCell(raw);
  const n = parseNumber(raw);
  if (n !== null) return { raw, kind: "value", value: n };
  const date = parseDateText(raw);
  if (date !== null) return { raw, kind: "value", value: date, format: "date" };
  const upper = raw.trim().toUpperCase();
  if (upper === "TRUE" || upper === "FALSE") return { raw, kind: "value", value: upper === "TRUE" };
  return { raw, kind: "value", value: raw };
}

function parseFormulaCell(raw: string): CellEntry {
  try {
    const ast = parseFormula(raw);
    return { raw, kind: "formula", ast, format: inferFormat(ast) ?? undefined };
  } catch (e) {
    if (!(e instanceof ParseError)) throw e;
    return { raw, kind: "badFormula", error: err("#ERROR!", `Formula parse error: ${e.message}`) };
  }
}

function parseConfigCell(raw: string): ConfigEntry {
  try {
    return { raw, kind: "config", commands: parseConfig(raw), problem: null };
  } catch (e) {
    return { raw, kind: "config", commands: [], problem: (e as Error).message };
  }
}
