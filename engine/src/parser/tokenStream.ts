// A cursor over the token list, used by the parser.

import type { Token, TokenType } from "../lexer/tokenTypes.ts";
import { ParseError } from "./parseError.ts";

export class TokenStream {
  tokens: Token[];
  index = 0;
  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }
  peek(offset = 0): Token {
    return this.tokens[Math.min(this.index + offset, this.tokens.length - 1)];
  }
  next(): Token {
    const t = this.peek();
    if (t.type !== "eof") this.index++;
    return t;
  }
  is(type: TokenType, text?: string): boolean {
    const t = this.peek();
    return t.type === type && (text === undefined || t.text === text);
  }
  expect(type: TokenType, what: string): Token {
    const t = this.peek();
    if (t.type !== type) throw new ParseError(`Expected ${what} but found ${describe(t)}`, t.pos);
    return this.next();
  }
}

export function describe(t: Token): string {
  return t.type === "eof" ? "the end of the formula" : `"${t.text}"`;
}
