// Small polish features: copy marker, menu key, editing a name in place, month autofill.

import { test } from "node:test";
import assert from "node:assert/strict";
import { openApp, cellText, gizmoMenu } from "./openApp.ts";

const cell = (r: number, c: number) => `td[data-row="${r}"][data-col="${c}"]`;

test("copy marker, Shift+F10 menu, edit a name, autofill months", async () => {
  const { browser, page, errors } = await openApp();
  try {
    await page.keyboard.type("Jan");
    await page.keyboard.press("Enter");
    await page.click(cell(0, 0));
    await page.keyboard.press("Control+c");
    assert.equal(await page.locator(".copy-marker").isVisible(), true);
    await page.keyboard.press("Escape");
    assert.equal(await page.locator(".copy-marker").isVisible(), false);

    await page.keyboard.press("Shift+F10");
    assert.equal(await page.locator(".cell-menu").isVisible(), true);
    await page.keyboard.press("Escape");

    const handle = await page.locator(".fill-handle").boundingBox();
    const a4 = await page.locator(cell(3, 0)).boundingBox();
    await page.mouse.move(handle!.x + 3, handle!.y + 3);
    await page.mouse.down();
    await page.mouse.move(a4!.x + 10, a4!.y + 10, { steps: 5 });
    await page.mouse.up();
    assert.equal(await cellText(page, 3, 0), "Apr");

    await gizmoMenu(page, "Names panel");
    await page.fill('.name-form input[aria-label="Name"]', "rate");
    await page.fill('.name-form input[aria-label="Refers to"]', "0.1");
    await page.click(".name-form button");
    await page.click("code.editable:has-text('rate = 0.1')");
    await page.fill('.name-form input[aria-label="Refers to"]', "0.25");
    await page.click(".name-form button:has-text('Save')");
    assert.match(await page.locator(".names-panel").innerText(), /rate = 0.25/);
    assert.doesNotMatch(await page.locator(".names-panel").innerText(), /rate = 0.1\b/);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
