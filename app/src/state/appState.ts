// The window's state and the one place actions are carried out. No DOM here, so it's tested in Node.
// The view calls dispatch(action), then redraws from this state.

import {
  Workbook, EditHistory, copyCells, pasteCells, autofill, moveCells, fillEmptyCells, fillFromFirst, fillWithText, parseBlock, toggleCheckbox, blockToText, growForSpills, type CellView, type Clipboard,
} from "../engine.ts";
import type { Action } from "./actions.ts";
import { single, moveSelection, selectCell, selectedBlock, clampSelection, type Selection, type Block } from "./selection.ts";
import { cellsToText, textToCells, plainLineEnds } from "./clipboardText.ts";
import { fillTarget } from "./fillTarget.ts";
import { runNameAction } from "./nameActions.ts";
import { runExtrasAction } from "./extrasActions.ts";

export interface EditState {
  text: string;
  where: "cell" | "bar";
  /** Started by typing a character over the cell: arrow keys then finish the edit and move (Sheets does this). */
  quick?: boolean;
}

export interface Message { kind: "error" | "info"; text: string }

const STEP: Record<string, [number, number]> = { down: [1, 0], up: [-1, 0], right: [0, 1], left: [0, -1], stay: [0, 0] };

export class AppState {
  wb: Workbook;
  history: EditHistory;
  sel: Selection = single(0, 0);
  edit: EditState | null = null;
  message: Message | null = null;
  /** Bumps on every workbook change (used to trigger autosave). */
  contentVersion = 0;
  /** Bumps when the shared function library changes (it's saved separately). */
  libraryVersion = 0;
  private clip: Clipboard | null = null;
  /** The text we last put on the system clipboard, to recognise our own cells when pasted back. */
  private clipText: string | null = null;
  private gridCache: { version: number; grid: CellView[][] } | null = null;
  private listeners: (() => void)[] = [];

  constructor(wb: Workbook) {
    this.wb = wb;
    this.history = new EditHistory(wb);
  }

  onChange(fn: () => void): void {
    this.listeners.push(fn);
  }

  /** Swaps in another workspace (keeps nothing from the old one but the clipboard). */
  load(wb: Workbook): void {
    this.wb = wb;
    this.history = new EditHistory(wb);
    this.sel = single(0, 0);
    this.edit = null;
    this.copiedBlock = null;
    this.message = null;
    this.gridCache = null;
    this.notify();
  }

  get grid(): CellView[][] {
    if (!this.gridCache || this.gridCache.version !== this.contentVersion) {
      this.gridCache = { version: this.contentVersion, grid: this.wb.grid() };
    }
    return this.gridCache.grid;
  }

  get activeCell(): CellView {
    return this.grid[this.sel.active.row][this.sel.active.col];
  }

  get selectionText(): string {
    return blockToText(selectedBlock(this.sel));
  }

  /** The block shown with a dashed "copied" border, or null. Cleared by editing, pasting a cut, or Escape. */
  copiedBlock: Block | null = null;

  /** Text to put on the system clipboard after a copy or cut (null if nothing was copied). */
  get copiedText(): string | null {
    return this.clipText;
  }

  dispatch(a: Action): void {
    if (a.type !== "dismissMessage" && a.type !== "editText") this.message = null;
    try {
      this.run(a);
    } catch (e) {
      this.message = { kind: "error", text: e instanceof Error ? e.message : String(e) };
    }
    this.notify();
  }

  private run(a: Action): void {
    const { rows, cols } = this.wb;
    switch (a.type) {
      case "move": this.sel = moveSelection(this.sel, a.dRow, a.dCol, rows, cols, a.extend); return;
      case "select": this.edit = null; this.sel = selectCell(this.sel, a.row, a.col, a.extend); return;
      case "startEdit":
        this.edit = { text: a.initial ?? this.activeCell.input, where: a.where ?? "cell", quick: a.initial !== undefined };
        return;
      case "editText": if (this.edit) this.edit.text = a.text; return;
      case "cancelEdit":
        if (!this.edit) this.copiedBlock = null; // Escape with nothing being typed clears the copy marker
        this.edit = null;
        return;
      case "commitEdit": return this.commit(a.then ?? "down");
      case "clear": return this.clearSelection();
      case "undo": this.edit = null; this.info(this.history.undo(), "Undid", "Nothing to undo"); this.changed(); return;
      case "redo": this.edit = null; this.info(this.history.redo(), "Redid", "Nothing to redo"); this.changed(); return;
      case "copy":
      case "cut": return this.copy(a.type === "cut");
      case "paste": return this.paste(a.text);
      case "toggleCheckbox": return this.toggle(a.row ?? this.sel.active.row, a.col ?? this.sel.active.col);
      case "pickChoice": this.edit = { text: a.value, where: "cell" }; return this.commit("stay");
      case "fill": return this.fill(a.toRow, a.toCol);
      case "fillFrom":
        this.record(`Fill ${a.direction} ${this.selectionText}`, () => fillFromFirst(this.wb, this.selectionText, a.direction));
        return;
      case "fillOrEdit": return this.fillOrEdit();
      case "moveCells": return this.moveCells(a.toRow, a.toCol, !!a.copy);
      case "resize":
        // No auto-grow here: if you shrink the grid on purpose, it stays shrunk.
        this.history.record("Resize grid", () => this.wb.resize(a.rows, a.cols));
        this.changed();
        this.sel = clampSelection(this.sel, a.rows, a.cols);
        return;
      case "recalc": this.wb.recalculate(); this.changed(); return;
      case "setIteration":
        this.record("Iterative calculation", () => this.wb.setIteration({ enabled: a.enabled, maxIterations: a.maxIterations }));
        return;
      case "dismissMessage": this.message = null; return;
      case "showMessage": this.message = { kind: a.kind, text: a.text }; return;
      case "defineName":
      case "removeName":
      case "defineFunction":
      case "removeFunction":
        if (runNameAction(a, this.wb, this.history)) this.libraryVersion++;
        this.changed();
        return;
      case "setFormat":
      case "setCheckbox":
      case "setDropdown":
      case "addRule":
      case "removeRule":
      case "clearExtras":
        runExtrasAction(a, this.wb, this.history, this.selectionText);
        this.changed();
        return;
    }
  }

  private commit(then: string): void {
    if (!this.edit) return;
    const { row, col } = this.sel.active;
    const address = this.activeCell.address;
    const text = this.edit.text;
    if (then === "fill" && this.selectionText !== address) {
      // The block stays selected, so you can see what was filled.
      this.record(`Fill ${this.selectionText}`, () => fillWithText(this.wb, this.selectionText, text, row, col));
      this.copiedBlock = null;
      this.edit = null;
      return;
    }
    if (text !== this.activeCell.input) {
      this.record(`Edit ${address}`, () => this.wb.setCell(address, text));
      this.copiedBlock = null;
    }
    this.edit = null;
    const [dr, dc] = STEP[then] ?? STEP.stay;
    this.sel = moveSelection(single(row, col), dr, dc, this.wb.rows, this.wb.cols);
  }

  private clearSelection(): void {
    const b = selectedBlock(this.sel);
    this.record(`Clear ${this.selectionText}`, () => {
      for (let r = b.r1; r <= b.r2; r++) for (let c = b.c1; c <= b.c2; c++) {
        const cell = this.grid[r][c];
        this.wb.setCell(cell.address, cell.checkbox ? "FALSE" : "");
      }
    });
  }

  private copy(cut: boolean): void {
    this.clip = copyCells(this.wb, this.selectionText, cut);
    const b = selectedBlock(this.sel);
    const shown = this.grid.slice(b.r1, b.r2 + 1).map((row) => row.slice(b.c1, b.c2 + 1).map((c) => c.display));
    this.clipText = cellsToText(shown);
    this.copiedBlock = b;
    this.message = { kind: "info", text: `${cut ? "Cut" : "Copied"} ${this.selectionText}` };
  }

  private paste(text?: string): void {
    const ours = this.clip && (text === undefined || plainLineEnds(text) === plainLineEnds(this.clipText ?? ""));
    const clip: Clipboard | null = ours
      ? this.clip
      : text
        ? { cells: textToCells(text), extras: [], fromRow: this.sel.active.row, fromCol: this.sel.active.col, cut: false }
        : null;
    if (!clip) {
      this.message = { kind: "info", text: text === undefined ? "Press Ctrl+V to paste from another app" : "There's no text on the clipboard to paste" };
      return;
    }
    const target = this.selectionText;
    let pasted = target;
    this.record(`Paste ${target}`, () => { pasted = pasteCells(this.wb, clip, target, { grow: true }); });
    this.selectRange(pasted);
    if (ours && clip.cut) { this.clip = null; this.clipText = null; this.copiedBlock = null; }
  }

  private toggle(row: number, col: number): void {
    const cell = this.grid[row][col];
    if (!cell.checkbox) {
      // Space on a normal cell starts typing, like any other character.
      if (row === this.sel.active.row && col === this.sel.active.col) this.edit = { text: " ", where: "cell" };
      return;
    }
    this.record(`Tick ${cell.address}`, () => toggleCheckbox(this.wb, cell.address));
  }

  private fill(toRow: number, toCol: number): void {
    const from = selectedBlock(this.sel);
    const to = fillTarget(from, toRow, toCol);
    if (!to) return;
    this.record(`Fill ${blockToText(to)}`, () => autofill(this.wb, blockToText(from), blockToText(to)));
    this.sel = { active: { row: to.r1, col: to.c1 }, end: { row: to.r2, col: to.c2 } };
  }

  /** Enter on a block: fill its empty cells from the ones before them. Nothing to fill: edit the cell, as usual. */
  private fillOrEdit(): void {
    const range = this.selectionText;
    let filled = false;
    if (range !== this.activeCell.address) this.record(`Fill ${range}`, () => { filled = fillEmptyCells(this.wb, range); });
    if (filled) this.message ??= { kind: "info", text: `Filled ${range}` };
    else this.edit = { text: this.activeCell.input, where: "cell", quick: false };
  }

  private moveCells(toRow: number, toCol: number, copy: boolean): void {
    const from = selectedBlock(this.sel);
    if (from.r1 === toRow && from.c1 === toCol) return;
    const range = this.selectionText;
    let landed = range;
    this.record(`${copy ? "Copy" : "Move"} ${range}`, () => { landed = moveCells(this.wb, range, toRow, toCol, copy); });
    this.selectRange(landed);
    // Cells that were waiting to be pasted may not be where they were.
    if (!copy) { this.clip = null; this.clipText = null; this.copiedBlock = null; }
  }

  private selectRange(range: string): void {
    const b = parseBlock(range);
    this.sel = { active: { row: b.r1, col: b.c1 }, end: { row: b.r2, col: b.c2 } };
  }

  /** Runs an edit with undo. If a paste, a move or a spill needs more room, the grid grows to fit (same undo step). */
  private record(label: string, change: () => unknown): void {
    const { rows, cols } = this.wb;
    this.history.record(label, () => {
      change();
      growForSpills(this.wb);
    });
    if (this.wb.rows !== rows || this.wb.cols !== cols) {
      this.message = { kind: "info", text: `Grid grew to ${this.wb.rows}x${this.wb.cols} to fit the result` };
    }
    this.changed();
  }

  private info(label: string | null, verb: string, none: string): void {
    this.message = { kind: "info", text: label ? `${verb}: ${label}` : none };
  }

  private changed(): void {
    this.contentVersion++;
    this.sel = clampSelection(this.sel, this.wb.rows, this.wb.cols);
  }

  private notify(): void {
    for (const fn of this.listeners) fn();
  }
}
