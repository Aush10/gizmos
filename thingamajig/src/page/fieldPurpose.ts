// Works out what a field is for from its label, placeholder, aria-label or name.

import { tidyText } from "./tidyText.ts";

export function fieldPurpose(el: HTMLElement): string {
  const attr = (name: string) => tidyText(el.getAttribute(name) ?? "");
  return (isRadio(el) && radioQuestion(el)) || labelText(el) || attr("placeholder") || attr("aria-label")
    || attr("title") || attr("name") || el.id || "(no label)";
}

/** The words of the field's own label, without the text of any controls inside it. */
export function labelText(el: HTMLElement): string {
  const labels = "labels" in el ? [...((el as HTMLInputElement).labels ?? [])] : [];
  const pointed = pointedAt(el);
  return pointed || tidyText(labels.map(wordsOf).join(" "));
}

function radioQuestion(el: HTMLElement): string {
  const group = el.closest<HTMLElement>("[role=radiogroup]");
  const legend = el.closest("fieldset")?.querySelector("legend");
  return (group && (pointedAt(group) || tidyText(group.getAttribute("aria-label") ?? "")))
    || (legend ? wordsOf(legend) : "") || tidyText(el.getAttribute("name") ?? "");
}

function pointedAt(el: HTMLElement): string {
  const root = el.getRootNode() as Document | ShadowRoot;
  const ids = (el.getAttribute("aria-labelledby") ?? "").split(/\s+/).filter(Boolean);
  return tidyText(ids.map((id) => root.getElementById(id)).map((e) => (e ? wordsOf(e) : "")).join(" "));
}

function wordsOf(label: Element): string {
  const copy = label.cloneNode(true) as Element;
  copy.querySelectorAll("input, select, textarea, button, script, style").forEach((e) => e.remove());
  return tidyText(copy.textContent ?? "");
}

function isRadio(el: HTMLElement): boolean {
  return el instanceof HTMLInputElement && el.type === "radio";
}
