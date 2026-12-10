// Rules for names of named ranges and named functions.

import { isA1 } from "../parser/cellAddress.ts";
import { isBuiltinFunction } from "../functions/registry.ts";

const NAME = /^[A-Za-z_][A-Za-z0-9_.]*$/;

/** Returns a reason the name can't be used, or null if it's fine. */
export function nameProblem(name: string): string | null {
  if (!NAME.test(name)) return `"${name}" must start with a letter or _ and use only letters, numbers, _ and .`;
  if (isA1(name)) return `"${name}" looks like a cell address`;
  const upper = name.toUpperCase();
  if (upper === "TRUE" || upper === "FALSE") return `"${name}" is reserved`;
  if (isBuiltinFunction(name)) return `"${name}" is already a built-in function`;
  return null;
}

export function assertValidName(name: string): void {
  const problem = nameProblem(name);
  if (problem) throw new Error(problem);
}
