// Named ranges: a name standing for a range (tax_rates = B2:B5), a cell, or any formula (vat = 0.2).

import type { Node } from "../parser/astNodes.ts";
import { parseFormula } from "../parser/parseFormula.ts";
import { assertValidName } from "./validateName.ts";

export interface NamedRange {
  name: string;
  /** What it refers to, e.g. "A1:B4" or "0.2". */
  refersTo: string;
  description: string;
  ast: Node;
}

export class NamedRangeTable {
  entries = new Map<string, NamedRange>();

  define(name: string, refersTo: string, description = ""): NamedRange {
    assertValidName(name);
    const ast = parseFormula(refersTo); // throws ParseError if it isn't valid
    const entry = { name, refersTo: refersTo.replace(/^\s*=/, ""), description, ast };
    this.entries.set(name.toUpperCase(), entry);
    return entry;
  }
  get(name: string): NamedRange | undefined {
    return this.entries.get(name.toUpperCase());
  }
  has(name: string): boolean {
    return this.entries.has(name.toUpperCase());
  }
  remove(name: string): boolean {
    return this.entries.delete(name.toUpperCase());
  }
  list(): NamedRange[] {
    return [...this.entries.values()].sort((a, b) => a.name.localeCompare(b.name));
  }
}
