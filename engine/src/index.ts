// Public entry point for the Gizmo engine. The UI should only import from here.
// Browser-safe: nothing here uses Node. Node-only pieces (FolderAdapter) are in src/node.ts.

export { Workbook, MAX_ROWS, MAX_COLS } from "./workbook/workbook.ts";
export type { CellView } from "./workbook/gridView.ts";
export { growForSpills } from "./workbook/growForSpills.ts";
export { CONFIG_COMMANDS } from "./config/configTypes.ts";
export { CONFIG_COLOURS } from "./config/configColours.ts";
export { isConfigText } from "./config/parseConfig.ts";
export { gridConfig } from "./config/gridConfig.ts";
export { applyingConfigSize } from "./config/configSize.ts";
export type { Bar, CellBars } from "./config/barEdges.ts";
export { SheetLinks } from "./workbook/sheetLinks.ts";
export { MAX_ITERATIONS, DEFAULT_ITERATIONS, type IterationSettings } from "./workbook/iterationSettings.ts";
export { NamedFunctionTable } from "./workbook/namedFunctions.ts";
export { WorkspaceStore } from "./storage/workspaceStore.ts";
export { MemoryAdapter } from "./storage/memoryAdapter.ts";
export type { StorageAdapter } from "./storage/storageAdapter.ts";
export { listFunctions } from "./functions/registry.ts";
export { displayValue } from "./format/displayValue.ts";
export { ErrorValue } from "./values/errorValue.ts";
export { ArrayValue } from "./values/arrayValue.ts";
export { shiftFormula } from "./edits/shiftFormula.ts";
export { fillSeries } from "./edits/fillSeries.ts";
export { autofill } from "./edits/autofill.ts";
export { copyCells, pasteCells, type Clipboard } from "./edits/copyPaste.ts";
export { EditHistory } from "./edits/editHistory.ts";
export { parseBlock, blockToText, type CellBlock } from "./edits/cellBlock.ts";
export { formatWithCode } from "./format/codes/formatWithCode.ts";
export { setCheckbox, toggleCheckbox } from "./extras/checkboxes.ts";
export { setDropdown, dropdownChoices, validationWarning } from "./extras/dropdowns.ts";
export { setNumberFormat } from "./extras/numberFormats.ts";
export { FORMAT_PRESETS, resolveFormat } from "./format/presets.ts";
export type { CellExtras, Validation } from "./extras/cellExtras.ts";
export type { ConditionalRule, ConditionType, CellStyle } from "./extras/conditionalFormats.ts";
export { DATA_BAR_COLOURS, type DataBar } from "./extras/dataBars.ts";
