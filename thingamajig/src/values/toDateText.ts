// Turns Gizmo's 12/9/2026 (month first) into the 2026-12-09 that date fields need.

export function toDateText(value: string): string {
  const v = value.trim();
  const us = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(v);
  const iso = us ? `${us[3]}-${us[1].padStart(2, "0")}-${us[2].padStart(2, "0")}` : v;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) throw new Error(`"${value}" isn't a date like 12/9/2026.`);
  return iso;
}
