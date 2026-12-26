// Runs one line typed in the terminal and returns the text to print.

import type { Session } from "./session.ts";
import { Workbook } from "../workbook/workbook.ts";
import { isA1 } from "../parser/cellAddress.ts";
import { displayValue } from "../format/displayValue.ts";
import { listFunctions } from "../functions/registry.ts";
import { applyingConfigSize } from "../config/configSize.ts";
import { ErrorValue } from "../values/errorValue.ts";
import { printGrid } from "./printGrid.ts";
import { HELP } from "./helpText.ts";
import { runEditCommand, historyFor } from "./editCommands.ts";
import { runExtrasCommand } from "./extrasCommands.ts";

const SIZE = /^(\d+)\s*x\s*(\d+)$/i;
const FN_DEF = /^([A-Za-z_][\w.]*)\s*\(([^)]*)\)\s*=\s*(.+)$/;
const NAME_DEF = /^([A-Za-z_][\w.]*)\s*=\s*(.+)$/;

export async function runCommand(line: string, s: Session): Promise<string> {
  const text = line.trim();
  if (!text) return "";
  const [word] = text.split(/\s+/);
  const rest = text.slice(word.length).trim();
  const cmd = word.toLowerCase();

  if (text.startsWith("=")) return showValue(s.wb.evaluateFormula(text));
  if (isA1(word)) return cellCommand(s, word, text.slice(word.length).replace(/^ /, ""));

  const edited = runEditCommand(cmd, rest, s);
  if (edited !== null) return edited;
  const extra = runExtrasCommand(cmd, rest, s);
  if (extra !== null) return extra;

  switch (cmd) {
    case "help": return HELP;
    case "show": return printGrid(s.wb);
    case "recalc": s.wb.recalculate(); return printGrid(s.wb);
    case "iterate": return iterateCommand(s, rest);
    case "size": {
      const m = SIZE.exec(rest);
      if (!m) return "Usage: size 6x8";
      historyFor(s).record("Resize", () => s.wb.resize(Number(m[1]), Number(m[2])));
      return printGrid(s.wb);
    }
    case "name": {
      const m = NAME_DEF.exec(rest);
      if (!m) return "Usage: name rate = B1:B4";
      historyFor(s).record(`Name ${m[1]}`, () => s.wb.defineNamedRange(m[1], m[2]));
      return `Named range ${m[1]} = ${m[2]}`;
    }
    case "fn":
    case "libfn": {
      const m = FN_DEF.exec(rest);
      if (!m) return "Usage: fn TAX(x) = x*1.2";
      const params = m[2].split(",").map((p) => p.trim()).filter(Boolean);
      if (cmd === "fn") historyFor(s).record(`Function ${m[1]}`, () => s.wb.defineNamedFunction(m[1], params, m[3]));
      else {
        s.library.define(m[1], params, m[3]);
        await s.store.saveLibrary(s.library);
        s.wb.recalculate();
      }
      return `${cmd === "fn" ? "Workspace" : "Library"} function ${m[1]}(${params.join(", ")}) = ${m[3]}`;
    }
    case "names": return listNames(s);
    case "funcs": {
      const q = rest.toUpperCase();
      return listFunctions().filter((f) => f.name.includes(q)).map((f) => `${f.syntax.padEnd(55)} ${f.description}`).join("\n");
    }
    case "new": {
      const m = /^(.*?)\s*(\d+\s*x\s*\d+)?$/i.exec(rest)!;
      const size = m[2] ? SIZE.exec(m[2])! : null;
      const wb = new Workbook(m[1] || "Untitled", size ? Number(size[1]) : 5, size ? Number(size[2]) : 5, s.library);
      s.links.add(wb);
      s.wb = wb;
      return printGrid(s.wb);
    }
    case "save": await s.store.save(s.wb); return `Saved "${s.wb.name}"`;
    case "open": {
      let wb = s.links.get(rest);
      if (!wb) {
        wb = await s.store.open(rest, s.library);
        s.links.add(wb);
      }
      s.wb = wb;
      return printGrid(s.wb);
    }
    case "sheets": return s.links.list().map((w) => (w === s.wb ? "* " : "  ") + w.name).join("\n");
    case "rename": s.wb.rename(rest); return `Renamed to "${rest}" (save to keep it)`;
    case "list": return (await s.store.list()).join("\n") || "(no saved workspaces)";
    case "delete":
      if (s.wb.name.toUpperCase() === rest.toUpperCase()) return "Open a different workspace before deleting this one";
      await s.store.delete(rest);
      s.links.remove(rest);
      return `Deleted "${rest}"`;
  }
  return `Unknown command "${word}". Type help for the list.`;
}

function iterateCommand(s: Session, rest: string): string {
  const m = /^(on|off)?\s*(\d+)?$/i.exec(rest);
  if (!m) return "Usage: iterate on 3  |  iterate off";
  const enabled = m[1] ? m[1].toLowerCase() === "on" : s.wb.iteration.enabled;
  const maxIterations = m[2] ? Number(m[2]) : s.wb.iteration.maxIterations;
  historyFor(s).record("Iterative calculation", () => s.wb.setIteration({ enabled, maxIterations }));
  const it = s.wb.iteration;
  return it.enabled ? `Iterative calculation on, up to ${it.maxIterations} iterations` : "Iterative calculation off";
}

function cellCommand(s: Session, address: string, input: string): string {
  if (input === "") {
    const raw = s.wb.getInput(address);
    const why = s.wb.explain(address);
    return `${address.toUpperCase()}: ${raw || "(empty)"} → ${s.wb.getDisplay(address)}${why ? `  (${why})` : ""}`;
  }
  historyFor(s).record(`Edit ${address.toUpperCase()}`, () => applyingConfigSize(s.wb, () => s.wb.setCell(address, input)));
  return printGrid(s.wb);
}

function showValue(v: ReturnType<Workbook["evaluateFormula"]>): string {
  if (v instanceof ErrorValue) return `${v.code}  ${v.message}`;
  if (v && typeof v === "object" && "rows" in v) return v.rows.map((r) => r.map((x) => displayValue(x)).join("\t")).join("\n");
  return displayValue(v);
}

function listNames(s: Session): string {
  const out: string[] = [];
  for (const r of s.wb.namedRanges.list()) out.push(`range     ${r.name} = ${r.refersTo}`);
  for (const f of s.wb.namedFunctions.list()) out.push(`function  ${f.name}(${f.params.join(", ")}) = ${f.body}`);
  for (const f of s.library.list()) out.push(`library   ${f.name}(${f.params.join(", ")}) = ${f.body}`);
  return out.join("\n") || "(nothing named yet)";
}
