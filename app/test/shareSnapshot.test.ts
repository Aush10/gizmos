import { test } from "node:test";
import assert from "node:assert/strict";
import { WorkspaceStore, MemoryAdapter, setCheckbox, setNumberFormat } from "../src/engine.ts";
import { Workspaces } from "../src/state/workspaces.ts";
import { AppState } from "../src/state/appState.ts";
import { shareSnapshot } from "../src/share/shareSnapshot.ts";

test("sharing: every workspace's shown values, with errors marked and blanks left out", async () => {
  const ws = await Workspaces.load(new WorkspaceStore(new MemoryAdapter()));
  const state = new AppState(ws.first());
  state.wb.setCell("A1", "12");
  state.wb.setCell("A2", "=A1*3");
  state.wb.setCell("A3", "=1/0");
  setCheckbox(state.wb, "B1", true);
  (await ws.create("Budget")).setCell("B2", "=Untitled!A2+1");
  const budget = ws.get("Budget")!;
  budget.setCell("C3", "1200.5");
  setNumberFormat(budget, "C3", "$#,##0.00");

  const shared = shareSnapshot(state.wb, state.grid, ws.links.list());
  assert.equal(shared.active, "Untitled");
  const cells = Object.fromEntries(shared.workspaces.map((w) => [w.name, w.cells]));
  assert.deepEqual(cells.Untitled, {
    A1: { text: "12", value: 12 }, B1: { text: "FALSE", value: false }, A2: { text: "36", value: 36 }, A3: { text: "#DIV/0!", error: true },
  });
  assert.deepEqual(cells.Budget, { B2: { text: "37", value: 37 }, C3: { text: "$1,200.50", value: 1200.5 } });
});
