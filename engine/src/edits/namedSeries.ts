// Month and weekday names for autofill: Jan → Feb, Monday → Tuesday, keeping the way you wrote them
// (JAN, jan, Jan). Wraps around (Dec → Jan, Sun → Mon).

const LISTS = [
  ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
];

/** Continues a run of month or day names, or returns null if the source isn't one. */
export function continueNamedSeries(source: string[], count: number): string[] | null {
  for (const list of LISTS) {
    const lower = list.map((x) => x.toLowerCase());
    const idx = source.map((s) => lower.indexOf(s.trim().toLowerCase()));
    if (idx.some((i) => i < 0)) continue;
    const n = list.length;
    const step = idx.length >= 2 ? (idx[1] - idx[0] + n) % n : 1;
    for (let i = 2; i < idx.length; i++) if ((idx[i] - idx[i - 1] + n) % n !== step) return null;
    const last = idx[idx.length - 1];
    const style = caseOf(source[source.length - 1].trim());
    return Array.from({ length: count }, (_, i) => style(list[(last + step * (i + 1)) % n]));
  }
  return null;
}

function caseOf(example: string): (s: string) => string {
  if (example === example.toUpperCase()) return (s) => s.toUpperCase();
  if (example === example.toLowerCase()) return (s) => s.toLowerCase();
  return (s) => s;
}
