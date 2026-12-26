// Everything the user can do in the window, as plain data. The view turns clicks and keys into these;
// appState.ts carries them out. Keeping them as data makes them easy to test without a browser.

import type { NameAction } from "./nameActions.ts";
import type { ExtrasAction } from "./extrasActions.ts";

export type Action =
  | { type: "move"; dRow: number; dCol: number; extend?: boolean }
  | { type: "select"; row: number; col: number; extend?: boolean }
  | { type: "startEdit"; initial?: string; where?: "cell" | "bar" }
  | { type: "editText"; text: string }
  | { type: "commitEdit"; then?: "down" | "up" | "right" | "left" | "stay" | "fill" }
  | { type: "cancelEdit" }
  | { type: "clear" }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "copy" }
  | { type: "cut" }
  | { type: "paste"; text?: string }
  | { type: "toggleCheckbox"; row?: number; col?: number }
  | { type: "pickChoice"; value: string }
  | { type: "fill"; toRow: number; toCol: number }
  | { type: "fillFrom"; direction: "down" | "right" }
  | { type: "fillOrEdit" }
  | { type: "moveCells"; toRow: number; toCol: number; copy?: boolean }
  | { type: "resize"; rows: number; cols: number }
  | { type: "recalc" }
  | { type: "setIteration"; enabled: boolean; maxIterations: number }
  | { type: "dismissMessage" }
  | { type: "showMessage"; kind: "error" | "info"; text: string }
  | NameAction
  | ExtrasAction;
