// Turns a Sheets wildcard pattern into a RegExp: * = any text, ? = one character, ~ escapes.

export function hasWildcard(s: string): boolean {
  return /[*?]/.test(s);
}

export function wildcardToRegex(pattern: string): RegExp {
  let out = "";
  for (let i = 0; i < pattern.length; i++) {
    const ch = pattern[i];
    if (ch === "~" && i + 1 < pattern.length) out += escape(pattern[++i]);
    else if (ch === "*") out += ".*";
    else if (ch === "?") out += ".";
    else out += escape(ch);
  }
  return new RegExp(`^${out}$`, "is");
}

function escape(ch: string): string {
  return ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
