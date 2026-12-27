// Turns copied cells into a list, one value per row. Works for a single column or a single row of cells.

export function splitPaste(text: string): string[] {
  const lines = text.replace(/\r\n?/g, "\n").replace(/\n$/, "").split("\n").map((l) => l.split("\t"));
  if (lines.length === 1) return lines[0];
  if (lines.some((l) => l.length > 1)) throw new Error("Copy one column or one row of cells at a time.");
  return lines.map((l) => l[0]);
}
