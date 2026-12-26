// Names a formula makes up for itself: x in LET(x, 5, x*2) or LAMBDA(x, x*2).
// They hide a named range with the same name, so the cell tracker skips them.

import type { Token } from "../lexer/tokenTypes.ts";

/** The made-up names in a formula, in capitals. */
export function localNames(tokens: Token[]): Set<string> {
  const names = new Set<string>();
  const calls: { fn: string; arg: number }[] = []; // brackets we're inside, outermost first
  tokens.forEach((t, i) => {
    const inside = calls[calls.length - 1];
    if (t.type === "open" || t.type === "lbrace") {
      const before = tokens[i - 1];
      calls.push({ fn: before?.type === "ident" ? before.text.toUpperCase() : "", arg: 0 });
    } else if (t.type === "close" || t.type === "rbrace") calls.pop();
    else if (t.type === "comma" && inside) inside.arg++;
    else if (t.type === "ident" && inside && tokens[i + 1]?.type === "comma" && startsArgument(tokens[i - 1])) {
      if (inside.fn === "LAMBDA" || (inside.fn === "LET" && inside.arg % 2 === 0)) names.add(t.text.toUpperCase());
    }
  });
  return names;
}

const startsArgument = (before: Token | undefined) => before?.type === "open" || before?.type === "comma";
