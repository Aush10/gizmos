// Formats a number with placeholders: 0 (always a digit), # (digit if needed), ? (digit or space),
// "," for thousands (or, at the end, divide by 1000), "%" (times 100) and E+ (scientific).
// Literal text between placeholders stays in place, so "000-0000" works.

import type { CodeToken } from "./codeTokens.ts";

type Digit = Extract<CodeToken, { kind: "digit" }>;

export function formatNumberCode(value: number, tokens: CodeToken[]): string {
  const pointAt = tokens.findIndex((t) => t.kind === "point");
  const expAt = tokens.findIndex((t) => t.kind === "exp");
  const numEnd = expAt >= 0 ? expAt : tokens.length;
  const intTokens = tokens.slice(0, pointAt >= 0 ? pointAt : numEnd);
  const fracTokens = pointAt >= 0 ? tokens.slice(pointAt + 1, numEnd) : [];
  const expTokens = expAt >= 0 ? tokens.slice(expAt + 1) : [];

  let v = Math.abs(value);
  v *= 100 ** tokens.filter((t) => t.kind === "percent").length;
  v /= 1000 ** trailingCommas(tokens.slice(0, numEnd));
  const grouping = hasGroupingComma(intTokens);
  const fracDigits = fracTokens.filter((t) => t.kind === "digit") as Digit[];
  const intDigits = intTokens.filter((t) => t.kind === "digit") as Digit[];

  let exponent = 0;
  if (expAt >= 0 && v !== 0) {
    exponent = Math.floor(Math.log10(v)) - Math.max(intDigits.length - 1, 0);
    v /= 10 ** exponent;
  }

  const fixed = v.toFixed(fracDigits.length);
  let [intStr, fracStr = ""] = fixed.split(".");
  if (intStr === "0" && !intDigits.some((d) => d.ch === "0")) intStr = "";

  let out = fillInteger(intTokens, intStr, grouping);
  if (pointAt >= 0) out += "." + fillFraction(fracTokens, fracStr);
  if (expAt >= 0) {
    const sign = exponent < 0 ? "-" : (tokens[expAt] as { sign: string }).sign === "+" ? "+" : "";
    const width = expTokens.filter((t) => t.kind === "digit").length || 1;
    out += "E" + sign + String(Math.abs(exponent)).padStart(width, "0") + literalsOf(expTokens.filter((t) => t.kind !== "digit"));
  }
  return out.replace(/\.$/, "");
}

function trailingCommas(tokens: CodeToken[]): number {
  let n = 0;
  for (let i = tokens.length - 1; i >= 0 && tokens[i].kind !== "digit"; i--) if (tokens[i].kind === "comma") n++;
  return n;
}

function hasGroupingComma(tokens: CodeToken[]): boolean {
  const first = tokens.findIndex((t) => t.kind === "digit");
  let last = -1;
  tokens.forEach((t, i) => { if (t.kind === "digit") last = i; });
  return tokens.some((t, i) => t.kind === "comma" && i > first && i < last);
}

/** Fills integer placeholders right-to-left; extra digits go before the first placeholder. */
function fillInteger(tokens: CodeToken[], digits: string, grouping: boolean): string {
  const firstDigit = tokens.findIndex((t) => t.kind === "digit");
  let lastDigit = -1;
  tokens.forEach((t, i) => { if (t.kind === "digit") lastDigit = i; });
  const parts: string[] = [];
  let d = digits.length - 1;
  for (let i = tokens.length - 1; i >= 0; i--) {
    const t = tokens[i];
    if (t.kind === "digit") {
      if (d >= 0) parts.unshift(digits[d--]);
      else if (t.ch === "0") parts.unshift("0");
      else if (t.ch === "?") parts.unshift(" ");
      if (i === firstDigit && d >= 0) { parts.unshift(digits.slice(0, d + 1)); d = -1; }
    } else if (t.kind === "literal") parts.unshift(t.text);
    else if (t.kind === "percent") parts.unshift("%");
    else if (t.kind === "comma" && (i < firstDigit || i > lastDigit)) continue;
  }
  if (firstDigit < 0 && digits) parts.push(digits);
  let s = parts.join("");
  if (grouping) s = groupThousands(s);
  return s;
}

function groupThousands(s: string): string {
  return s.replace(/\d+/, (run) => run.replace(/\B(?=(\d{3})+(?!\d))/g, ","));
}

/** Fills decimal placeholders left-to-right; # drops trailing zeros, ? turns them into spaces. */
function fillFraction(tokens: CodeToken[], digits: string): string {
  let out = "", d = 0;
  const lastNonZero = digits.replace(/0+$/, "").length;
  for (const t of tokens) {
    if (t.kind === "digit") {
      const ch = digits[d] ?? "0";
      if (t.ch === "0" || d < lastNonZero) out += ch;
      else if (t.ch === "?") out += " ";
      d++;
    } else if (t.kind === "literal") out += t.text;
    else if (t.kind === "percent") out += "%";
  }
  return out;
}

function literalsOf(tokens: CodeToken[]): string {
  return tokens.map((t) => (t.kind === "literal" ? t.text : "")).join("");
}
