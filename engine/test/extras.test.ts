import { test } from "node:test";
import assert from "node:assert/strict";
import { makeBook } from "./helpers/calc.ts";
import {
  Workbook, MemoryAdapter, WorkspaceStore, EditHistory, setCheckbox, toggleCheckbox, setDropdown,
  dropdownChoices, validationWarning, setNumberFormat, copyCells, pasteCells, autofill,
} from "../src/index.ts";

test("number formats change only how a cell looks", () => {
  const wb = makeBook({ A1: "0.256", A2: "1234.5", A3: "2026-12-09", A4: "hello", A5: "=1/0" });
  setNumberFormat(wb, "A1", "percent");
  setNumberFormat(wb, "A2", "$#,##0.00");
  setNumberFormat(wb, "A3", "dddd");
  setNumberFormat(wb, "A4:A5", "0.00");
  assert.equal(wb.getDisplay("A1"), "25.60%");
  assert.equal(wb.getValue("A1"), 0.256);
  assert.equal(wb.getDisplay("A2"), "$1,234.50");
  assert.equal(wb.getDisplay("A3"), "Wednesday");
  assert.equal(wb.getDisplay("A4"), "hello");
  assert.equal(wb.getDisplay("A5"), "#DIV/0!");
  setNumberFormat(wb, "A1", null);
  assert.equal(wb.getDisplay("A1"), "0.256");
});

test("checkboxes hold TRUE/FALSE and feed formulas", () => {
  const wb = makeBook({ B1: '=COUNTIF(A1:A3, TRUE)' });
  setCheckbox(wb, "A1:A3");
  assert.equal(wb.getInput("A2"), "FALSE");
  toggleCheckbox(wb, "A2");
  toggleCheckbox(wb, "A3");
  toggleCheckbox(wb, "A3");
  assert.equal(wb.getDisplay("B1"), "1");
  const view = wb.grid()[1][0];
  assert.equal(view.checkbox, true);
  assert.equal(view.value, true);
  setCheckbox(wb, "A1:A3", false);
  assert.equal(wb.grid()[1][0].checkbox, false);
});

test("dropdowns from a list or a range; strict rejects, lenient warns", () => {
  const wb = makeBook({ D1: "Red", D2: "Green", D3: "Red", D4: "Blue" });
  setDropdown(wb, "A1", { kind: "list", items: ["Yes", "No"], strict: true });
  setDropdown(wb, "A2", { kind: "range", range: "D1:D5", strict: false });
  assert.deepEqual(dropdownChoices(wb, "A1"), ["Yes", "No"]);
  assert.deepEqual(dropdownChoices(wb, "A2"), ["Red", "Green", "Blue"]);
  wb.setCell("A1", "yes");
  assert.throws(() => wb.setCell("A1", "Maybe"), /isn't one of the allowed values: Yes, No/);
  assert.equal(wb.getInput("A1"), "yes");
  wb.setCell("A2", "Purple");
  assert.match(validationWarning(wb, "A2") ?? "", /Purple/);
  assert.equal(validationWarning(wb, "A1"), null);
  wb.defineNamedRange("colours", "D1:D4");
  setDropdown(wb, "A3", { kind: "range", range: "colours", strict: true });
  assert.equal(dropdownChoices(wb, "A3")!.length, 3);
  assert.equal(dropdownChoices(wb, "B1"), null);
});

test("conditional formats: first matching rule wins; custom formulas shift", () => {
  const wb = makeBook({ A1: "5", A2: "15", A3: "25", A4: "", B1: "apple pie", B2: "banana", B3: "x" });
  wb.conditionalFormats.add({ range: "A1:A4", type: "greater", value: "20", style: { fill: "red" } });
  wb.conditionalFormats.add({ range: "A1:A4", type: "between", value: "10", value2: "=10*2", style: { fill: "yellow" } });
  wb.conditionalFormats.add({ range: "A1:A4", type: "empty", style: { fill: "grey" } });
  wb.conditionalFormats.add({ range: "B1:B3", type: "contains", value: "PIE", style: { bold: true } });
  wb.conditionalFormats.add({ range: "C1:C3", type: "formula", value: "=A1>10", style: { text: "blue" } });
  const g = wb.grid();
  assert.equal(g[0][0].style, null);
  assert.deepEqual(g[1][0].style, { fill: "yellow" });
  assert.deepEqual(g[2][0].style, { fill: "red" });
  assert.deepEqual(g[3][0].style, { fill: "grey" });
  assert.deepEqual(g[0][1].style, { bold: true });
  assert.equal(g[1][1].style, null);
  assert.equal(g[0][2].style, null);
  assert.deepEqual(g[1][2].style, { text: "blue" });
  wb.conditionalFormats.move(0, 2);
  assert.deepEqual(wb.conditionalFormats.list().map((r) => r.type).slice(0, 3), ["between", "empty", "greater"]);
  wb.conditionalFormats.move(3, 0);
  wb.conditionalFormats.update(0, { range: "A1:A4", type: "notEmpty", style: { italic: true } });
  assert.deepEqual(wb.grid()[2][0].style, { italic: true });
});

test("extras save, reopen, undo, copy and autofill", async () => {
  const store = new WorkspaceStore(new MemoryAdapter());
  const wb = new Workbook("Extras", 5, 5);
  setNumberFormat(wb, "A1", "0.0");
  setCheckbox(wb, "B1");
  setDropdown(wb, "C1", { kind: "list", items: ["a", "b"], strict: true });
  wb.conditionalFormats.add({ range: "A1:A5", type: "greater", value: "1", style: { fill: "#ff0" } });
  wb.setCell("A1", "3");
  await store.save(wb);
  const back = await store.open("Extras");
  assert.equal(back.getDisplay("A1"), "3.0");
  assert.equal(back.grid()[0][1].checkbox, true);
  assert.deepEqual(back.grid()[0][0].style, { fill: "#ff0" });
  assert.throws(() => back.setCell("C1", "z"));

  const h = new EditHistory(back);
  h.record("format", () => setNumberFormat(back, "A1", "0.000"));
  assert.equal(back.getDisplay("A1"), "3.000");
  h.undo();
  assert.equal(back.getDisplay("A1"), "3.0");

  pasteCells(back, copyCells(back, "A1:C1"), "A2");
  assert.equal(back.getDisplay("A2"), "3.0");
  assert.equal(back.grid()[1][1].checkbox, true);
  assert.deepEqual(dropdownChoices(back, "C2"), ["a", "b"]);
  autofill(back, "B1", "B1:B4");
  assert.equal(back.grid()[3][1].checkbox, true);

  const v1 = { format: "gizmo-workspace", version: 1, name: "Old", rows: 2, cols: 2, cells: { A1: "1" }, namedRanges: [], namedFunctions: [] };
  await new MemoryAdapter().write("x", "");
  const adapter = new MemoryAdapter();
  await adapter.write("Old.gizmo.json", JSON.stringify(v1));
  assert.equal((await new WorkspaceStore(adapter).open("Old")).getDisplay("A1"), "1");
});
