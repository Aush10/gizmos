// Formula autocomplete: while typing "=SU", suggest SUM, SUMIF... plus your named functions and ranges.
// Pure text logic; the view draws the list.

import { configCatalog } from "./configSuggestions.ts";
import { listFunctions, type Workbook } from "../engine.ts";

export interface Suggestion {
  name: string;
  kind: "function" | "named function" | "library function" | "named range" | "setting";
  syntax: string;
  description: string;
}

export interface SuggestionList {
  /** Where the word being typed starts in the text. */
  start: number;
  items: Suggestion[];
}

/** Everything that can be suggested for this workspace. */
export function catalogFor(wb: Workbook): Suggestion[] {
  const out: Suggestion[] = listFunctions().map((f) => ({ name: f.name, kind: "function", syntax: f.syntax, description: f.description }));
  for (const f of wb.namedFunctions.list()) out.push({ name: f.name, kind: "named function", syntax: `${f.name}(${f.params.join(", ")})`, description: f.description || `= ${f.body}` });
  for (const f of wb.library?.list() ?? []) {
    if (!wb.namedFunctions.has(f.name)) out.push({ name: f.name, kind: "library function", syntax: `${f.name}(${f.params.join(", ")})`, description: f.description || `= ${f.body}` });
  }
  for (const r of wb.namedRanges.list()) out.push({ name: r.name, kind: "named range", syntax: r.name, description: r.description || `= ${r.refersTo}` });
  return out;
}

/** Suggestions for the word just before the caret, or null when there's nothing to suggest. */
export function suggest(text: string, caret: number, catalog: Suggestion[], limit = 8): SuggestionList | null {
  const before = text.slice(0, caret);
  const config = configCatalog(before, catalog); // set when the cell starts with ^^
  if (config) catalog = config;
  else if (!text.trimStart().startsWith("=")) return null;
  if (insideString(before)) return null;
  const m = /[A-Za-z_][A-Za-z0-9_.]*$/.exec(before);
  if (!m) return null;
  const word = m[0].toUpperCase();
  const start = caret - m[0].length;
  if (start > 0 && /[A-Za-z0-9_.!$]/.test(before[start - 1])) return null;
  const starts = catalog.filter((s) => s.name.toUpperCase().startsWith(word));
  const exact = starts.length === 1 && starts[0].name.toUpperCase() === word;
  if (!starts.length || exact) return null;
  // An exact match first, then your own names, then shorter names.
  const rank = (s: Suggestion) => (s.name.toUpperCase() === word ? -1 : s.kind === "function" ? 1 : 0);
  starts.sort((a, b) => rank(a) - rank(b) || a.name.length - b.name.length || a.name.localeCompare(b.name));
  return { start, items: starts.slice(0, limit) };
}

/** Puts a chosen suggestion into the text: functions get an opening bracket. Returns the new text and caret. */
export function applySuggestion(text: string, caret: number, list: SuggestionList, pick: Suggestion): { text: string; caret: number } {
  const insert = pick.kind === "named range" || pick.kind === "setting" ? pick.name : pick.name + "(";
  const next = text.slice(0, list.start) + insert + text.slice(caret);
  return { text: next, caret: list.start + insert.length };
}

function insideString(s: string): boolean {
  return ((s.match(/"/g) ?? []).length % 2) === 1;
}
