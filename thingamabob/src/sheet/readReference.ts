// Reads "=A1", "=Budget!B2" or "='My Trip'!A1". Returns null if it isn't a cell reference.

export interface CellReference { workspace: string | null; address: string }

export function readReference(text: string): CellReference | null {
  const m = /^=\s*(?:(?:'([^']+)'|([^!'"]+))!)?\$?([A-Za-z]{1,2})\$?([1-9]\d*)\s*$/.exec(text.trim());
  return m && { workspace: (m[1] ?? m[2])?.trim() ?? null, address: m[3].toUpperCase() + m[4] };
}
