// The shape every built-in function follows.

import type { Node } from "../parser/astNodes.ts";
import type { Value } from "../values/valueTypes.ts";
import type { Scope } from "../values/scope.ts";
import type { LambdaValue } from "../values/lambdaValue.ts";

/** Tools a function body can use while it runs. */
export interface CallContext {
  name: string;
  scope: Scope;
  evaluate(node: Node, scope?: Scope): Value;
  apply(fn: LambdaValue, args: Value[]): Value;
  random(): number;
  now(): Date;
}

export interface FunctionSpec {
  name: string;
  /** e.g. "ROUND(value, [places])", shown in help and autocomplete. */
  syntax: string;
  description: string;
  minArgs: number;
  maxArgs: number;
  /** Normal functions: receive evaluated arguments. */
  call?: (args: Value[], cc: CallContext) => Value;
  /** Lazy functions (IF, LET, LAMBDA...): receive the unevaluated argument trees. */
  callLazy?: (args: Node[], cc: CallContext) => Value;
}
