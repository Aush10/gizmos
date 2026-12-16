// Which cells are selected, Sheets-style: the active cell (where typing goes, it stays put while you
// extend) and the far corner of the block, `end`, which Shift+arrows and Shift+click move.

export interface Pos { row: number; col: number }

export interface Selection {
  active: Pos;
  /** The other corner of the selected block (same as active for a single cell). */
  end: Pos;
}

export const single = (row: number, col: number): Selection => ({ active: { row, col }, end: { row, col } });

const clamp = (n: number, max: number) => Math.max(0, Math.min(n, max - 1));
const clampPos = (p: Pos, rows: number, cols: number): Pos => ({ row: clamp(p.row, rows), col: clamp(p.col, cols) });

/** Arrow keys: move the active cell. With extend (Shift), move the far corner instead. */
export function moveSelection(sel: Selection, dRow: number, dCol: number, rows: number, cols: number, extend = false): Selection {
  if (extend) return { active: sel.active, end: clampPos({ row: sel.end.row + dRow, col: sel.end.col + dCol }, rows, cols) };
  const p = clampPos({ row: sel.active.row + dRow, col: sel.active.col + dCol }, rows, cols);
  return { active: p, end: p };
}

/** Click: select a cell. With extend (Shift-click or drag), select the block from the active cell to it. */
export function selectCell(sel: Selection, row: number, col: number, extend = false): Selection {
  return extend ? { active: sel.active, end: { row, col } } : single(row, col);
}

export interface Block { r1: number; c1: number; r2: number; c2: number }

export function selectedBlock(sel: Selection): Block {
  return {
    r1: Math.min(sel.active.row, sel.end.row), c1: Math.min(sel.active.col, sel.end.col),
    r2: Math.max(sel.active.row, sel.end.row), c2: Math.max(sel.active.col, sel.end.col),
  };
}

export const inBlock = (b: Block, row: number, col: number) => row >= b.r1 && row <= b.r2 && col >= b.c1 && col <= b.c2;

/** Keeps a selection inside the grid after a resize. */
export function clampSelection(sel: Selection, rows: number, cols: number): Selection {
  return { active: clampPos(sel.active, rows, cols), end: clampPos(sel.end, rows, cols) };
}
