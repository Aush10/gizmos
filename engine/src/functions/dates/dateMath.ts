// DAYS, DAYS360, EDATE, EOMONTH, DATEDIF

import type { FunctionSpec } from "../functionSpec.ts";
import { defineScalar } from "../helpers/defineScalar.ts";
import { numArg, boolArg, textArg } from "../helpers/readArgs.ts";
import { err, firstError } from "../../values/errorValue.ts";
import { dateArg } from "./dateArg.ts";
import { partsFromSerial, serialFromParts, daysInMonth } from "./serialDate.ts";

/** Moves a date by whole months, keeping the day but not past the month's end. */
function addMonths(serial: number, months: number) {
  const p = partsFromSerial(serial);
  const total = p.year * 12 + (p.month - 1) + Math.trunc(months);
  const year = Math.floor(total / 12), month = (total % 12) + 1;
  return { year, month, day: Math.min(p.day, daysInMonth(year, month)) };
}

const isLastOfFeb = (p: { month: number; day: number; year: number }) =>
  p.month === 2 && p.day === daysInMonth(p.year, 2);

export const dateMathFunctions: FunctionSpec[] = [
  defineScalar(
    { name: "DAYS", description: "Number of days from start to end.", syntax: "DAYS(end_date, start_date)", minArgs: 2, maxArgs: 2 },
    ([e, s]) => {
      const end = dateArg(e), start = dateArg(s);
      return firstError(end, start) ?? (end as number) - (start as number);
    },
  ),
  defineScalar(
    { name: "DAYS360", description: "Days between dates on a 360-day year (12 months of 30 days). method TRUE = European.", syntax: "DAYS360(start_date, end_date, [method])", minArgs: 2, maxArgs: 3 },
    ([s, e, m]) => {
      const start = dateArg(s), end = dateArg(e), european = boolArg(m, false);
      const bad = firstError(start, end, european);
      if (bad) return bad;
      const a = partsFromSerial(start as number), b = partsFromSerial(end as number);
      let d1 = a.day, d2 = b.day;
      if (european) {
        if (d1 === 31) d1 = 30;
        if (d2 === 31) d2 = 30;
      } else {
        if (isLastOfFeb(a)) { d1 = 30; if (isLastOfFeb(b)) d2 = 30; }
        if (d1 === 31) d1 = 30;
        if (d2 === 31 && d1 >= 30) d2 = 30;
      }
      return (b.year - a.year) * 360 + (b.month - a.month) * 30 + (d2 - d1);
    },
  ),
  defineScalar(
    { name: "EDATE", description: "The date a number of months before or after a date.", syntax: "EDATE(start_date, months)", minArgs: 2, maxArgs: 2 },
    ([s, m]) => {
      const start = dateArg(s), months = numArg(m);
      const bad = firstError(start, months);
      if (bad) return bad;
      const p = addMonths(start as number, months as number);
      return serialFromParts(p.year, p.month, p.day);
    },
  ),
  defineScalar(
    { name: "EOMONTH", description: "Last day of the month, a number of months before or after a date.", syntax: "EOMONTH(start_date, months)", minArgs: 2, maxArgs: 2 },
    ([s, m]) => {
      const start = dateArg(s), months = numArg(m);
      const bad = firstError(start, months);
      if (bad) return bad;
      const p = addMonths(start as number, months as number);
      return serialFromParts(p.year, p.month, daysInMonth(p.year, p.month));
    },
  ),
  defineScalar(
    { name: "DATEDIF", description: 'Time between dates in a unit: "Y", "M", "D", "YM" (months after whole years), "MD" (days after whole months), "YD".', syntax: "DATEDIF(start_date, end_date, unit)", minArgs: 3, maxArgs: 3 },
    ([s, e, u]) => {
      const start = dateArg(s), end = dateArg(e), unit = textArg(u);
      const bad = firstError(start, end, unit);
      if (bad) return bad;
      if ((end as number) < (start as number)) return err("#NUM!", "DATEDIF end date is before the start date");
      const a = partsFromSerial(start as number), b = partsFromSerial(end as number);
      let months = (b.year - a.year) * 12 + (b.month - a.month);
      if (b.day < a.day) months--;
      switch ((unit as string).toUpperCase()) {
        case "D": return (end as number) - (start as number);
        case "M": return months;
        case "Y": return Math.floor(months / 12);
        case "YM": return months % 12;
        case "MD": {
          const back = addMonths(start as number, months);
          return (end as number) - serialFromParts(back.year, back.month, back.day);
        }
        case "YD": {
          const back = addMonths(start as number, Math.floor(months / 12) * 12);
          return (end as number) - serialFromParts(back.year, back.month, back.day);
        }
      }
      return err("#NUM!", 'DATEDIF unit must be "Y", "M", "D", "YM", "MD" or "YD"');
    },
  ),
];
