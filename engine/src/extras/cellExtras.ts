// Per-cell extras that aren't the cell's content: number format, checkbox, data validation.
// Stored by address. They describe how a cell looks and what it accepts.

export interface ListValidation { kind: "list"; items: string[]; strict: boolean }
export interface RangeValidation { kind: "range"; range: string; strict: boolean }
export type Validation = ListValidation | RangeValidation;

export interface CellExtras {
  /** A format code like "0.00" or "yyyy-mm-dd" (see format/presets.ts for friendly names). */
  numberFormat?: string;
  /** Show the cell as a tick box. Its value is TRUE or FALSE. */
  checkbox?: boolean;
  /** A dropdown of allowed values. strict=true rejects anything else; false only warns. */
  validation?: Validation;
}

export const isEmptyExtras = (e: CellExtras) =>
  e.numberFormat === undefined && !e.checkbox && e.validation === undefined;
