import { test } from "node:test";
import assert from "node:assert/strict";
import { Workbook, SheetLinks, WorkspaceStore, MemoryAdapter } from "../src/index.ts";

function linked() {
  const links = new SheetLinks();
  const budget = new Workbook("Budget", 5, 5);
  const trip = new Workbook("My Trip", 5, 5);
  links.add(budget);
  links.add(trip);
  return { links, budget, trip };
}

test("formulas read other sheets", () => {
  const { budget, trip } = linked();
  budget.setCell("A1", "100");
  budget.setCell("A2", "50");
  trip.setCell("A1", "=Budget!A1*2");
  trip.setCell("A2", "=SUM(budget!A1:A2)");
  budget.setCell("B1", "='My Trip'!A1+1");
  assert.equal(trip.getDisplay("A1"), "200");
  assert.equal(trip.getDisplay("A2"), "150");
  assert.equal(budget.getDisplay("B1"), "201");
});

test("changes in one sheet update the other", () => {
  const { budget, trip } = linked();
  budget.setCell("A1", "1");
  trip.setCell("A1", "=Budget!A1");
  assert.equal(trip.getDisplay("A1"), "1");
  budget.setCell("A1", "9");
  assert.equal(trip.getDisplay("A1"), "9");
});

test("missing sheets and cross-sheet loops are reported", () => {
  const { budget, trip } = linked();
  budget.setCell("A1", "=Nope!A1");
  assert.match(budget.explain("A1")!, /Unresolved sheet name 'Nope'/);
  budget.setCell("A2", "='My Trip'!A2");
  trip.setCell("A2", "=Budget!A2");
  assert.equal(budget.getDisplay("A2"), "#REF!");
});

test("renaming keeps links working", () => {
  const { budget, trip } = linked();
  budget.setCell("A1", "5");
  budget.rename("Money");
  trip.setCell("A1", "=Money!A1");
  assert.equal(trip.getDisplay("A1"), "5");
});

test("openAll loads saved workspaces linked together", async () => {
  const store = new WorkspaceStore(new MemoryAdapter());
  const a = new Workbook("A", 3, 3);
  a.setCell("A1", "=B!A1+1");
  const b = new Workbook("B", 3, 3);
  b.setCell("A1", "41");
  await store.save(a);
  await store.save(b);
  const links = await store.openAll();
  assert.equal(links.get("A")!.getDisplay("A1"), "42");
});
