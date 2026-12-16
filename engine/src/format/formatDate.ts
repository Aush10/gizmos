// Shows a date serial as M/D/YYYY (and the time, for date-times).

import { partsFromSerial } from "../functions/dates/serialDate.ts";

export function formatDate(serial: number, withTime = false): string {
  const p = partsFromSerial(serial);
  const date = `${p.month}/${p.day}/${p.year}`;
  if (!withTime) return date;
  const secs = Math.round((serial - Math.floor(serial)) * 86400);
  const hh = Math.floor(secs / 3600), mm = Math.floor((secs % 3600) / 60), ss = secs % 60;
  return `${date} ${hh}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
}
