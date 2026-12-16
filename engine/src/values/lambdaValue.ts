// A callable function value, from LAMBDA(...) or a saved named function.

import type { Node } from "../parser/astNodes.ts";
import type { Scope } from "./scope.ts";

export class LambdaValue {
  params: string[];
  body: Node;
  closure: Scope;
  name: string | null;
  constructor(params: string[], body: Node, closure: Scope, name: string | null = null) {
    this.params = params;
    this.body = body;
    this.closure = closure;
    this.name = name;
  }
}

export const isLambda = (v: unknown): v is LambdaValue => v instanceof LambdaValue;
