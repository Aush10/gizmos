// Named functions: your own reusable functions, e.g. MARKUP(price, pct) = price * (1 + pct).
// A table can belong to one workspace or be the shared library used by every workspace.

import type { Node } from "../parser/astNodes.ts";
import { parseFormula } from "../parser/parseFormula.ts";
import { LambdaValue } from "../values/lambdaValue.ts";
import { GLOBAL_SCOPE } from "../evaluator/evaluate.ts";
import { assertValidName } from "./validateName.ts";

export interface NamedFunction {
  name: string;
  params: string[];
  /** The formula body, e.g. "price * (1 + pct)". */
  body: string;
  description: string;
  ast: Node;
}

const PARAM = /^[A-Za-z_][A-Za-z0-9_.]*$/;

export class NamedFunctionTable {
  entries = new Map<string, NamedFunction>();

  define(name: string, params: string[], body: string, description = ""): NamedFunction {
    assertValidName(name);
    for (const p of params) {
      if (!PARAM.test(p)) throw new Error(`Parameter "${p}" must be a plain name like x or price`);
    }
    const upper = params.map((p) => p.toUpperCase());
    if (new Set(upper).size !== upper.length) throw new Error("Parameter names must be different");
    const ast = parseFormula(body);
    const entry = { name, params, body: body.replace(/^\s*=/, ""), description, ast };
    this.entries.set(name.toUpperCase(), entry);
    return entry;
  }
  get(name: string): NamedFunction | undefined {
    return this.entries.get(name.toUpperCase());
  }
  has(name: string): boolean {
    return this.entries.has(name.toUpperCase());
  }
  remove(name: string): boolean {
    return this.entries.delete(name.toUpperCase());
  }
  list(): NamedFunction[] {
    return [...this.entries.values()].sort((a, b) => a.name.localeCompare(b.name));
  }
  toLambda(name: string): LambdaValue | undefined {
    const f = this.get(name);
    return f ? new LambdaValue(f.params, f.ast, GLOBAL_SCOPE, f.name.toUpperCase()) : undefined;
  }
}
