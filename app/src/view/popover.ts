// A small floating panel at a point (the right-click menus). Closes on Escape or a click outside it.

import { el } from "./elements.ts";

let openOne: { panel: HTMLElement; close: () => void } | null = null;

export function openPopoverAt(x: number, y: number, fill: (panel: HTMLElement, close: () => void) => void, extraClass = ""): void {
  closePopover();
  const before = document.activeElement;
  const panel = el("div", "popover " + extraClass);
  panel.style.left = `${Math.max(4, Math.min(x, window.innerWidth - 284))}px`;
  panel.style.top = `${Math.max(4, y)}px`;
  const fit = new ResizeObserver(() => keepOnScreen(panel)); // a submenu can be taller than the menu it replaced
  const onDown = (e: MouseEvent) => { if (!panel.contains(e.target as Node)) close(); };
  const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); close(); } };
  const close = () => {
    const hadFocus = panel.contains(document.activeElement);
    fit.disconnect();
    panel.remove();
    if (hadFocus && before instanceof HTMLElement && !(before instanceof HTMLInputElement)) before.focus(); // so arrow keys work again
    document.removeEventListener("mousedown", onDown, true);
    panel.removeEventListener("keydown", onKey);
    if (openOne?.panel === panel) openOne = null;
  };
  document.addEventListener("mousedown", onDown, true);
  panel.addEventListener("keydown", onKey);
  panel.addEventListener("contextmenu", (e) => { if (!(e.target instanceof HTMLInputElement)) e.preventDefault(); });
  document.body.appendChild(panel);
  openOne = { panel, close };
  fill(panel, close);
  focusFirst(panel);
  keepOnScreen(panel);
  fit.observe(panel);
}

/** Lifts the panel up if it runs off the bottom of the window. */
function keepOnScreen(panel: HTMLElement): void {
  const r = panel.getBoundingClientRect();
  if (r.bottom > window.innerHeight - 4) panel.style.top = `${Math.max(4, window.innerHeight - 4 - r.height)}px`;
}

/** Puts the keyboard on the first button or text box (after the panel's contents change). */
export function focusFirst(panel: HTMLElement): void {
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
