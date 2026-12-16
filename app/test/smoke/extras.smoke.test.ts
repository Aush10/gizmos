// The right-click cell menu, tick boxes, dropdowns, colour rules and click-to-reference in the real window.

import { test } from "node:test";
import assert from "node:assert/strict";
import { openApp, cellText } from "./openApp.ts";

const cell = (r: number, c: number) => `td[data-row="${r}"][data-col="${c}"]`;

test("cell menu: percent format, checkboxes, dropdown, colour rule", async () => {
  const { browser, page, errors } = await openApp();
  try {
    await page.keyboard.type("0.25");
    await page.keyboard.press("Enter");
    await page.click(cell(0, 0), { button: "right" });
    await page.click("text=Number format ▸");
    await page.click(".menu-item:has-text('Percent')");
    assert.equal(await cellText(page, 0, 0), "25.00%");

    await page.click(cell(0, 1), { button: "right" });
    await page.click("text=Insert checkboxes");
    assert.equal(await cellText(page, 0, 1), "☐");
    await page.click(`${cell(0, 1)} .text`);
    assert.equal(await cellText(page, 0, 1), "☑");

    await page.click(cell(0, 2), { button: "right" });
    await page.click("text=Dropdown list…");
    await page.fill('input[aria-label="Choices"]', "Low, High");
    await page.click(".dropdown-form button.primary");
    await page.click(`${cell(0, 2)} .dropdown-arrow`);
    await page.click(".dropdown-menu .choice:has-text('High')");
    assert.equal(await cellText(page, 0, 2), "High");
    await page.click(cell(0, 2));
    await page.keyboard.type("Nope");
    await page.keyboard.press("Enter");
    assert.match(await page.locator(".status-bar .message").innerText(), /allowed values: Low, High/);
    await page.keyboard.press("Escape");

    await page.click(cell(0, 0), { button: "right" });
    await page.click("text=Colour rule…");
    await page.selectOption('select[aria-label="Condition"]', "greater");
    await page.fill('input[aria-label="Value"]', "0.1");
    await page.click(".rule-form button.primary");
    const bg = await page.locator(cell(0, 0)).evaluate((e) => (e as HTMLElement).style.background);
    assert.match(bg, /rgb\(244, 204, 204\)|#f4cccc/);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

test("click cells while typing a formula to insert references; arrows finish typed edits", async () => {
  const { browser, page, errors } = await openApp();
  try {
    for (const v of ["1", "2", "3"]) { await page.keyboard.type(v); await page.keyboard.press("Enter"); }
    await page.click(cell(0, 1));
    await page.keyboard.type("=SUM(");
    await page.mouse.move(0, 0);
    const a1 = await page.locator(cell(0, 0)).boundingBox();
    const a3 = await page.locator(cell(2, 0)).boundingBox();
    await page.mouse.move(a1!.x + 5, a1!.y + 5);
    await page.mouse.down();
    await page.mouse.move(a3!.x + 5, a3!.y + 5, { steps: 4 });
    await page.mouse.up();
    await page.keyboard.type(")");
    await page.keyboard.press("Enter");
    assert.equal(await cellText(page, 0, 1), "6");

    await page.click(cell(3, 3));
    await page.keyboard.type("9");
    await page.keyboard.press("ArrowRight");
    assert.equal(await cellText(page, 3, 3), "9");
    assert.equal(await page.locator(".formula-bar .address").innerText(), "E4");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
