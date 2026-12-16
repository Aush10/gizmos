// Moves one A1 reference by some rows/columns, keeping $-locked parts where they are.
// Returns null when the moved reference would fall off the top or left of the sheet.

const REF_PARTS = /^(\$?)([A-Za-z]{1,3})(\$?)(\d+)$/;

import { lettersToCol, colToLetters } from "../parser/cellAddress.ts";

export function shiftReference(ref: string, dRows: number, dCols: number): string | null {
  const m = REF_PARTS.exec(ref);
  if (!m) return ref;
  const [, colLock, letters, rowLock, digits] = m;
  const col = colLock ? lettersToCol(letters) : lettersToCol(letters) + dCols;
  const row = rowLock ? Number(digits) : Number(digits) + dRows;
  if (col < 0 || row < 1) return null;
  return `${colLock}${colToLetters(col)}${rowLock}${row}`;
}
