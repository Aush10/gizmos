// Shows a number without floating point noise (0.1+0.2 shows as 0.3).

export function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return "#NUM!";
  return String(parseFloat(n.toPrecision(15)));
}
