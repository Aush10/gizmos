// Turns "$1,234.50" into "1234.50" for number fields.

export function toNumberText(value: string): string {
  const plain = value.trim().replace(/^(-?)\s*[$€£]\s*/, "$1").replace(/,(?=\d{3}(\D|$))/g, "");
  if (plain === "" || !Number.isFinite(Number(plain))) throw new Error(`"${value}" isn't a number.`);
  return plain;
}
