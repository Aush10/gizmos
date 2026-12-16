// Parses {a, b; c, d}: commas separate columns, semicolons separate rows.
// Items can be ranges, so {A1:A3, B1:B3} joins ranges side by side.

import type { Token } from "../lexer/tokenTypes.ts";
import type { Node } from "./astNodes.ts";
import type { TokenStream } from "./tokenStream.ts";
import { ParseError } from "./parseError.ts";
import { parseExpression } from "./parseFormula.ts";

export function parseArrayLiteral(ts: TokenStream, open: Token): Node {
  const rows: Node[][] = [[]];
  if (ts.is("rbrace")) throw new ParseError("An array { } can't be empty", open.pos);
  for (;;) {
    rows[rows.length - 1].push(parseExpression(ts, 0));
    const t = ts.next();
    if (t.type === "comma") continue;
    if (t.type === "semi") { rows.push([]); continue; }
    if (t.type === "rbrace") return { kind: "array", rows };
    throw new ParseError(`Missing "}" to close the array`, t.pos);
  }
}
