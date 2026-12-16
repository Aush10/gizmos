// Converts between A1-style addresses and zero-based row/column numbers.

export interface CellPos {
  row: number;
  col: number;
}

const A1 = /^\$?([A-Za-z]{1,3})\$?(\d+)$/;

export function lettersToCol(letters: string): number {
  let n = 0;
  for (const ch of letters.toUpperCase()) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}

export function colToLetters(col: number): string {
  let s = "";
  for (let n = col + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  }
  return s;
}

export function isA1(text: string): boolean {
  return A1.test(text);
}

/** "B3" -> { row: 2, col: 1 }. Returns null if not an address. */
export function parseA1(text: string): CellPos | null {
  const m = A1.exec(text);
  if (!m || Number(m[2]) < 1) return null;
  return { row: Number(m[2]) - 1, col: lettersToCol(m[1]) };
}

export function toA1(row: number, col: number): string {
  return colToLetters(col) + (row + 1);
}
