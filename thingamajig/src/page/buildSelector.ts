// Writes the shortest reliable path to a field. " >>> " marks a step into a web component.

const INTO = " >>> ";

export function buildSelector(el: Element): string {
  const root = el.getRootNode() as Document | ShadowRoot;
  const here = selectorWithin(el, root);
  return root instanceof ShadowRoot ? buildSelector(root.host) + INTO + here : here;
}

export function findBySelector(selector: string): HTMLElement | null {
  let root: Document | ShadowRoot | null | undefined = document;
  let el: Element | null = null;
  for (const part of selector.split(INTO)) {
    if (!root) return null;
    el = root.querySelector(part);
    root = el?.shadowRoot;
  }
  return el as HTMLElement | null;
}

function selectorWithin(el: Element, root: Document | ShadowRoot): string {
  const tag = CSS.escape(el.localName);
  const name = el.getAttribute("name");
  const options = [el.id && `#${CSS.escape(el.id)}`, name && `${tag}[name=${JSON.stringify(name)}]`];
  for (const s of options) if (s && isOnly(s, el, root)) return s;
  const parent = el.parentElement;
  if (!parent) return tag;
  const twins = [...parent.children].filter((c) => c.localName === el.localName);
  const step = twins.length > 1 ? `${tag}:nth-of-type(${twins.indexOf(el) + 1})` : tag;
  return `${selectorWithin(parent, root)} > ${step}`;
}

function isOnly(selector: string, el: Element, root: Document | ShadowRoot): boolean {
  try {
    const all = root.querySelectorAll(selector);
    return all.length === 1 && all[0] === el;
  } catch {
    return false; // a name with odd characters: fall back to the position
  }
}
