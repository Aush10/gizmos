import { test } from "node:test";
import assert from "node:assert/strict";
import { Workbook, ErrorValue } from "../src/index.ts";

test("setValue keeps values as they are, with no typing rules", () => {
  const wb = new Workbook();
  wb.setValue("A1", "=1+1");
  wb.setValue("A2", "007");
  wb.setValue("A3", 2.5);
  wb.setValue("A4", new ErrorValue("#N/A"));
  assert.equal(wb.getDisplay("A1"), "=1+1");
  assert.equal(wb.getDisplay("A2"), "007");
  wb.setCell("B1", "=A3*2");
  wb.setCell("B2", "=A4+1");
  assert.equal(wb.getDisplay("B1"), "5");
  assert.equal(wb.getDisplay("B2"), "#N/A");
  wb.setValue("A3", null);
  assert.equal(wb.getDisplay("B1"), "0");
});
