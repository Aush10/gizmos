// Public entry point for the Gizmo engine. The UI should only import from here.

export { Workbook, MAX_ROWS, MAX_COLS } from "./workbook/workbook.ts";
export type { CellView } from "./workbook/gridView.ts";
export { SheetLinks } from "./workbook/sheetLinks.ts";
export { NamedFunctionTable } from "./workbook/namedFunctions.ts";
export { WorkspaceStore } from "./storage/workspaceStore.ts";
export { FolderAdapter } from "./storage/folderAdapter.ts";
export { MemoryAdapter } from "./storage/memoryAdapter.ts";
export type { StorageAdapter } from "./storage/storageAdapter.ts";
export { listFunctions } from "./functions/registry.ts";
export { displayValue } from "./format/displayValue.ts";
export { ErrorValue } from "./values/errorValue.ts";
export { ArrayValue } from "./values/arrayValue.ts";
