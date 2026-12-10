// The kinds of pieces a formula is split into before parsing.

export type TokenType =
  | "number"   // 12, 3.5, 1e3
  | "string"   // "text"
  | "ref"      // A1, $B$2
  | "range"    // A1:B3
  | "sheet"    // Budget!  or  'My Sheet'!   (text holds just the sheet name)
  | "ident"    // SUM, TRUE, my_name
  | "op"       // + - * / ^ & = <> < > <= >= %
  | "open"     // ( or [
  | "close"    // ) or ]
  | "lbrace"   // {
  | "rbrace"   // }
  | "comma"    // ,
  | "semi"     // ;
  | "eof";

export interface Token {
  type: TokenType;
  text: string;
  pos: number;
}
