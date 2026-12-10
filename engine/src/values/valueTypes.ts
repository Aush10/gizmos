// The union of everything a formula can produce.

import type { ErrorValue } from "./errorValue.ts";
import type { ArrayValue } from "./arrayValue.ts";
import type { LambdaValue } from "./lambdaValue.ts";

/** `null` means an empty cell or an omitted argument. */
export type Scalar = number | string | boolean | ErrorValue | null;

export type Value = Scalar | ArrayValue | LambdaValue;
