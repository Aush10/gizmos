// Undo and redo. Wrap any change in record(); it keeps a before/after snapshot of the workspace.
// Workspaces are tiny, so whole snapshots are simpler and safer than tracking each change.

import type { Workbook } from "../workbook/workbook.ts";
import { workbookToFile, type WorkspaceFile } from "../storage/workspaceFormat.ts";
import { restoreWorkbook } from "../storage/restoreWorkbook.ts";

interface Step { label: string; before: WorkspaceFile; after: WorkspaceFile }

export class EditHistory {
  private undoStack: Step[] = [];
  private redoStack: Step[] = [];
  wb: Workbook;
  limit: number;

  constructor(wb: Workbook, limit = 100) {
    this.wb = wb;
    this.limit = limit;
  }

  /** Runs a change and remembers it. If the change throws, nothing is recorded and the workspace is put back. */
  record<T>(label: string, change: () => T): T {
    const before = workbookToFile(this.wb);
    let result: T;
    try {
      result = change();
    } catch (e) {
      restoreWorkbook(this.wb, before);
      throw e;
    }
    const after = workbookToFile(this.wb);
    if (JSON.stringify(before) !== JSON.stringify(after)) {
      this.undoStack.push({ label, before, after });
      if (this.undoStack.length > this.limit) this.undoStack.shift();
      this.redoStack = [];
    }
    return result;
  }

  /** Undoes the last change; returns its label, or null if there was nothing to undo. */
  undo(): string | null {
    const step = this.undoStack.pop();
    if (!step) return null;
    restoreWorkbook(this.wb, step.before);
    this.redoStack.push(step);
    return step.label;
  }

  redo(): string | null {
    const step = this.redoStack.pop();
    if (!step) return null;
    restoreWorkbook(this.wb, step.after);
    this.undoStack.push(step);
    return step.label;
  }

  get canUndo(): boolean { return this.undoStack.length > 0; }
  get canRedo(): boolean { return this.redoStack.length > 0; }
  /** Label of what undo would undo, e.g. "Edit B2". */
  get nextUndo(): string | null { return this.undoStack.at(-1)?.label ?? null; }
  get nextRedo(): string | null { return this.redoStack.at(-1)?.label ?? null; }

  clear(): void {
    this.undoStack = [];
    this.redoStack = [];
  }
}
