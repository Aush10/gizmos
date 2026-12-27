// Scrolls to a field and outlines it for a moment, so you can see which one a row means.

import { recallField } from "./rememberedFields.ts";

export function showField(selector: string): void {
  const el = recallField(selector);
  if (!el) return;
  el.scrollIntoView({ block: "center", behavior: "smooth" });
  el.animate([{ outline: "3px solid #e8710a", outlineOffset: "2px" }, { outline: "3px solid transparent", outlineOffset: "6px" }], 1600);
}
