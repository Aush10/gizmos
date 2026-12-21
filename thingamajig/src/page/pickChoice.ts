// Picks a dropdown option by the words shown, or by its hidden value.

import { announce } from "./announce.ts";
import { matchChoice } from "../values/matchChoice.ts";

export function pickChoice(el: HTMLSelectElement, value: string): string {
  const usable = [...el.options].filter((o) => !o.disabled);
  const option = usable[matchChoice(usable.map((o) => ({ label: o.text, value: o.value })), value)];
  if (!option) throw new Error(`"${value}" isn't one of the choices.`);
  announce(el, () => { el.selectedIndex = option.index; });
  return option.text.trim();
}
