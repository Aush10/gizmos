// Suggestions while typing a configuration cell: the commands, then BG, under() and the colours.

import { CONFIG_COLOURS, CONFIG_COMMANDS, isConfigText } from "../engine.ts";
import type { Suggestion } from "./autocomplete.ts";

const COMMANDS: Suggestion[] = CONFIG_COMMANDS.filter((c) => c.name !== "under").map((c) => ({ ...c, kind: "function" }));
const UNDER: Suggestion[] = CONFIG_COMMANDS.filter((c) => c.name === "under").map((c) => ({ ...c, kind: "function" }));
const PLACES: Suggestion[] = [{ name: "BG", kind: "setting", syntax: "BG", description: "The whole background" }, ...UNDER];
const COLOURS: Suggestion[] = [
  ...CONFIG_COLOURS.map((c): Suggestion => ({ name: c.code, kind: "setting", syntax: c.code, description: c.name })),
  { name: "TM", kind: "setting", syntax: "TM", description: "The window's own colour" },
];

/** What fits at the end of `before` (the text up to the caret). Null if this isn't a configuration cell. */
export function configCatalog(before: string, names: Suggestion[]): Suggestion[] | null {
  if (!isConfigText(before)) return null;
  const inside = /([A-Za-z]+)\s*\(([^()]*(?:\([^()]*\)[^()]*)*)$/.exec(before);
  if (!inside) return COMMANDS;
  const command = inside[1].toLowerCase();
  const arg = inside[2].replace(/\([^()]*\)/g, "").split(",").length; // which part of the command, from 1
  const places = [...PLACES, ...names.filter((s) => s.kind === "named range")];
  if (/^colou?r$/.test(command)) return arg === 1 ? places : COLOURS;
  if (command === "bargrid") return arg === 3 ? COLOURS : arg === 5 ? places.slice(1) : [];
  return [];
}
