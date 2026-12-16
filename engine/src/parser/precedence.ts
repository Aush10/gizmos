// Operator binding strength, lowest to highest (matches Google Sheets).
// Note: unary minus binds tighter than ^, so -2^2 = 4 as in Sheets.

export const BINARY_PRECEDENCE: Record<string, number> = {
  "=": 1, "<>": 1, "<": 1, ">": 1, "<=": 1, ">=": 1,
  "&": 2,
  "+": 3, "-": 3,
  "*": 4, "/": 4,
  "^": 5,
};

export const UNARY_PRECEDENCE = 6;
export const PERCENT_PRECEDENCE = 7;
