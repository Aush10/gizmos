// No menu bar: everything is in the right-click menus, and the top holds only the formula and the cell tracker.

import { test } from "node:test";
import assert from "node:assert/strict";
import { openApp, cellText, gizmoMenu } from "./openApp.ts";

const cell = (r: number, c: number) => `td[data-row="${r}"][data-col="${c}"]`;
const shot = (name: string) => (process.env.GIZMO_SHOTS ? { path: `${process.env.GIZMO_SHOTS}/${name}.png` } : null);

test("the top has no buttons, and a cell's menu reaches everything without scrolling", async () => {
  const { browser, page, errors } = await openApp();
  try {
    assert.equal(await page.locator(".topbar button").count(), 0);
    assert.match(await page.locator(".status-bar .message").innerText(), /^Untitled/);

    await page.click(cell(1, 1), { button: "right" });
    const menu = page.locator(".cell-menu");
    const text = await menu.innerText();
    for (const item of ["Copy", "Number format", "Colour rule", "Workspace: Untitled", "Grid size: 5×5", "Names panel"]) assert.ok(text.includes(item), item);
    assert.equal(await menu.evaluate((m) => m.scrollHeight <= m.clientHeight), true, "menu fits the window");
    if (shot("menu")) await page.screenshot(shot("menu")!);

    await page.click(".size-item");
    await page.keyboard.press("Escape");
    assert.equal(await page.locator(".popover").count(), 0);
    await page.keyboard.type("7"); // the keyboard goes back to the grid
    await page.keyboard.press("Enter");
    assert.equal(await cellText(page, 1, 1), "7");

    await page.click("th.corner", { button: "right" });
    assert.equal(await page.locator(".gizmo-menu").isVisible(), true);
    await page.keyboard.press("Escape");
    await gizmoMenu(page, "Names panel");
    assert.equal(await page.locator(".names-panel").isVisible(), true);
    await gizmoMenu(page, "✓ Names panel");
    assert.equal(await page.locator(".names-panel").isVisible(), false);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

test("the tracker shows the cells a formula uses, live, and jumps to them", async () => {
  const { browser, page, errors } = await openApp();
  try {
    for (const v of ["5", "=1/0", "8"]) { await page.keyboard.type(v); await page.keyboard.press("Enter"); }
    await gizmoMenu(page, "Names panel");
    await page.fill('.name-form input[aria-label="Name"]', "prices");
    await page.fill('.name-form input[aria-label="Refers to"]', "A1:A3");
    await page.click(".name-form button");
    await gizmoMenu(page, "Names panel");
    await page.click(cell(0, 1));
    assert.equal(await page.locator(".tracker").innerText(), "No cells used");
    await page.keyboard.type("=A1+SUM(prices)");
    assert.deepEqual(await page.locator(".tracker-tag").allInnerTexts(), ["A1 5", "A1:A3 A2 #DIV/0!"]);
    assert.equal(await page.locator("td.tracked").count(), 3);
    await page.keyboard.press("Enter");
    await page.click(cell(0, 1));
    if (shot("tracker")) await page.screenshot(shot("tracker")!);
    await page.click(".tracker-tag.error");
    assert.equal(await page.locator(".formula-bar .address").innerText(), "A1:A3");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
