// The state behind the terminal session: the open workspace, the library and the store.

import { Workbook } from "../workbook/workbook.ts";
import type { NamedFunctionTable } from "../workbook/namedFunctions.ts";
import type { WorkspaceStore } from "../storage/workspaceStore.ts";
import type { SheetLinks } from "../workbook/sheetLinks.ts";
import type { Clipboard } from "../edits/copyPaste.ts";

export interface Session {
  wb: Workbook;
  library: NamedFunctionTable;
  store: WorkspaceStore;
  /** Every open workspace, so formulas can use Name!A1. */
  links: SheetLinks;
  /** What copy/cut last picked up. */
  clipboard?: Clipboard | null;
}
