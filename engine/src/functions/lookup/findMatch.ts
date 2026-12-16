// The searching shared by every lookup function.

import type { Scalar, Value } from "../../values/valueTypes.ts";
import { ArrayValue } from "../../values/arrayValue.ts";
import { compareValues } from "../../compare/compareValues.ts";
import { hasWildcard, wildcardToRegex } from "../helpers/wildcardToRegex.ts";

const sameKind = (a: Scalar, b: Scalar) => typeof a === typeof b;

/** Index of the first (or last) value equal to key, or -1. Text matching ignores case. */
export function findExact(values: Scalar[], key: Scalar, opts: { reverse?: boolean; wildcards?: boolean } = {}): number {
  const re = opts.wildcards && typeof key === "string" && hasWildcard(key) ? wildcardToRegex(key) : null;
  const test = (v: Scalar) =>
    v !== null && (re ? typeof v === "string" && re.test(v) : sameKind(v, key) && compareValues(v, key) === 0);
  if (opts.reverse) {
    for (let i = values.length - 1; i >= 0; i--) if (test(values[i])) return i;
  } else {
    for (let i = 0; i < values.length; i++) if (test(values[i])) return i;
  }
  return -1;
}

/**
 * Index of the closest value at or below key ("atOrBelow") or at or above key ("atOrAbove"), or -1.
 * Works on unsorted data too (it checks everything), so results match sorted-search on sorted data.
 */
export function findClosest(values: Scalar[], key: Scalar, mode: "atOrBelow" | "atOrAbove"): number {
  let best = -1;
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (v === null || !sameKind(v, key)) continue;
    const c = compareValues(v, key);
    if (mode === "atOrBelow" ? c > 0 : c < 0) continue;
    if (best < 0) { best = i; continue; }
    const vsBest = compareValues(v, values[best]);
    if (mode === "atOrBelow" ? vsBest >= 0 : vsBest < 0) best = i;
  }
  return best;
}

/** Runs a lookup once per key when the key itself is an array/range. */
export function forEachKey(key: Value, fn: (k: Scalar) => Value): Value {
  if (key instanceof ArrayValue) {
    if (key.height === 1 && key.width === 1) return fn(key.get(0, 0));
    return key.map((k) => {
      const r = fn(k);
      return r instanceof ArrayValue ? r.get(0, 0) : (r as Scalar);
    });
  }
  return fn(key as Scalar);
}

export function describeKey(k: Scalar): string {
  return typeof k === "string" ? `"${k}"` : String(k);
}
