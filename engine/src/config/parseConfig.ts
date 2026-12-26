// Reads a configuration cell: "^^ color(BG, WH)" -> a list of commands. Throws, in plain words, if it can't.

import { MAX_ROWS, MAX_COLS } from "../workbook/gridLimits.ts";
import { MAX_BAR_THICKNESS, type ConfigArea, type ConfigColour, type ConfigCommand } from "./configTypes.ts";
import { readColour } from "./configColours.ts";
import { readCalls, type ConfigArg, type ConfigCall } from "./readCalls.ts";

export const isConfigText = (raw: string) => raw.trimStart().startsWith("^^");

export function parseConfig(raw: string): ConfigCommand[] {
  const calls = readCalls(raw.trimStart().slice(2));
  if (!calls.length) throw new Error("Say what to set after ^^, like ^^ color(BG, WH), ^^ bargrid(5, 5) or ^^ size(10, 5)");
  return calls.map(readCommand);
}

function readCommand({ name, args }: ConfigCall): ConfigCommand {
  switch (name.toLowerCase()) {
    case "color":
    case "colour":
      expect(args, 2, 3, "color(what, color), like color(BG, WH)");
      return {
        name: "color",
        what: typeof args[0] === "string" && args[0].toUpperCase() === "BG" ? "BG" : area(args[0]),
        fill: colour(args[1]),
        ...(args.length > 2 && { text: colour(args[2]) }),
      };
    case "bargrid":
      expect(args, 2, 5, "bargrid(rows, cols, color, thickness), like bargrid(5, 5, black, 2)");
      return {
        name: "bargrid",
        rows: whole(args[0], "Rows between bars", 0, MAX_ROWS),
        cols: whole(args[1], "Columns between bars", 0, MAX_COLS),
        colour: args.length > 2 ? colour(args[2]) : null,
        thickness: args.length > 3 ? whole(args[3], "Bar thickness", 1, MAX_BAR_THICKNESS) : 2,
        area: args.length > 4 ? area(args[4]) : null,
      };
    case "size":
      expect(args, 2, 2, "size(rows, cols), like size(20, 20)");
      return { name: "size", rows: whole(args[0], "Rows", 1, MAX_ROWS), cols: whole(args[1], "Columns", 1, MAX_COLS) };
  }
  throw new Error(`Gizmo doesn't know "${name}". After ^^ you can use color, bargrid or size`);
}

function expect(args: ConfigArg[], min: number, max: number, usage: string): void {
  if (args.length < min || args.length > max) throw new Error(`Write it as ${usage}`);
}

const show = (arg: ConfigArg) => (typeof arg === "string" ? arg : `${arg.name}( )`);

function whole(arg: ConfigArg, what: string, min: number, max: number): number {
  const n = typeof arg === "string" && /^\d+$/.test(arg) ? Number(arg) : NaN;
  if (!(n >= min && n <= max)) throw new Error(`${what} must be a whole number from ${min} to ${max}, not "${show(arg)}"`);
  return n;
}

function colour(arg: ConfigArg): ConfigColour {
  const c = typeof arg === "string" ? readColour(arg) : undefined;
  if (c === undefined) throw new Error(`"${show(arg)}" isn't a colour Gizmo knows. Try WH, BK, GY, RD, OR, YL, GN, TL, BL, PU, PK, BR, TM or a code like #ffcc00`);
  return c;
}

function area(arg: ConfigArg): ConfigArea {
  if (typeof arg === "string") return { kind: "range", text: arg };
  if (arg.name.toLowerCase() !== "under") throw new Error(`"${show(arg)}" isn't a place. Use BG, a range like A1:B3, or under()`);
  expect(arg.args, 0, 2, "under(), under(rows) or under(rows, cols)");
  return {
    kind: "under",
    rows: arg.args.length ? whole(arg.args[0], "Rows in under()", 1, MAX_ROWS) : null,
    cols: arg.args.length > 1 ? whole(arg.args[1], "Columns in under()", 1, MAX_COLS) : 1,
  };
}
