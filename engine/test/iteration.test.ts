import { test } from "node:test";
import assert from "node:assert/strict";
import { makeBook } from "./helpers/calc.ts";
import { workbookFromFile, workbookToFile } from "../src/storage/workspaceFormat.ts";

test("loops still show #REF! when iterative calculation is off", () => {
  const wb = makeBook({ A1: "=A1+1" });
  assert.equal(wb.getDisplay("A1"), "#REF!");
  assert.match(wb.explain("A1")!, /Circular/);
});

test("a cell that adds to itself runs once per iteration", () => {
  const wb = makeBook({ A1: "=A1+1" });
  wb.setIteration({ enabled: true, maxIterations: 3, threshold: 0 });
  assert.equal(wb.getValue("A1"), 3);
  // Loops carry on from their last value on the next calculation (like Sheets).
  wb.setIteration({ maxIterations: 5 });
  assert.equal(wb.getValue("A1"), 8);
  // Editing the cell itself starts it fresh.
  wb.setCell("A1", "=A1+1");
  assert.equal(wb.getValue("A1"), 5);
});

test("default limit is 3 and can't go above 5", () => {
  const wb = makeBook({ A1: "=A1+1" });
  wb.setIteration({ enabled: true, threshold: 0 });
  assert.equal(wb.iteration.maxIterations, 3);
  assert.equal(wb.getValue("A1"), 3);
  assert.throws(() => wb.setIteration({ maxIterations: 6 }), /1 to 5/);
  assert.throws(() => wb.setIteration({ maxIterations: 0 }), /1 to 5/);
});

test("a loop through two cells converges toward its answer", () => {
  // B1 = A1/2 + 10, A1 = B1 → settles at 20.
  const wb = makeBook({ A1: "=B1", B1: "=A1/2+10" });
  wb.setIteration({ enabled: true, maxIterations: 5, threshold: 0 });
  const a = wb.getValue("A1") as number;
  assert.ok(Math.abs(a - 20) < 2, `A1 = ${a}`);
});

test("stops early once values settle under the threshold", () => {
  const wb = makeBook({ A1: "=MIN(A1+1, 2)" });
  wb.setIteration({ enabled: true, maxIterations: 5 });
  assert.equal(wb.getValue("A1"), 2);
});

test("cells outside the loop are unaffected and still update", () => {
  const wb = makeBook({ A1: "=A1+B1", B1: "10", C1: "=B1*2" });
  wb.setIteration({ enabled: true, maxIterations: 2, threshold: 0 });
  assert.equal(wb.getValue("A1"), 20);
  assert.equal(wb.getValue("C1"), 20);
  wb.setCell("B1", "1");
  assert.equal(wb.getValue("A1"), 22); // carries on from 20
});

test("iteration settings are saved with the workspace", () => {
  const wb = makeBook({ A1: "=A1+1" });
  wb.setIteration({ enabled: true, maxIterations: 4, threshold: 0 });
  const back = workbookFromFile(JSON.parse(JSON.stringify(workbookToFile(wb))));
  assert.deepEqual(back.iteration, { enabled: true, maxIterations: 4, threshold: 0 });
  assert.equal(back.getValue("A1"), 4);
  const old = workbookToFile(wb);
  delete old.iteration;
  assert.equal(workbookFromFile(old).iteration.enabled, false);
});

test("IT(...) lets one formula loop without the workspace setting", () => {
  const wb = makeBook({ C1: "=IT(IF(C1=C1, C1+1, C1))" });
  assert.equal(wb.iteration.enabled, false);
  assert.equal(wb.getValue("C1"), 3);
  wb.setCell("C1", "=IT(C1+1, 5)");
  assert.equal(wb.getValue("C1"), 5);
  wb.setCell("C1", "=iterate(C1+2, 2)");
  assert.equal(wb.getValue("C1"), 4);
});

test("IT on any cell in a loop allows the whole loop; other loops still error", () => {
  const wb = makeBook({ A1: "=B1", B1: "=IT(A1+1)", D1: "=D1+1" });
  assert.equal(wb.getValue("A1"), 3);
  assert.equal(wb.getValue("B1"), 3);
  assert.equal(wb.getDisplay("D1"), "#REF!");
  assert.match(wb.explain("D1")!, /IT\(/);
});

test("IT without a loop just returns its value, and times must be 1 to 5", () => {
  const wb = makeBook({ A1: "=IT(2+3)", A2: "=IT(1, 6)", A3: "=IT(1, 1.5)" });
  assert.equal(wb.getValue("A1"), 5);
  assert.equal(wb.getDisplay("A2"), "#VALUE!");
  assert.equal(wb.getDisplay("A3"), "#VALUE!");
});

test("a hold cell keeps its last value while the switch is on", () => {
  // Aush's example: Q16 follows Q11 while Q15 is 0, and holds it once Q15 is 1.
  const wb = makeBook({ Q11: "7", Q15: "0", Q16: "=IT(IF(Q15=0, Q11, Q16))" }, 20, 20);
  assert.equal(wb.getValue("Q16"), 7);
  wb.setCell("Q15", "1");
  assert.equal(wb.getValue("Q16"), 7);
  wb.setCell("Q11", "9");
  assert.equal(wb.getValue("Q16"), 7);
  wb.setCell("Q15", "0");
  assert.equal(wb.getValue("Q16"), 9);
});

test("a held value survives saving and reopening, and undo", async () => {
  const { EditHistory } = await import("../src/edits/editHistory.ts");
  const wb = makeBook({ Q11: "7", Q15: "0", Q16: "=IT(IF(Q15=0, Q11, Q16))" }, 20, 20);
  assert.equal(wb.getValue("Q16"), 7);
  wb.setCell("Q15", "1");
  wb.setCell("Q11", "9");
  assert.equal(wb.getValue("Q16"), 7);
  const back = workbookFromFile(JSON.parse(JSON.stringify(workbookToFile(wb))));
  assert.equal(back.getValue("Q16"), 7);
  const history = new EditHistory(back);
  history.record("edit", () => back.setCell("Q20", "x"));
  history.undo();
  assert.equal(back.getValue("Q16"), 7);
});
