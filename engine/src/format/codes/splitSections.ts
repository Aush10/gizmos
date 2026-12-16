// Splits a format code like "0.00;(0.00);-" into its sections, ignoring ; inside "quotes".

export function splitSections(code: string): string[] {
  const out: string[] = [];
  let cur = "", quoted = false;
  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    if (ch === '"') quoted = !quoted;
    if (ch === "\\" && i + 1 < code.length) { cur += ch + code[++i]; continue; }
    if (ch === ";" && !quoted) { out.push(cur); cur = ""; continue; }
    cur += ch;
  }
  out.push(cur);
  return out;
}
