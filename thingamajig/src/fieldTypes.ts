// The shapes passed between the page side (scan and fill) and the Thingamajig window.

export type FieldKind = "text" | "password" | "number" | "date" | "choice" | "tick" | "radio" | "rich";

export interface ScannedField {
  /** Where the field is on the page (column A). */
  selector: string;
  /** What the field is for (column B). */
  purpose: string;
  /** What's in it now (column D). */
  current: string;
  kind: FieldKind;
}

export interface FillRequest { selector: string; purpose: string; kind: FieldKind; value: string }

export interface FillResult {
  selector: string;
  ok: boolean;
  /** Set when something went wrong, or the page changed what we put in. */
  note: string;
  current: string;
}

export interface PageTools {
  scan(): ScannedField[];
  /** Fills the fields. Call check a moment later to see what the page kept. */
  fill(requests: FillRequest[]): void;
  check(): FillResult[];
  show(selector: string): void;
}
