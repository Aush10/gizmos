// Leaves out fields a person can't use: locked ones, and hidden ones (often traps that catch form-filling bots).

import type { FieldKind } from "../fieldTypes.ts";

export function isFillable(el: HTMLElement, kind: FieldKind): boolean {
  if (el.matches(":disabled")) return false;
  if ((el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) && el.readOnly) return false;
  // Styled tick boxes, radio buttons and dropdowns are often see-through or tiny, with a drawing on top.
  const drawnOver = kind === "tick" || kind === "radio" || kind === "choice";
  if (!el.checkVisibility({ checkVisibilityCSS: true, checkOpacity: !drawnOver })) return false;
  if (drawnOver) return true;
  const box = el.getBoundingClientRect();
  const offPage = box.right + window.scrollX <= 0 || box.bottom + window.scrollY <= 0;
  return box.width > 1 && box.height > 1 && !offPage;
}
