// Data bars from the cell menu, and the grid growing to fit a spill, in the real window.

import { test } from "node:test";
import assert from "node:assert/strict";
import { openApp, cellText } from "./openApp.ts";

const cell = (r: number, c: number) => `td[data-row="${r}"][data-col="${c}"]`;

test("a spill past the edge grows the grid; data bars draw from the cell menu", async () => {
  const { browser, page, errors } = await openApp();
  try {
    await page.keyboard.type("=SEQUENCE(7)*10");
    await page.keyboard.press("Enter");
    assert.equal(await page.locator("table.grid tbody tr").count(), 7);
    assert.equal(await cellText(page, 6, 0), "70");
    assert.match(await page.locator(".status-bar .message").innerText(), /Grid grew to 7x5/);

    await page.click(cell(0, 0));
    await page.click(cell(6, 0), { modifiers: ["Shift"] });
    await page.click(cell(6, 0), { button: "right" });
    await page.click("text=Data bars…");
    await page.click(".rule-form button.primary");
    const bg = await page.locator(cell(6, 0)).evaluate((e) => (e as HTMLElement).style.background);
    assert.match(bg, /linear-gradient/);
    await page.click(cell(0, 2));
    if (process.env.GIZMO_SHOTS) await page.screenshot({ path: process.env.GIZMO_SHOTS + "/data-bars.png" });
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
