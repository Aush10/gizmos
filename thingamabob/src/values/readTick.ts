// Reads a value as ticked or not ticked.

export function readTick(value: string): boolean {
  const v = value.trim().toLowerCase();
  if (["true", "yes", "y", "1", "on", "x", "✓"].includes(v)) return true;
  if (["false", "no", "n", "0", "off"].includes(v)) return false;
  throw new Error(`"${value}" isn't TRUE or FALSE.`);
}
