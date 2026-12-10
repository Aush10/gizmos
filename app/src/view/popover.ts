// A small floating panel under a toolbar button. Closes on Escape or a click outside it.

import { el } from "./elements.ts";

let openOne: { panel: HTMLElement; close: () => void } | null = null;

export function openPopover(anchor: HTMLElement, fill: (panel: HTMLElement, close: () => void) => void, extraClass = ""): void {
  const rect = anchor.getBoundingClientRect();
  show(rect.left, rect.bottom + 4, fill, extraClass, anchor);
}

/** Opens a popover at a point (used for the right-click menu). */
export function openPopoverAt(x: number, y: number, fill: (panel: HTMLElement, close: () => void) => void, extraClass = ""): void {
  show(x, y, fill, extraClass, null);
}

function show(x: number, y: number, fill: (panel: HTMLElement, close: () => void) => void, extraClass: string, anchor: HTMLElement | null): void {
  closePopover();
  const panel = el("div", "popover " + extraClass);
  panel.style.left = `${Math.max(4, Math.min(x, window.innerWidth - 284))}px`;
  panel.style.top = `${Math.max(4, y)}px`;
  const onDown = (e: MouseEvent) => { if (!panel.contains(e.target as Node) && e.target !== anchor) close(); };
  const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); close(); } };
  const close = () => {
    panel.remove();
    document.removeEventListener("mousedown", onDown, true);
    panel.removeEventListener("keydown", onKey);
    if (openOne?.panel === panel) openOne = null;
  };
  document.addEventListener("mousedown", onDown, true);
  panel.addEventListener("keydown", onKey);
  document.body.appendChild(panel);
  openOne = { panel, close };
  fill(panel, close);
  panel.querySelector<HTMLElement>("input, button")?.focus();
  // Keep it on screen: if it runs off the bottom, lift it up.
  const r = panel.getBoundingClientRect();
  if (r.bottom > window.innerHeight - 4) panel.style.top = `${Math.max(4, window.innerHeight - 4 - r.height)}px`;
}

export function closePopover(): void {
  openOne?.close();
}

/** A one-line form: label, text box, OK button. Calls onOk with the text; shows the error if it throws. */
export function inlineForm(label: string, value: string, okText: string, onOk: (text: string) => Promise<void> | void): HTMLElement {
  const form = el("form", "inline-form");
  const input = el("input");
  input.value = value;
  input.setAttribute("aria-label", label);
  const error = el("div", "form-error");
  form.append(el("label", "", label), input, el("button", "primary", okText), error);
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await onOk(input.value);
    } catch (err) {
      error.textContent = err instanceof Error ? err.message : String(err);
    }
  });
  setTimeout(() => { input.focus(); input.select(); });
  return form;
}
