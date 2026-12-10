// ISERROR, ISNA, ISBLANK, ISNUMBER, ISTEXT

import type { FunctionSpec } from "../functionSpec.ts";
import type { Scalar } from "../../values/valueTypes.ts";
import { defineScalar } from "../helpers/defineScalar.ts";
import { ErrorValue } from "../../values/errorValue.ts";

function check(name: string, test: (v: Scalar) => boolean, description: string): FunctionSpec {
  return defineScalar(
    { name, description, syntax: `${name}(value)`, minArgs: 1, maxArgs: 1 },
    ([v]) => test(v ?? null),
    { passErrors: true },
  );
}

export const typeCheckFunctions: FunctionSpec[] = [
  check("ISERROR", (v) => v instanceof ErrorValue, "TRUE if the value is any error."),
  check("ISNA", (v) => v instanceof ErrorValue && v.code === "#N/A", "TRUE if the value is #N/A."),
  check("ISBLANK", (v) => v === null, "TRUE if the cell is empty."),
  check("ISNUMBER", (v) => typeof v === "number", "TRUE if the value is a number."),
  check("ISTEXT", (v) => typeof v === "string", "TRUE if the value is text."),
];
