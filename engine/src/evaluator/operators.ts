// The scalar math behind + - * / ^ & and comparisons.

import { err, ErrorValue, firstError } from "../values/errorValue.ts";
import { toNumber } from "../coerce/toNumber.ts";
import { toText } from "../coerce/toText.ts";
import { compareValues } from "../compare/compareValues.ts";
import type { Scalar } from "../values/valueTypes.ts";

export function applyOperator(op: string, a: Scalar, b: Scalar): Scalar {
  const e = firstError(a, b);
  if (e) return e;
  switch (op) {
    case "&": {
      const x = toText(a), y = toText(b);
      return firstError(x, y) ?? (x as string) + (y as string);
    }
    case "=": return compareValues(a, b) === 0;
    case "<>": return compareValues(a, b) !== 0;
    case "<": return compareValues(a, b) < 0;
    case ">": return compareValues(a, b) > 0;
    case "<=": return compareValues(a, b) <= 0;
    case ">=": return compareValues(a, b) >= 0;
  }
  const x = toNumber(a), y = toNumber(b);
  if (x instanceof ErrorValue) return x;
  if (y instanceof ErrorValue) return y;
  return arithmetic(op, x, y);
}

function arithmetic(op: string, x: number, y: number): Scalar {
  switch (op) {
    case "+": return x + y;
    case "-": return x - y;
    case "*": return x * y;
    case "/": return y === 0 ? err("#DIV/0!", "Can't divide by zero") : x / y;
    case "^": {
      if (x === 0 && y < 0) return err("#DIV/0!", "Can't raise 0 to a negative power");
      const r = Math.pow(x, y);
      return Number.isFinite(r) ? r : err("#NUM!", "Result is not a real number");
    }
  }
  return err("#ERROR!", `Unknown operator ${op}`);
}
