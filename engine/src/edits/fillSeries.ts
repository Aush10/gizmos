// Works out what autofill puts in new cells, from the cells you dragged from (as typed):
//  - numbers: continue the step (1, 3 -> 5, 7); a single number counts up by one, as in Sheets
//  - dates: continue the step in days (a single date counts up by one day)
//  - month and day names: Jan -> Feb, Monday -> Tuesday
//  - text ending in a number: "Item 1" -> "Item 2"
//  - formulas: copied with references shifted
//  - anything else: the pattern repeats
// `step` is how far each new cell is from the source in rows or columns (for shifting formulas).

import { parseNumber } from "../coerce/parseNumber.ts";
import { parseDateText, partsFromSerial } from "../functions/dates/serialDate.ts";
import { shiftFormula } from "./shiftFormula.ts";
import { continueNamedSeries } from "./namedSeries.ts";

export interface FillDirection { dRows: number; dCols: number }

export function fillSeries(source: string[], count: number, dir: FillDirection): string[] {
  const n = source.length;
  const numbers = source.map((s) => (isFormula(s) ? null : parseNumber(s)));
  const dates = source.map((s) => (isFormula(s) ? null : parseDateText(s)));

  if (numbers.every((x) => x !== null)) {
    const step = n >= 2 ? linearStep(numbers as number[]) : 1;
    if (step !== null) return range(count).map((i) => fmt((numbers[n - 1] as number) + step * (i + 1)));
  }
  if (dates.every((x) => x !== null)) {
    const step = n >= 2 ? linearStep(dates as number[]) : 1;
    if (step !== null) return range(count).map((i) => dateText((dates[n - 1] as number) + step * (i + 1), source[n - 1]));
  }
  const named = source.some(isFormula) ? null : continueNamedSeries(source, count);
  if (named) return named;
  const numbered = source.map((s) => /^(.*?)(\d+)$/.exec(s));
  if (!source.some(isFormula) && numbered.every((m) => m && m[1] === numbered[0]![1] && m[1] !== "")) {
    const nums = numbered.map((m) => Number(m![2]));
    const step = n >= 2 ? linearStep(nums) ?? 1 : 1;
    const width = numbered[n - 1]![2].length;
    const prefix = numbered[0]![1];
    return range(count).map((i) => prefix + String(nums[n - 1] + step * (i + 1)).padStart(width, "0"));
  }
  // Repeat the pattern, shifting formulas by how far each copy moved.
  return range(count).map((i) => {
    const k = i % n;
    const moved = n + i - k; // distance from source cell k to its copy, in cells
    return isFormula(source[k]) ? shiftFormula(source[k], dir.dRows * moved, dir.dCols * moved) : source[k];
  });
}

const isFormula = (s: string) => s.trimStart().startsWith("=");
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const fmt = (x: number) => String(parseFloat(x.toPrecision(15)));

/** The common difference if the values go up (or down) evenly, else null. */
function linearStep(values: number[]): number | null {
  const step = values[1] - values[0];
  for (let i = 2; i < values.length; i++) if (Math.abs(values[i] - values[i - 1] - step) > 1e-9) return null;
  return step;
}

/** Writes a date back in the same style the user typed (ISO or M/D/YYYY). */
function dateText(serial: number, example: string): string {
  const p = partsFromSerial(serial);
  if (/^\s*\d{4}-/.test(example)) return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
  return `${p.month}/${p.day}/${p.year}`;
}
