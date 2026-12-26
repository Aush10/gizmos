// Reads shown text as the value behind it: amounts and TRUE/FALSE can be used in maths, everything else is text.

export function asValue(text: string): string | number | boolean {
  if (isCode(text)) return text;
  const t = text.trim();
  if (t === "TRUE" || t === "FALSE") return t === "TRUE";
  const n = Number(t.replace(/^\$/, "").replace(/,(?=\d{3}(\D|$))/g, ""));
  return t !== "" && Number.isFinite(n) ? n : text;
}

/** Digits that are a code, not an amount (007, card numbers): as numbers they would lose digits. */
export function isCode(text: string): boolean {
  return /^\s*(0\d+|\d{16,})\s*$/.test(text);
}
