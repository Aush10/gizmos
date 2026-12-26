// When cells move (cut and paste, or dragging), everything that pointed at them follows, like in Sheets:
// move A1 to C1 and "=A1*2" elsewhere becomes "=C1*2". $ locks don't matter here, because the cell itself moved.
// A range follows only if all of it moved. Formulas in other workspaces are left alone (undo couldn't reach them).

import type { Workbook } from "../workbook/workbook.ts";
import { tokenize } from "../lexer/tokenize.ts";
import { shiftReference } from "./shiftReference.ts";
import { parseBlock, type CellBlock } from "./cellBlock.ts";

/** Points everything in the workspace that referred to `from` at its new place, `dRows`/`dCols` away. */
export function moveReferences(wb: Workbook, from: CellBlock, dRows: number, dCols: number): void {
  if (dRows === 0 && dCols === 0) return;
  const formula = (text: string) => moveInFormula(text, from, dRows, dCols, wb.name);
  const range = (text: string) => moveInBody(text, from, dRows, dCols, wb.name);

  for (const [address, raw] of Object.entries(wb.inputs())) {
    const next = formula(raw);
    if (next !== raw) wb.setCell(address, next, { skipValidation: true });
  }
  for (const n of wb.namedRanges.list()) {
    const next = range(n.refersTo);
    if (next !== n.refersTo) wb.defineNamedRange(n.name, next, n.description);
  }
  wb.conditionalFormats.rules.forEach((rule, i) => {
    const next = range(rule.range);
    if (next !== rule.range) wb.conditionalFormats.update(i, { ...rule, range: next });
  });
  for (const [address, extras] of Object.entries(wb.extras.toRecord())) {
    const v = extras.validation;
    if (v?.kind !== "range") continue;
    const next = range(v.range);
    if (next !== v.range) wb.extras.apply(address, { validation: { ...v, range: next } });
  }
}

/** The same for one cell's text; anything that isn't a formula comes back unchanged. */
export function moveInFormula(raw: string, from: CellBlock, dRows: number, dCols: number, sheetName: string): string {
  const eq = raw.indexOf("=");
  if (eq < 0 || raw.slice(0, eq).trim() !== "") return raw;
  return raw.slice(0, eq + 1) + moveInBody(raw.slice(eq + 1), from, dRows, dCols, sheetName);
}

function moveInBody(body: string, from: CellBlock, dRows: number, dCols: number, sheetName: string): string {
  let tokens;
  try {
    tokens = tokenize(body);
  } catch {
    return body; // a broken formula stays as it is
  }
  let out = "", last = 0;
  tokens.forEach((t, i) => {
    if (t.type !== "ref" && t.type !== "range") return;
    const sheet = tokens[i - 1]?.type === "sheet" ? tokens[i - 1].text : null;
    if (sheet !== null && sheet.toUpperCase() !== sheetName.toUpperCase()) return;
    const b = parseBlock(t.text);
    if (b.r1 < from.r1 || b.r2 > from.r2 || b.c1 < from.c1 || b.c2 > from.c2) return;
    const moved = t.text.split(":").map((part) => moveOne(part, dRows, dCols));
    out += body.slice(last, t.pos) + moved.join(":");
    last = t.pos + t.text.length;
  });
  return out + body.slice(last);
}

/** Shifts "$A$1" as if it had no locks, then puts the locks back. */
function moveOne(ref: string, dRows: number, dCols: number): string {
  const [, colLock, letters, rowLock, digits] = /^(\$?)([A-Za-z]+)(\$?)(\d+)$/.exec(ref)!;
  const moved = shiftReference(letters + digits, dRows, dCols);
  if (moved === null) return "#REF!";
  const [, col, row] = /^([A-Z]+)(\d+)$/i.exec(moved)!;
  return colLock + col + rowLock + row;
}
