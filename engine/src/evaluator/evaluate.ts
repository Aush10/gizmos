// Walks the AST and produces a value. Each node kind is handled in its own file.

import type { Node } from "../parser/astNodes.ts";
import type { Value } from "../values/valueTypes.ts";
import type { EvalContext } from "./evalContext.ts";
import { Scope } from "../values/scope.ts";
import { err } from "../values/errorValue.ts";
import { evalBinary } from "./evalBinary.ts";
import { evalUnary, evalPercent } from "./evalUnary.ts";
import { evalArrayLiteral } from "./evalArrayLiteral.ts";
import { evalCall } from "./evalCall.ts";

export const GLOBAL_SCOPE = new Scope();

export function evaluate(node: Node, ctx: EvalContext, scope: Scope = GLOBAL_SCOPE): Value {
  switch (node.kind) {
    case "number":
    case "string":
    case "boolean":
      return node.value;
    case "empty":
      return null;
    case "ref":
      return ctx.getCell(node.row, node.col, node.sheet);
    case "range":
      return ctx.getRange(node.r1, node.c1, node.r2, node.c2, node.sheet);
    case "name":
      return evalName(node.name, ctx, scope);
    case "binary":
      return evalBinary(node.op, evaluate(node.left, ctx, scope), evaluate(node.right, ctx, scope));
    case "unary":
      return evalUnary(node.op, evaluate(node.operand, ctx, scope));
    case "percent":
      return evalPercent(evaluate(node.operand, ctx, scope));
    case "array":
      return evalArrayLiteral(node.rows.map((row) => row.map((n) => evaluate(n, ctx, scope))));
    case "call":
      return evalCall(node, ctx, scope);
  }
}

function evalName(name: string, ctx: EvalContext, scope: Scope): Value {
  const local = scope.lookup(name);
  if (local !== undefined) return local;
  const global = ctx.resolveName(name);
  if (global !== undefined) return global;
  return err("#NAME?", `Unknown name: ${name}`);
}
