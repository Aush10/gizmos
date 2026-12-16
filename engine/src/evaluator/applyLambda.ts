// Calls a LAMBDA or named function with already-evaluated arguments.

import { LambdaValue } from "../values/lambdaValue.ts";
import { err } from "../values/errorValue.ts";
import type { Value } from "../values/valueTypes.ts";
import type { EvalContext } from "./evalContext.ts";
import { evaluate } from "./evaluate.ts";

export const MAX_CALL_DEPTH = 250;

export function applyLambda(fn: LambdaValue, args: Value[], ctx: EvalContext): Value {
  const label = fn.name ?? "LAMBDA";
  if (args.length !== fn.params.length) {
    return err(
      "#N/A",
      `Wrong number of arguments to ${label}. Expected ${fn.params.length}, but got ${args.length}`,
    );
  }
  if (ctx.callDepth >= MAX_CALL_DEPTH) return err("#NUM!", `${label} called itself too many times`);
  ctx.callDepth++;
  try {
    const scope = fn.closure.child(fn.params.map((p, i) => [p, args[i]]));
    return evaluate(fn.body, ctx, scope);
  } finally {
    ctx.callDepth--;
  }
}
