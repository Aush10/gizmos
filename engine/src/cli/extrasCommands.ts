// Terminal commands for cell extras: number formats, checkboxes, dropdowns and conditional colours.

import type { Session } from "./session.ts";
import type { ConditionType } from "../extras/conditionalFormats.ts";
import { historyFor } from "./editCommands.ts";
import { setNumberFormat } from "../extras/numberFormats.ts";
import { setCheckbox, toggleCheckbox } from "../extras/checkboxes.ts";
import { setDropdown } from "../extras/dropdowns.ts";
import { printGrid } from "./printGrid.ts";

// "color A1:A5 >10 red" style conditions, mapped to rule types.
const CONDITIONS: [RegExp, ConditionType][] = [
  [/^>=(.+)$/, "greaterOrEqual"], [/^<=(.+)$/, "lessOrEqual"], [/^<>(.+)$/, "notEqual"],
  [/^>(.+)$/, "greater"], [/^<(.+)$/, "less"], [/^=(.+)$/, "equal"],
  [/^contains:(.+)$/i, "contains"], [/^formula:(.+)$/i, "formula"],
  [/^empty$/i, "empty"], [/^notempty$/i, "notEmpty"],
];

export function runExtrasCommand(cmd: string, rest: string, s: Session): string | null {
  const h = historyFor(s);
  const [range, ...args] = rest.split(/\s+/);
  switch (cmd) {
    case "format":
      if (!range) return "Usage: format A1:B3 percent   (or a code like 0.00, $#,##0, yyyy-mm-dd; 'auto' to clear)";
      h.record(`Format ${range}`, () => setNumberFormat(s.wb, range, args[0] === "auto" ? null : args.join(" ")));
      return printGrid(s.wb);
    case "checkbox":
      if (!range) return "Usage: checkbox A1:A5 [off]";
      h.record(`Checkbox ${range}`, () => setCheckbox(s.wb, range, args[0] !== "off"));
      return printGrid(s.wb);
    case "tick":
      if (!range) return "Usage: tick A1";
      h.record(`Tick ${range}`, () => toggleCheckbox(s.wb, range));
      return printGrid(s.wb);
    case "dropdown": {
      if (!range || !args.length) return "Usage: dropdown B1:B5 Yes,No,Maybe [warn]   or   dropdown B1 range D1:D9 [warn]";
      const strict = args.at(-1) !== "warn";
      const rule = args[0] === "range"
        ? { kind: "range" as const, range: args[1], strict }
        : { kind: "list" as const, items: args[0].split(",").map((x) => x.trim()).filter(Boolean), strict };
      h.record(`Dropdown ${range}`, () => setDropdown(s.wb, range, args[0] === "off" ? null : rule));
      return `Dropdown on ${range.toUpperCase()}${args[0] === "off" ? " removed" : ""}`;
    }
    case "color": {
      const [cond, colour] = args;
      const hit = CONDITIONS.map(([re, type]) => ({ m: re.exec(cond ?? ""), type })).find((x) => x.m);
      if (!range || !hit || !colour) return "Usage: color A1:A5 >10 red   (conditions: >x <x >=x <=x =x <>x contains:x formula:A1>B1 empty notempty)";
      h.record(`Colour ${range}`, () =>
        s.wb.conditionalFormats.add({ range, type: hit.type, value: hit.m![1], style: { fill: colour } }));
      return `Rule added: ${range.toUpperCase()} ${cond} → ${colour}`;
    }
  }
  return null;
}
