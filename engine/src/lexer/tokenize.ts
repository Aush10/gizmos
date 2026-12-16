// Splits formula text (without the leading "=") into tokens.

import type { Token } from "./tokenTypes.ts";
import { ParseError } from "../parser/parseError.ts";

const NUMBER = /^(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?/;
const REF = /^\$?[A-Za-z]{1,3}\$?\d+(?![A-Za-z0-9_.(])/;
const RANGE = /^\$?[A-Za-z]{1,3}\$?\d+:\$?[A-Za-z]{1,3}\$?\d+(?![A-Za-z0-9_.(])/;
const SHEET = /^([A-Za-z_][A-Za-z0-9_.]*|'(?:[^']|'')+')!/;
const IDENT = /^[A-Za-z_][A-Za-z0-9_.]*/;
const OPS = ["<>", "<=", ">=", "+", "-", "*", "/", "^", "&", "=", "<", ">", "%"];
const SINGLE: Record<string, Token["type"]> = {
  "(": "open", "[": "open", ")": "close", "]": "close",
  "{": "lbrace", "}": "rbrace", ",": "comma", ";": "semi",
};

export function tokenize(src: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) { i++; continue; }
    const rest = src.slice(i);
    const push = (type: Token["type"], text: string) => {
      tokens.push({ type, text, pos: i });
      i += text.length;
    };

    if (ch === '"') { i = readString(src, i, tokens); continue; }
    if (SINGLE[ch]) { push(SINGLE[ch], ch); continue; }

    let m = SHEET.exec(rest);
    if (m) {
      const name = m[1].startsWith("'") ? m[1].slice(1, -1).replace(/''/g, "'") : m[1];
      tokens.push({ type: "sheet", text: name, pos: i });
      i += m[0].length;
      continue;
    }
    m = NUMBER.exec(rest);
    if (m) { push("number", m[0]); continue; }
    m = RANGE.exec(rest);
    if (m) { push("range", m[0]); continue; }
    m = REF.exec(rest);
    if (m) { push("ref", m[0]); continue; }
    m = IDENT.exec(rest);
    if (m) { push("ident", m[0]); continue; }

    const op = OPS.find((o) => rest.startsWith(o));
    if (op) { push("op", op); continue; }

    throw new ParseError(`Unexpected character "${ch}"`, i);
  }
  tokens.push({ type: "eof", text: "", pos: src.length });
  return tokens;
}

/** Reads a "quoted" string; "" inside means a literal quote. Returns the new index. */
function readString(src: string, start: number, out: Token[]): number {
  let i = start + 1;
  let text = "";
  while (i < src.length) {
    if (src[i] === '"') {
      if (src[i + 1] === '"') { text += '"'; i += 2; continue; }
      out.push({ type: "string", text, pos: start });
      return i + 1;
    }
    text += src[i++];
  }
  throw new ParseError("Text is missing its closing quote", start);
}
