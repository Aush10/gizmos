// "B2" or "B2:C4" from two corners (in any order).

const letters = (c: number) => {
  let s = "";
  for (let n = c + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
};

export function toA1Range(r1: number, c1: number, r2: number, c2: number): string {
  const a = letters(Math.min(c1, c2)) + (Math.min(r1, r2) + 1);
  const b = letters(Math.max(c1, c2)) + (Math.max(r1, r2) + 1);
  return a === b ? a : `${a}:${b}`;
}
