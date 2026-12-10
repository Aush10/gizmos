// Builds {a, b; c, d}. Each item may itself be an array/range:
// items in a row are joined side by side, rows are stacked top to bottom.

import { ArrayValue } from "../values/arrayValue.ts";
import { err, ErrorValue } from "../values/errorValue.ts";
import { toArray } from "../coerce/toArray.ts";
import type { Scalar, Value } from "../values/valueTypes.ts";

export function evalArrayLiteral(items: Value[][]): Value {
  const blocks: ArrayValue[] = [];
  for (const row of items) {
    const joined = joinSideBySide(row);
    if (joined instanceof ErrorValue) return joined;
    blocks.push(joined);
  }
  const width = blocks[0].width;
  if (blocks.some((b) => b.width !== width)) {
    return err("#VALUE!", "In { ; }, every row must have the same number of columns");
  }
  return new ArrayValue(blocks.flatMap((b) => b.rows));
}

function joinSideBySide(values: Value[]): ArrayValue | ErrorValue {
  const parts: ArrayValue[] = [];
  for (const v of values) {
    const a = toArray(v);
    if (a instanceof ErrorValue) return a;
    parts.push(a);
  }
  const height = parts[0].height;
  if (parts.some((p) => p.height !== height)) {
    return err("#VALUE!", "In { , }, every item must have the same number of rows");
  }
  const rows: Scalar[][] = [];
  for (let r = 0; r < height; r++) rows.push(parts.flatMap((p) => p.rows[r]));
  return new ArrayValue(rows);
}
