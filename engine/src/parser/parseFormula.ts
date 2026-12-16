// Turns formula text into an AST. Accepts an optional leading "=".
// Grouping works with ( ) or [ ], but each opener must close with its own partner.

import { tokenize } from "../lexer/tokenize.ts";
import type { Token } from "../lexer/tokenTypes.ts";
import type { Node } from "./astNodes.ts";
import { ParseError } from "./parseError.ts";
import { TokenStream, describe } from "./tokenStream.ts";
import { BINARY_PRECEDENCE, UNARY_PRECEDENCE, PERCENT_PRECEDENCE } from "./precedence.ts";
import { parseA1 } from "./cellAddress.ts";
import { parseArrayLiteral } from "./parseArrayLiteral.ts";

const CLOSER: Record<string, string> = { "(": ")", "[": "]" };

export function parseFormula(text: string): Node {
  const src = text.trimStart().startsWith("=") ? text.trimStart().slice(1) : text;
  const ts = new TokenStream(tokenize(src));
  if (ts.is("eof")) throw new ParseError("The formula is empty", 0);
  const node = parseExpression(ts, 0);
  if (!ts.is("eof")) throw new ParseError(`Unexpected ${describe(ts.peek())}`, ts.peek().pos);
  return node;
}

export function parseExpression(ts: TokenStream, minPrec: number): Node {
  let left = parsePrefix(ts);
  for (;;) {
    const t = ts.peek();
    if (t.type === "op" && t.text === "%" && PERCENT_PRECEDENCE >= minPrec) {
      ts.next();
      left = { kind: "percent", operand: left };
      continue;
    }
    if (t.type === "op" && BINARY_PRECEDENCE[t.text] !== undefined) {
      const prec = BINARY_PRECEDENCE[t.text];
      if (prec < minPrec) break;
      ts.next();
      const right = parseExpression(ts, prec + 1); // all binary ops are left-associative
      left = { kind: "binary", op: t.text, left, right };
      continue;
    }
    // Calling the result of a call, e.g. LAMBDA(x, x*2)(5)
    if (t.type === "open" && left.kind === "call") {
      left = { kind: "call", callee: left, args: parseArgs(ts) };
      continue;
    }
    break;
  }
  return left;
}

function parsePrefix(ts: TokenStream): Node {
  const t = ts.next();
  switch (t.type) {
    case "number":
      return { kind: "number", value: Number(t.text) };
    case "string":
      return { kind: "string", value: t.text };
    case "ref":
      return refNode(t);
    case "range":
      return rangeNode(t);
    case "ident":
      return identNode(ts, t);
    case "sheet":
      return sheetRefNode(ts, t);
    case "open": {
      const inner = parseExpression(ts, 0);
      expectCloser(ts, t);
      return inner;
    }
    case "lbrace":
      return parseArrayLiteral(ts, t);
    case "op":
      if (t.text === "-" || t.text === "+") {
        return { kind: "unary", op: t.text, operand: parseExpression(ts, UNARY_PRECEDENCE) };
      }
  }
  throw new ParseError(`Unexpected ${describe(t)}`, t.pos);
}

function identNode(ts: TokenStream, t: Token): Node {
  if (ts.is("open")) return { kind: "call", callee: { kind: "name", name: t.text }, args: parseArgs(ts) };
  const upper = t.text.toUpperCase();
  if (upper === "TRUE" || upper === "FALSE") return { kind: "boolean", value: upper === "TRUE" };
  return { kind: "name", name: t.text };
}

/** Parses "(a, b, , c)" including empty arguments. */
export function parseArgs(ts: TokenStream): Node[] {
  const open = ts.next();
  const args: Node[] = [];
  if (ts.is("close")) {
    expectCloser(ts, open);
    return args;
  }
  for (;;) {
    args.push(ts.is("comma") || ts.is("close") ? { kind: "empty" } : parseExpression(ts, 0));
    if (ts.is("comma")) { ts.next(); continue; }
    expectCloser(ts, open);
    return args;
  }
}

function expectCloser(ts: TokenStream, open: Token): void {
  const want = CLOSER[open.text];
  const t = ts.peek();
  if (t.type === "close" && t.text === want) { ts.next(); return; }
  if (t.type === "close") {
    throw new ParseError(`"${open.text}" was closed with "${t.text}". Use "${want}" to match it`, t.pos);
  }
  throw new ParseError(`Missing "${want}" to close the "${open.text}" at position ${open.pos + 1}`, t.pos);
}

/** Budget!A1 or 'My Sheet'!A1:B3 */
function sheetRefNode(ts: TokenStream, sheetToken: Token): Node {
  const t = ts.next();
  if (t.type === "ref") return { ...refNode(t), sheet: sheetToken.text };
  if (t.type === "range") return { ...rangeNode(t), sheet: sheetToken.text };
  throw new ParseError(`Expected a cell or range after "${sheetToken.text}!"`, t.pos);
}

function refNode(t: Token): Extract<Node, { kind: "ref" }> {
  const p = parseA1(t.text);
  if (!p) throw new ParseError(`"${t.text}" is not a valid cell`, t.pos);
  return { kind: "ref", row: p.row, col: p.col, text: t.text.toUpperCase() };
}

function rangeNode(t: Token): Extract<Node, { kind: "range" }> {
  const [a, b] = t.text.split(":");
  const p = parseA1(a), q = parseA1(b);
  if (!p || !q) throw new ParseError(`"${t.text}" is not a valid range`, t.pos);
  return {
    kind: "range",
    r1: Math.min(p.row, q.row), c1: Math.min(p.col, q.col),
    r2: Math.max(p.row, q.row), c2: Math.max(p.col, q.col),
    text: t.text.toUpperCase(),
  };
}
