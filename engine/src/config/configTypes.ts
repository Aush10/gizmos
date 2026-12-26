// What a configuration cell (one starting with ^^) can say, once it has been read by parseConfig.ts.

import { MAX_ROWS, MAX_COLS } from "../workbook/gridLimits.ts";

/** Which cells a command is about: a typed range or name, or the cells below the configuration cell. */
export type ConfigArea =
  | { kind: "range"; text: string }
  /** rows null = keep going down to the next configuration cell, or the bottom of the grid. */
  | { kind: "under"; rows: number | null; cols: number };

/** A colour, or null for "TM": the window's own colour. */
export type ConfigColour = string | null;

export type ConfigCommand =
  | { name: "color"; what: "BG" | ConfigArea; fill: ConfigColour; text?: ConfigColour }
  | { name: "bargrid"; rows: number; cols: number; colour: ConfigColour; thickness: number; area: ConfigArea | null }
  | { name: "size"; rows: number; cols: number };

export const MAX_BAR_THICKNESS = 10;

/** For suggestions while typing, and for "what can I write here?" messages. */
export const CONFIG_COMMANDS = [
  { name: "color", syntax: "color(what, color, [text color])", description: "Colour the background (BG), a range like A1:B3, or under()" },
  { name: "bargrid", syntax: "bargrid(rows, cols, [color], [thickness], [where])", description: "Draw a bar every so many rows and columns" },
  { name: "size", syntax: "size(rows, cols)", description: `Set the grid size, up to ${MAX_ROWS} rows and ${MAX_COLS} columns` },
  { name: "under", syntax: "under([rows], [cols])", description: "The cells below this one, down to the next ^^ cell" },
];
