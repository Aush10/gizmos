// Where an autofill drag ends up: the selected block stretched toward the cell the mouse let go on,
// in one direction only (down, up, right or left: whichever the drag went furthest).

import type { Block } from "./selection.ts";

export function fillTarget(from: Block, toRow: number, toCol: number): Block | null {
  const down = toRow - from.r2, up = from.r1 - toRow, right = toCol - from.c2, left = from.c1 - toCol;
  const best = Math.max(down, up, right, left);
  if (best <= 0) return null;
  if (best === down) return { ...from, r2: toRow };
  if (best === up) return { ...from, r1: toRow };
  if (best === right) return { ...from, c2: toCol };
  return { ...from, c1: toCol };
}
