// A formula error such as #DIV/0! or #N/A, with a human-readable reason.

export type ErrorCode =
  | "#DIV/0!"
  | "#VALUE!"
  | "#REF!"
  | "#NAME?"
  | "#N/A"
  | "#NUM!"
  | "#ERROR!";

export class ErrorValue {
  code: ErrorCode;
  message: string;
  constructor(code: ErrorCode, message = "") {
    this.code = code;
    this.message = message;
  }
  toString(): string {
    return this.code;
  }
}

export const err = (code: ErrorCode, message = ""): ErrorValue => new ErrorValue(code, message);

export const isError = (v: unknown): v is ErrorValue => v instanceof ErrorValue;

/** First error among the given values, or null. */
export function firstError(...vals: unknown[]): ErrorValue | null {
  for (const v of vals) if (v instanceof ErrorValue) return v;
  return null;
}
