// Reads numeric text like "12", "-3.5", "1e3" or "15%" as a number; null if not numeric.

const NUMERIC = /^\s*[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?\s*%?\s*$/;

export function parseNumber(s: string): number | null {
  if (!NUMERIC.test(s)) return null;
  const t = s.trim();
  if (t.endsWith("%")) return Number(t.slice(0, -1)) / 100;
  return Number(t);
}
