// Rewrites a formula for a new position, the way copy/paste and autofill do in Sheets:
// "=A1+$B$1" moved one row down becomes "=A2+$B$1". Spacing and everything else stay as typed.
// A reference pushed off the sheet becomes #REF!.

import { tokenize } from "../lexer/tokenize.ts";
import { shiftReference } from "./shiftReference.ts";

export function shiftFormula(raw: string, dRows: number, dCols: number): string {
  const eq = raw.indexOf("=");
  if (eq < 0 || raw.slice(0, eq).trim() !== "" || (dRows === 0 && dCols === 0)) return raw;
  const body = raw.slice(eq + 1);
  let tokens;
  try {
    tokens = tokenize(body);
  } catch {
    return raw; // a broken formula is copied as it is
  }
  let out = "", last = 0;
  for (const t of tokens) {
    if (t.type !== "ref" && t.type !== "range") continue;
    const moved = t.text.split(":").map((part) => shiftReference(part, dRows, dCols));
    out += body.slice(last, t.pos) + (moved.includes(null) ? "#REF!" : moved.join(":"));
    last = t.pos + t.text.length;
  }
  return raw.slice(0, eq + 1) + out + body.slice(last);
}
