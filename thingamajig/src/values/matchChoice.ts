// Finds which choice a value means: the shown words first, then the hidden value. Returns -1 for no match.

export function matchChoice(choices: { label: string; value: string }[], wanted: string): number {
  const same = (a: string) => a.replace(/\s+/g, " ").trim().toLowerCase() === wanted.replace(/\s+/g, " ").trim().toLowerCase();
  const byLabel = choices.findIndex((c) => same(c.label));
  return byLabel >= 0 ? byLabel : choices.findIndex((c) => same(c.value));
}
