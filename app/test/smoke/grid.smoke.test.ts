// Drives the real window in headless Chrome: typing, formulas, keyboard moves, undo, autosave.

import { test } from "node:test";
import assert from "node:assert/strict";
import { openApp, cellText } from "./openApp.ts";

test("type numbers and a formula, see the result", async () => {
  const { browser, page, errors } = await openApp();
  try {
    await page.keyboard.type("5");
    await page.keyboard.press("Enter");
    await page.keyboard.type("=A1*[2+1]");
    await page.keyboard.press("Enter");
    assert.equal(await cellText(page, 1, 0), "15");
    assert.equal(await page.locator(".formula-bar .address").innerText(), "A3");

    await page.keyboard.press("ArrowUp");
    assert.equal(await page.locator(".formula-bar .formula").inputValue(), "=A1*[2+1]");

    await page.keyboard.type("=1/0");
    await page.keyboard.press("Tab");
    await page.keyboard.press("ArrowLeft");
    assert.equal(await cellText(page, 1, 0), "#DIV/0!");
    assert.match(await page.locator(".status-bar .message").innerText(), /divide by zero|division/i);

    await page.keyboard.press("Control+z");
    assert.equal(await cellText(page, 1, 0), "15");

    await page.click('td[data-row="2"][data-col="1"]');
    await page.keyboard.type("=SEQUENCE(2)");
    await page.keyboard.press("Enter");
    assert.equal(await cellText(page, 3, 1), "2");

    await page.click('td[data-row="0"][data-col="0"]');
    await page.click('td[data-row="1"][data-col="0"]', { modifiers: ["Shift"] });
    assert.match(await page.locator(".status-bar .stats").innerText(), /Sum: 20/);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

test("formula bar edits and work is saved between visits", async () => {
  const { browser, page, errors } = await openApp();
  try {
    await page.click('td[data-row="0"][data-col="2"]');
    await page.fill(".formula-bar .formula", "=2+2");
    await page.keyboard.press("Enter");
    assert.equal(await cellText(page, 0, 2), "4");
    await page.waitForTimeout(600); // autosave delay
    await page.reload();
    await page.waitForSelector("table.grid td");
    assert.equal(await cellText(page, 0, 2), "4");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
