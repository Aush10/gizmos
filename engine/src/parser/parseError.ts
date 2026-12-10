// Thrown when formula text can't be read. `pos` is the character index of the problem.

export class ParseError extends Error {
  pos: number;
  constructor(message: string, pos: number) {
    super(message);
    this.pos = pos;
  }
}
