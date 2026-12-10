// Lookup table of built-in functions by name (case-insensitive).

import type { FunctionSpec } from "./functionSpec.ts";

const registry = new Map<string, FunctionSpec>();

export function registerFunctions(specs: FunctionSpec[]): void {
  for (const s of specs) registry.set(s.name.toUpperCase(), s);
}

export function getFunction(name: string): FunctionSpec | undefined {
  return registry.get(name.toUpperCase());
}

export function isBuiltinFunction(name: string): boolean {
  return registry.has(name.toUpperCase());
}

export function listFunctions(): FunctionSpec[] {
  return [...registry.values()].sort((a, b) => a.name.localeCompare(b.name));
}
