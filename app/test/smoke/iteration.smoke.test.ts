// Iterative calculation: turning it on from the Grid size menu lets a loop calculate.

import { test } from "node:test";
import assert from "node:assert/strict";
import { openApp, cellText, gizmoMenu } from "./openApp.ts";

test("iterative calculation toggle in the Grid size menu", async () => {
  const { browser, page, errors } = await openApp();
  try {
    await page.keyboard.type("=A1+1");
    await page.keyboard.press("Enter");
    assert.equal(await cellText(page, 0, 0), "#REF!");
    await gizmoMenu(page, "Grid size");
    await page.check('.iteration-form input[aria-label="Iterative calculation"]');
    assert.equal(await cellText(page, 0, 0), "3");
    await page.fill('.iteration-form input[aria-label="Max iterations"]', "5");
    await page.press('.iteration-form input[aria-label="Max iterations"]', "Tab");
    assert.equal(await cellText(page, 0, 0), "5");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
