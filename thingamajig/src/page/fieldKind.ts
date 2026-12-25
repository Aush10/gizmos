// Says what kind of field an element is, or null if it isn't one we fill.

import type { FieldKind } from "../fieldTypes.ts";

const SKIPPED = ["hidden", "submit", "button", "reset", "image", "file"];
const DATE_LIKE = ["date", "time", "month", "week", "datetime-local"];

export function fieldKind(el: Element): FieldKind | null {
  if (el instanceof HTMLTextAreaElement) return "text";
  if (el instanceof HTMLSelectElement) return "choice";
  if (el instanceof HTMLInputElement) {
    if (SKIPPED.includes(el.type)) return null;
    if (el.type === "checkbox") return "tick";
    if (el.type === "radio" || el.type === "password") return el.type;
    if (el.type === "number" || el.type === "range") return "number";
    return DATE_LIKE.includes(el.type) ? "date" : "text";
  }
  const editable = el.getAttribute("contenteditable");
  return editable !== null && editable !== "false" ? "rich" : null;
}
