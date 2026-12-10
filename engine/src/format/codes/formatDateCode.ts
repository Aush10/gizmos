// Formats a date serial with date/time pieces: yyyy yy mmmm mmm mm m dddd ddd dd d hh h mm ss AM/PM.
// "m"/"mm" means minutes when it follows an hour or comes before seconds, as in Sheets.

import type { CodeToken } from "./codeTokens.ts";
import { partsFromSerial } from "../../functions/dates/serialDate.ts";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const pad = (n: number) => String(n).padStart(2, "0");

export function formatDateCode(serial: number, tokens: CodeToken[]): string {
  const p = partsFromSerial(serial);
  const secs = Math.round((serial - Math.floor(serial)) * 86400);
  const h24 = Math.floor(secs / 3600) % 24, min = Math.floor((secs % 3600) / 60), sec = secs % 60;
  const twelveHour = tokens.some((t) => t.kind === "date" && /^(am\/pm|a\/p)$/i.test(t.part));
  const hour = twelveHour ? (h24 % 12 || 12) : h24;
  const dateTokens = tokens.map((t, i) => ({ t, i })).filter((x) => x.t.kind === "date");

  let out = "";
  tokens.forEach((t, i) => {
    if (t.kind === "literal") { out += t.text; return; }
    if (t.kind === "comma") { out += ","; return; }
    if (t.kind === "point") { out += "."; return; }
    if (t.kind !== "date") return;
    const part = t.part.toLowerCase();
    const pos = dateTokens.findIndex((x) => x.i === i);
    const prev = dateTokens[pos - 1]?.t as { part: string } | undefined;
    const next = dateTokens[pos + 1]?.t as { part: string } | undefined;
    const isMinute = (part === "m" || part === "mm") &&
      (/^h/i.test(prev?.part ?? "") || /^s/i.test(next?.part ?? ""));
    if (isMinute) { out += part === "mm" ? pad(min) : String(min); return; }
    switch (part) {
      case "yyyy": out += String(p.year); break;
      case "yy": out += pad(p.year % 100); break;
      case "mmmmm": out += MONTHS[p.month - 1][0]; break;
      case "mmmm": out += MONTHS[p.month - 1]; break;
      case "mmm": out += MONTHS[p.month - 1].slice(0, 3); break;
      case "mm": out += pad(p.month); break;
      case "m": out += String(p.month); break;
      case "dddd": out += DAYS[p.weekday]; break;
      case "ddd": out += DAYS[p.weekday].slice(0, 3); break;
      case "dd": out += pad(p.day); break;
      case "d": out += String(p.day); break;
      case "hh": out += pad(hour); break;
      case "h": out += String(hour); break;
      case "ss": out += pad(sec); break;
      case "s": out += String(sec); break;
      case "am/pm": out += h24 < 12 ? (t.part === "am/pm" ? "am" : "AM") : (t.part === "am/pm" ? "pm" : "PM"); break;
      case "a/p": out += h24 < 12 ? (t.part === "a/p" ? "a" : "A") : (t.part === "a/p" ? "p" : "P"); break;
    }
  });
  return out;
}
