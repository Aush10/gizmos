// Workspaces, grid size, names panel and autocomplete in the real window.

import { test } from "node:test";
import assert from "node:assert/strict";
import { openApp, cellText, gizmoMenu } from "./openApp.ts";

test("new workspace, cross-workspace formula, switch back", async () => {
  const { browser, page, errors } = await openApp();
  try {
    await page.keyboard.type("42");
    await page.keyboard.press("Enter");
    await gizmoMenu(page, "Workspace:");
    await page.click("text=+ New workspace");
    await page.fill(".inline-form input", "Second");
    await page.click(".inline-form button");
    assert.match(await page.locator(".status-bar .message").innerText(), /Second/);
    await page.click('td[data-row="0"][data-col="0"]');
    await page.keyboard.type("=Untitled!A1+1");
    await page.keyboard.press("Enter");
    assert.equal(await cellText(page, 0, 0), "43");
    await gizmoMenu(page, "Workspace:");
    await page.click(".menu-item:has-text('Untitled')");
    assert.equal(await cellText(page, 0, 0), "42");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

test("grid size, names panel, autocomplete", async () => {
  const { browser, page, errors } = await openApp();
  try {
    await gizmoMenu(page, "Grid size");
    await page.fill('input[aria-label="Rows"]', "3");
    await page.fill('input[aria-label="Columns"]', "7");
    await page.click(".size-form button");
    assert.equal(await page.locator("tbody tr").count(), 3);
    assert.equal(await page.locator("thead th.col-head").count(), 7);

    await gizmoMenu(page, "Names panel");
    await page.fill('.name-form input[aria-label="Name"]', "vat");
    await page.fill('.name-form input[aria-label="Refers to"]', "0.2");
    await page.click(".name-form button");
    await page.fill('input[aria-label="Function definition"]', "MARKUP(p, pct) = p*(1+pct)");
    await page.click(".fn-form button");
    assert.match(await page.locator(".names-panel").innerText(), /MARKUP\(p, pct\)/);

    await page.click('td[data-row="0"][data-col="0"]');
    await page.keyboard.type("=MAR");
    assert.match(await page.locator(".suggestions").innerText(), /MARKUP\(p, pct\)/);
    await page.keyboard.press("Tab");
    await page.keyboard.type("100, va");
    await page.keyboard.press("Tab");
    await page.keyboard.type(")");
    await page.keyboard.press("Enter");
    assert.equal(await page.locator(".cell-editor").isHidden(), true);
    assert.equal(await cellText(page, 0, 0), "120");
    assert.equal(await page.locator('td[data-row="0"][data-col="0"]').evaluate(() => (window as any).gizmo.state.wb.getInput("A1")), "=MARKUP(100, vat)");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
