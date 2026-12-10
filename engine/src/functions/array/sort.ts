// SORT(range, [sort_column], [is_ascending], [sort_column2, is_ascending2]...): sorts rows.
// Columns are numbered from 1 within the range. Blank cells always go last, as in Sheets.

import type { FunctionSpec } from "../functionSpec.ts";
import type { Scalar } from "../../values/valueTypes.ts";
import { ArrayValue } from "../../values/arrayValue.ts";
import { err, ErrorValue, firstError } from "../../values/errorValue.ts";
import { toArray } from "../../coerce/toArray.ts";
import { toNumber } from "../../coerce/toNumber.ts";
import { toBool } from "../../coerce/toBool.ts";
import { compareValues } from "../../compare/compareValues.ts";

interface SortKey { col: number; ascending: boolean }

export const sortFunctions: FunctionSpec[] = [
  {
    name: "SORT", syntax: "SORT(range, [sort_column], [is_ascending], [sort_column2, is_ascending2], ...)",
    description: "Sorts the rows of a range by one or more columns (ascending unless is_ascending is FALSE).",
    minArgs: 1, maxArgs: 31,
    call: ([range, ...rest]) => {
      const a = toArray(range);
      if (a instanceof ErrorValue) return a;
      const keys = readKeys(rest, a.width);
      if (keys instanceof ErrorValue) return keys;
      const indexed = a.rows.map((row, i) => ({ row, i }));
      indexed.sort((x, y) => compareRows(x.row, y.row, keys) || x.i - y.i);
      return new ArrayValue(indexed.map((x) => x.row.slice()));
    },
  },
];

function readKeys(rest: unknown[], width: number): SortKey[] | ErrorValue {
  if (rest.length === 0) return [{ col: 0, ascending: true }];
  const keys: SortKey[] = [];
  for (let i = 0; i < rest.length; i += 2) {
    const col = toNumber(rest[i] as Scalar), asc = rest[i + 1] === undefined ? true : toBool(rest[i + 1] as Scalar);
    const bad = firstError(col, asc);
    if (bad) return bad;
    const n = Math.trunc(col as number);
    if (n < 1 || n > width) return err("#VALUE!", `SORT column ${n} is outside the range (it has ${width} columns)`);
    keys.push({ col: n - 1, ascending: asc as boolean });
  }
  return keys;
}

function compareRows(a: Scalar[], b: Scalar[], keys: SortKey[]): number {
  for (const k of keys) {
    const x = a[k.col], y = b[k.col];
    if (x === null || y === null) {
      if (x !== y) return x === null ? 1 : -1;
      continue;
    }
    const c = compareValues(x, y);
    if (c !== 0) return k.ascending ? c : -c;
  }
  return 0;
}
