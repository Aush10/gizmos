// LAMBDA(param1, ..., body): makes a function value. Call it directly: LAMBDA(x, x*2)(5)
// LET(name1, value1, ..., expression): names intermediate results.

import type { FunctionSpec } from "../functionSpec.ts";
import type { Value } from "../../values/valueTypes.ts";
import { LambdaValue } from "../../values/lambdaValue.ts";
import { err } from "../../values/errorValue.ts";

const PARAM = /^[A-Za-z_][A-Za-z0-9_.]*$/;

export const lambdaFunctions: FunctionSpec[] = [
  {
    name: "LAMBDA", syntax: "LAMBDA([name, ...], formula_expression)",
    description: "Creates a reusable function.", minArgs: 1, maxArgs: Infinity,
    callLazy: (args, cc) => {
      const params: string[] = [];
      for (const p of args.slice(0, -1)) {
        if (p.kind !== "name" || !PARAM.test(p.name)) return err("#VALUE!", "LAMBDA parameters must be plain names like x or price");
        params.push(p.name);
      }
      const upper = params.map((p) => p.toUpperCase());
      if (new Set(upper).size !== upper.length) return err("#VALUE!", "LAMBDA parameter names must be different");
      return new LambdaValue(params, args[args.length - 1], cc.scope);
    },
  },
  {
    name: "LET", syntax: "LET(name1, value1, [name2, value2, ...], expression)",
    description: "Names values so a formula can reuse them.", minArgs: 3, maxArgs: Infinity,
    callLazy: (args, cc) => {
      if (args.length % 2 === 0) return err("#N/A", "LET needs name/value pairs followed by one expression");
      let scope = cc.scope;
      for (let i = 0; i < args.length - 1; i += 2) {
        const n = args[i];
        if (n.kind !== "name") return err("#VALUE!", "LET names must be plain names like x or total");
        const v: Value = cc.evaluate(args[i + 1], scope);
        scope = scope.child([[n.name, v]]);
      }
      return cc.evaluate(args[args.length - 1], scope);
    },
  },
];
