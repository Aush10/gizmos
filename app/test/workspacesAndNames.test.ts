import { test } from "node:test";
import assert from "node:assert/strict";
import { WorkspaceStore, MemoryAdapter, Workbook, NamedFunctionTable } from "../src/engine.ts";
import { Workspaces } from "../src/state/workspaces.ts";
import { AppState } from "../src/state/appState.ts";
import { suggest, applySuggestion, catalogFor } from "../src/state/autocomplete.ts";

test("workspaces: create, link, rename, delete", async () => {
  const adapter = new MemoryAdapter();
  const ws = await Workspaces.load(new WorkspaceStore(adapter));
  assert.deepEqual(ws.names(), ["Untitled"]);
  const budget = await ws.create("Budget");
  budget.setCell("A1", "100");
  const other = ws.get("Untitled")!;
  other.setCell("A1", "=Budget!A1*2");
  assert.equal(other.getDisplay("A1"), "200");
  await ws.rename(budget, "Money");
  assert.equal(other.getDisplay("A1"), "#REF!", "old name no longer resolves");
  assert.deepEqual((await adapter.list()).sort(), ["Money.gizmo.json", "Untitled.gizmo.json"]);
  await assert.rejects(ws.create("money"), /already/);
  await assert.rejects(ws.create("Bad!Name"), /can't contain/);
  assert.equal(ws.freeName(), "Sheet 1");
  const next = await ws.remove("Money");
  assert.equal(next.name, "Untitled");
  await assert.rejects(ws.remove("Untitled"), /only workspace/);

  const again = await Workspaces.load(new WorkspaceStore(adapter));
  assert.deepEqual(again.names(), ["Untitled"]);
});

test("names from the window: ranges, workspace functions, library functions, undo", () => {
  const lib = new NamedFunctionTable();
  const s = new AppState(new Workbook("t", 5, 5, lib));
  s.wb.setCell("A1", "2");
  s.dispatch({ type: "defineName", name: "rate", refersTo: "A1" });
  s.dispatch({ type: "defineFunction", name: "DOUBLE", params: ["x"], body: "x*2" });
  s.dispatch({ type: "defineFunction", name: "HALF", params: ["x", " "], body: "x/2", library: true });
  assert.equal(s.wb.evaluateFormula("=DOUBLE(rate)+HALF(10)"), 9);
  assert.equal(s.libraryVersion, 1);
  s.dispatch({ type: "defineName", name: "pct", refersTo: "A1/100", oldName: "rate" });
  assert.equal(s.wb.namedRanges.has("rate"), false);
  s.dispatch({ type: "undo" });
  assert.equal(s.wb.namedRanges.has("rate"), true);
  s.dispatch({ type: "defineName", name: "SUM", refersTo: "1" });
  assert.match(s.message?.text ?? "", /built-in/);
  s.dispatch({ type: "removeFunction", name: "HALF", library: true });
  assert.equal(lib.has("HALF"), false);
});

test("autocomplete suggests functions and names, and inserts them", () => {
  const wb = new Workbook("t", 5, 5);
  wb.defineNamedRange("sumrange", "A1:A3");
  wb.defineNamedFunction("SUMSQ2", ["a"], "a*a");
  const cat = catalogFor(wb);
  const list = suggest("=1+su", 5, cat)!;
  assert.equal(list.start, 3);
  assert.deepEqual(list.items.slice(0, 2).map((i) => i.name), ["SUMSQ2", "sumrange"]);
  assert.ok(list.items.some((i) => i.name === "SUM"));
  const sum = list.items.find((i) => i.name === "SUM")!;
  assert.deepEqual(applySuggestion("=1+su", 5, list, sum), { text: "=1+SUM(", caret: 7 });
  assert.deepEqual(applySuggestion("=1+su*2", 5, list, list.items[1]), { text: "=1+sumrange*2", caret: 11 });
  assert.equal(suggest("su", 2, cat), null, "not a formula");
  assert.equal(suggest('="su', 4, cat), null, "inside quotes");
  assert.equal(suggest("=A1", 3, cat), null);
  assert.equal(suggest("=SUM", 4, cat)!.items[0].name, "SUM", "SUM also starts SUMIF etc.");
  assert.equal(suggest("=SUMSQ2", 7, cat), null, "exact single match: nothing to add");
});
