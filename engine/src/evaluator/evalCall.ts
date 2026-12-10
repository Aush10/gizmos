// Evaluates a function call. Lookup order for NAME(...):
//   1. a LAMBDA variable in scope (from LET or an outer LAMBDA)
//   2. a built-in function
//   3. a named function saved in the workspace or library

import type { Node } from "../parser/astNodes.ts";
import type { Value } from "../values/valueTypes.ts";
import type { EvalContext } from "./evalContext.ts";
import type { FunctionSpec, CallContext } from "../functions/functionSpec.ts";
import type { Scope } from "../values/scope.ts";
import { LambdaValue } from "../values/lambdaValue.ts";
import { err, ErrorValue } from "../values/errorValue.ts";
import { getFunction } from "../functions/registry.ts";
import { evaluate } from "./evaluate.ts";
import { applyLambda } from "./applyLambda.ts";

type CallNode = Extract<Node, { kind: "call" }>;

export function evalCall(node: CallNode, ctx: EvalContext, scope: Scope): Value {
  const callee = node.callee;
  if (callee.kind !== "name") {
    return callValue(evaluate(callee, ctx, scope), node.args, ctx, scope, "This expression");
  }
  const local = scope.lookup(callee.name);
  if (local !== undefined) return callValue(local, node.args, ctx, scope, callee.name);

  const spec = getFunction(callee.name);
  if (spec) return callBuiltin(spec, node.args, ctx, scope);

  const named = ctx.resolveName(callee.name);
  if (named !== undefined) return callValue(named, node.args, ctx, scope, callee.name);

  return err("#NAME?", `Unknown function: ${callee.name}`);
}

function callValue(fn: Value, argNodes: Node[], ctx: EvalContext, scope: Scope, label: string): Value {
  if (fn instanceof ErrorValue) return fn;
  if (!(fn instanceof LambdaValue)) return err("#VALUE!", `${label} is not a function`);
  const args = argNodes.map((n) => evaluate(n, ctx, scope));
  return applyLambda(fn, args, ctx);
}

function callBuiltin(spec: FunctionSpec, argNodes: Node[], ctx: EvalContext, scope: Scope): Value {
  const n = argNodes.length;
  if (n < spec.minArgs || n > spec.maxArgs) return argCountError(spec, n);
  const cc: CallContext = {
    name: spec.name,
    scope,
    evaluate: (node, s = scope) => evaluate(node, ctx, s),
    apply: (fn, args) => applyLambda(fn, args, ctx),
    random: () => ctx.random(),
    now: () => ctx.now(),
  };
  if (spec.callLazy) return spec.callLazy(argNodes, cc);
  return spec.call!(argNodes.map((a) => evaluate(a, ctx, scope)), cc);
}

function argCountError(spec: FunctionSpec, got: number): Value {
  const want =
    spec.minArgs === spec.maxArgs ? `${spec.minArgs}`
    : spec.maxArgs === Infinity ? `at least ${spec.minArgs}`
    : `between ${spec.minArgs} and ${spec.maxArgs}`;
  return err("#N/A", `Wrong number of arguments to ${spec.name}. Expected ${want}, but got ${got}`);
}
