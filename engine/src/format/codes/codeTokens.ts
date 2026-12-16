// Splits one format-code section into pieces: placeholders (0 # ?), symbols (. , % E+ @)
// and literal text ("quoted", \escaped, or plain characters like $ or -).

export type CodeToken =
  | { kind: "digit"; ch: "0" | "#" | "?" }
  | { kind: "point" }
  | { kind: "comma" }
  | { kind: "percent" }
  | { kind: "exp"; sign: "+" | "-" }
  | { kind: "text" }
  | { kind: "date"; part: string }
  | { kind: "literal"; text: string };

const DATE_PARTS = /^(yyyy|yy|mmmmm|mmmm|mmm|mm|m|dddd|ddd|dd|d|hh|h|ss|s|am\/pm|a\/p)/i;

export function codeTokens(section: string): CodeToken[] {
  const out: CodeToken[] = [];
  let i = 0;
  while (i < section.length) {
    const ch = section[i];
    const rest = section.slice(i);
    if (ch === '"') {
      const end = section.indexOf('"', i + 1);
      const stop = end < 0 ? section.length : end;
      out.push({ kind: "literal", text: section.slice(i + 1, stop) });
      i = stop + 1;
    } else if (ch === "\\") { out.push({ kind: "literal", text: section[i + 1] ?? "" }); i += 2; }
    else if (ch === "_") { out.push({ kind: "literal", text: " " }); i += 2; }
    else if (ch === "*") { i += 2; }
    else if (ch === "[") { const end = section.indexOf("]", i); i = end < 0 ? section.length : end + 1; }
    else if (ch === "0" || ch === "#" || ch === "?") { out.push({ kind: "digit", ch }); i++; }
    else if (ch === ".") { out.push({ kind: "point" }); i++; }
    else if (ch === ",") { out.push({ kind: "comma" }); i++; }
    else if (ch === "%") { out.push({ kind: "percent" }); i++; }
    else if (ch === "@") { out.push({ kind: "text" }); i++; }
    else if (/^E[+-]/i.test(rest)) { out.push({ kind: "exp", sign: rest[1] as "+" | "-" }); i += 2; }
    else {
      const m = DATE_PARTS.exec(rest);
      if (m) { out.push({ kind: "date", part: m[1] }); i += m[1].length; }
      else { out.push({ kind: "literal", text: ch }); i++; }
    }
  }
  return out;
}
