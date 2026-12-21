// Picks the radio button whose label (or value) matches.

import { matchChoice } from "../values/matchChoice.ts";
import { labelText } from "./fieldPurpose.ts";
import { radioGroup } from "./radioGroup.ts";

export function pickRadio(el: HTMLInputElement, value: string): string {
  const usable = radioGroup(el).filter((r) => !r.disabled);
  const radio = usable[matchChoice(usable.map((r) => ({ label: labelText(r), value: r.value })), value)];
  if (!radio) throw new Error(`"${value}" isn't one of the choices.`);
  if (!radio.checked) radio.click();
  return labelText(radio) || radio.value;
}
