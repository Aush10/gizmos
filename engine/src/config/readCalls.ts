// Splits the text after ^^ into calls: "color(BG, WH) size(5,5)" -> color with 2 arguments, size with 2.
// An argument is a plain word (BG, A1:B3, #ff0000, 5) or another call, like under(3).

export interface ConfigCall { name: string; args: ConfigArg[] }
export type ConfigArg = string | ConfigCall;

const WORD = /[^\s,;()[\]]+/y;

export function readCalls(text: string): ConfigCall[] {
  let pos = 0;
  const skip = (chars: RegExp) => { while (pos < text.length && chars.test(text[pos])) pos++; };

  const readArg = (): ConfigArg => {
    skip(/\s/);
    WORD.lastIndex = pos;
    const word = WORD.exec(text)?.[0];
    if (!word) throw new Error(pos < text.length ? `Didn't expect "${text[pos]}" here` : "The line ends too early");
    pos += word.length;
    skip(/\s/);
    if (text[pos] !== "(" && text[pos] !== "[") return word;
    pos++;
    return { name: word, args: readArgs(word) };
  };

  const readArgs = (name: string): ConfigArg[] => {
    const args: ConfigArg[] = [];
    skip(/\s/);
    if (/[)\]]/.test(text[pos] ?? "")) { pos++; return args; }
    while (true) {
      args.push(readArg());
      skip(/\s/);
      const next = text[pos++];
      if (next === ")" || next === "]") return args;
      if (next === undefined) throw new Error(`${name}( needs a closing bracket`);
      if (next !== ",") throw new Error(`Put a comma between the parts of ${name}( )`);
    }
  };

  const calls: ConfigCall[] = [];
  for (skip(/[\s;]/); pos < text.length; skip(/[\s;]/)) {
    const call = readArg();
    if (typeof call === "string") throw new Error(`"${call}" needs brackets, like color(BG, WH)`);
    calls.push(call);
  }
  return calls;
}
