// Reads whether a cell's formula asks to be allowed to loop: =IT(formula, [times]) or
// =ITERATE(formula, [times]) at the top of the formula. Returns how many passes it wants, or null.

import type { Node } from "../parser/astNodes.ts";
import { DEFAULT_ITERATIONS, MAX_ITERATIONS } from "./iterationSettings.ts";

export const LOOP_FUNCTIONS = ["IT", "ITERATE"];

export function loopRequest(ast: Node): number | null {
  if (ast.kind !== "call" || ast.callee.kind !== "name") return null;
  if (!LOOP_FUNCTIONS.includes(ast.callee.name.toUpperCase())) return null;
  const times = ast.args[1];
  if (!times || times.kind !== "number") return DEFAULT_ITERATIONS;
  return Math.min(MAX_ITERATIONS, Math.max(1, Math.trunc(times.value)));
}
