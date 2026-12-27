// All the radio buttons that belong together with this one.

export function radioGroup(el: HTMLInputElement): HTMLInputElement[] {
  if (!el.name) return [el];
  const root = el.getRootNode() as Document | ShadowRoot;
  return [...root.querySelectorAll<HTMLInputElement>("input[type=radio]")].filter((r) => r.name === el.name && r.form === el.form);
}
