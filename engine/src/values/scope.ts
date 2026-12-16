// Variable scope for LAMBDA parameters and LET bindings. Names are case-insensitive.

import type { Value } from "./valueTypes.ts";

export class Scope {
  vars: Map<string, Value>;
  parent: Scope | null;
  constructor(parent: Scope | null = null, vars?: Map<string, Value>) {
    this.parent = parent;
    this.vars = vars ?? new Map();
  }
  lookup(name: string): Value | undefined {
    const key = name.toUpperCase();
    for (let s: Scope | null = this; s; s = s.parent) {
      if (s.vars.has(key)) return s.vars.get(key);
    }
    return undefined;
  }
  child(bindings: [string, Value][]): Scope {
    return new Scope(this, new Map(bindings.map(([k, v]) => [k.toUpperCase(), v])));
  }
}
