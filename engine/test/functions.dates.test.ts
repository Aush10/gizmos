import { test } from "node:test";
import assert from "node:assert/strict";
import { calc, makeBook } from "./helpers/calc.ts";

test("DATE and parts", () => {
  assert.equal(calc("=DATE(2026, 12, 9)"), "46365");
  assert.equal(calc("=DAY(DATE(2026, 12, 9))"), "9");
  assert.equal(calc("=MONTH(DATE(2026, 13, 1))"), "1"); // month 13 rolls over
  assert.equal(calc('=YEAR("2026-12-09")'), "2026");
  assert.equal(calc('=WEEKDAY("12/9/2026")'), "4"); // Wednesday
  assert.equal(calc('=WEEKDAY("12/9/2026", 2)'), "3");
});

test("date math", () => {
  assert.equal(calc('=DAYS("2026-12-25", "2026-12-09")'), "16");
  assert.equal(calc('=DAYS360("2026-01-31", "2026-03-31")'), "60");
  assert.equal(calc('=DAYS360("2026-02-28", "2026-03-31")'), "30");
  assert.equal(calc('=DAY(EDATE("2026-01-31", 1))'), "28");
  assert.equal(calc('=DAY(EOMONTH("2028-02-10", 0))'), "29");
  assert.equal(calc('=DATEDIF("2000-05-20", "2026-12-09", "Y")'), "26");
  assert.equal(calc('=DATEDIF("2000-05-20", "2026-12-09", "YM")'), "6");
});

test("TODAY uses the workbook clock and shows as a date", () => {
  const wb = makeBook({ A1: "=TODAY()", A2: "=TODAY()+7", A3: "=A2-A1", A4: "2026-12-25", A5: "=DAY(TODAY())" });
  wb.now = () => new Date(2026, 11, 9, 13, 30);
  wb.recalculate();
  assert.equal(wb.getDisplay("A1"), "12/9/2026");
  assert.equal(wb.getDisplay("A2"), "12/16/2026");
  assert.equal(wb.getDisplay("A3"), "7");
  assert.equal(wb.getDisplay("A4"), "12/25/2026");
  assert.equal(wb.getDisplay("A5"), "9");
});
