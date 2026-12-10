// A small floating panel under a toolbar button. Closes on Escape or a click outside it.

import { el } from "./elements.ts";

let openOne: { panel: HTMLElement; close: () => void } | null = null;

export function openPopover(anchor: HTMLElement, fill: (panel: HTMLElement, close: () => void) => void, extraClass = ""): void {
  closePopover();
  const panel = el("div", "popover " + extraClass);
  const rect = anchor.getBoundingClientRect();
  panel.style.left = `${Math.max(4, Math.min(rect.left, window.innerWidth - 260))}px`;
  panel.style.top = `${rect.bottom + 4}px`;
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
