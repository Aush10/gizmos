// Finds a scanned field again: the very same element if it's still there, otherwise whatever is at its path.

import { findBySelector } from "./buildSelector.ts";

let remembered = new Map<string, HTMLElement>();

export function rememberFields(fields: Map<string, HTMLElement>): void {
  remembered = fields;
}

export function recallField(selector: string): HTMLElement | null {
  const same = remembered.get(selector);
  return same?.isConnected ? same : findBySelector(selector);
}
