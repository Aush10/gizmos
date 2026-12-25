// Finds every field a person could fill in, including ones inside web components (open shadow roots).

import { fieldKind } from "./fieldKind.ts";
import { isFillable } from "./isFillable.ts";

export function findFields(root: Document | ShadowRoot = document): HTMLElement[] {
  const found: HTMLElement[] = [];
  const radioGroups = new Set<string>();
  for (const el of root.querySelectorAll<HTMLElement>("*")) {
    if (el.shadowRoot) found.push(...findFields(el.shadowRoot));
    const kind = fieldKind(el);
    if (!kind || !isFillable(el, kind)) continue;
    if (kind === "radio") {
      const radio = el as HTMLInputElement;
      const forms = [...document.forms];
      const group = `${radio.form ? forms.indexOf(radio.form) : "none"}:${radio.name}`;
      if (radio.name && radioGroups.has(group)) continue; // one row per group of radio buttons
      radioGroups.add(group);
    }
    found.push(el);
  }
  return found;
}
