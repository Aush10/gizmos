// The tree a formula is parsed into. The evaluator walks this tree.

export type Node =
  | { kind: "number"; value: number }
  | { kind: "string"; value: string }
  | { kind: "boolean"; value: boolean }
  | { kind: "ref"; row: number; col: number; text: string; sheet?: string }
  | { kind: "range"; r1: number; c1: number; r2: number; c2: number; text: string; sheet?: string }
  | { kind: "name"; name: string }
  | { kind: "call"; callee: Node; args: Node[] }
  | { kind: "binary"; op: string; left: Node; right: Node }
  | { kind: "unary"; op: string; operand: Node }
  | { kind: "percent"; operand: Node }
  | { kind: "array"; rows: Node[][] }
  | { kind: "empty" };
