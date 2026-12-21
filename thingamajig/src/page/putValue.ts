// Puts a value into one field the way a person would, so pages built with React and friends notice.
// Returns what the field should now show, as readValue would say it.

import type { FieldKind } from "../fieldTypes.ts";
import { putText } from "./putText.ts";
import { pickChoice } from "./pickChoice.ts";
import { pickRadio } from "./pickRadio.ts";
import { putRich } from "./putRich.ts";
import { readTick } from "../values/readTick.ts";
import { toDateText } from "../values/toDateText.ts";
import { toNumberText } from "../values/toNumberText.ts";

export function putValue(el: HTMLElement, kind: FieldKind, value: string): string {
  const input = el as HTMLInputElement;
  switch (kind) {
    case "tick": {
      const tick = readTick(value);
      if (input.checked !== tick) input.click();
      return tick ? "TRUE" : "FALSE";
    }
    case "radio": return pickRadio(input, value);
    case "choice": return pickChoice(el as HTMLSelectElement, value);
    case "rich": return putRich(el, value);
    case "number": return putText(input, toNumberText(value));
    case "date": return putText(input, input.type === "date" ? toDateText(value) : value);
    case "password": putText(input, value); return "••••••";
    default: return putText(input, value);
  }
}
