// Reads what's in a field now (column D). Passwords are never read out, only shown as dots.

import type { FieldKind } from "../fieldTypes.ts";
import { labelText } from "./fieldPurpose.ts";
import { radioGroup } from "./radioGroup.ts";

export function readValue(el: HTMLElement, kind: FieldKind): string {
  const input = el as HTMLInputElement;
  switch (kind) {
    case "password": return input.value ? "••••••" : "";
    case "tick": return input.checked ? "TRUE" : "FALSE";
    case "radio": {
      const picked = radioGroup(input).find((r) => r.checked);
      return picked ? labelText(picked) || picked.value : "";
    }
    case "choice": return [...(el as HTMLSelectElement).selectedOptions].map((o) => o.text.trim()).join(", ");
    case "rich": return el.innerText.trim();
    default: return input.value;
  }
}
