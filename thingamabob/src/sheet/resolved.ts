// What a column C entry comes to.

export type Resolved =
  | { kind: "blank" }
  | { kind: "value"; value: string; calculated: boolean }
  | { kind: "problem"; text: string };

export function problem(text: string): Resolved {
  return { kind: "problem", text };
}
