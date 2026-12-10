// Dates are numbers, as in Sheets: days since 12/30/1899 (so 1 = 12/31/1899).
// The fraction is the time of day (0.5 = noon).

const EPOCH = Date.UTC(1899, 11, 30);
const DAY_MS = 86_400_000;

/** Month and day may overflow, e.g. month 13 = January of next year. */
export function serialFromParts(year: number, month: number, day: number): number {
  return Math.round((Date.UTC(year, month - 1, day) - EPOCH) / DAY_MS);
}

export function partsFromSerial(serial: number) {
  const d = new Date(EPOCH + Math.floor(serial) * DAY_MS);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(), weekday: d.getUTCDay() };
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Today's date (local time) as a serial. */
export function serialFromLocalDate(now: Date): number {
  return serialFromParts(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

const ISO = /^\s*(\d{4})-(\d{1,2})-(\d{1,2})\s*$/;
const US = /^\s*(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})\s*$/;

/** Reads "2026-12-09" or "12/9/2026" (US order). Null if it's not a date. */
export function parseDateText(text: string): number | null {
  let y: number, m: number, d: number;
  const iso = ISO.exec(text), us = US.exec(text);
  if (iso) [y, m, d] = [Number(iso[1]), Number(iso[2]), Number(iso[3])];
  else if (us) [m, d, y] = [Number(us[1]), Number(us[2]), Number(us[3].length === 2 ? "20" + us[3] : us[3])];
  else return null;
  if (m < 1 || m > 12 || d < 1 || d > daysInMonth(y, m)) return null;
  return serialFromParts(y, m, d);
}
