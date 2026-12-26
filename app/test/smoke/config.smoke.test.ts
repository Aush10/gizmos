// Configuration cells in the real window: background, bars, size and mistakes.

import { test } from "node:test";
import assert from "node:assert/strict";
import { openApp } from "./openApp.ts";

const cell = (r: number, c: number) => `td[data-row="${r}"][data-col="${c}"]`;

test("^^ lines set the size, colours and bars; a mistake is explained; it survives a reload", async () => {
  const { browser, page, errors } = await openApp();
  const css = (r: number, c: number, prop: string) =>
    page.locator(cell(r, c)).evaluate((e, p) => getComputedStyle(e).getPropertyValue(p), prop);
  const shot = async (name: string) => { if (process.env.GIZMO_SHOTS) await page.screenshot({ path: `${process.env.GIZMO_SHOTS}/${name}.png` }); };
  try {
    for (const line of ["^^size(20,20)", "^^ color(BG, WH)", "^^ bargrid (5,5,black,5)", "^^ color(under(4), YL)", "12", "30"]) {
      await page.keyboard.type(line);
      await page.keyboard.press("Enter");
    }
    const check = async () => {
      assert.equal(await page.locator("table.grid tbody tr").count(), 20);
      assert.equal(await css(10, 3, "background-color"), "rgb(255, 255, 255)");
      assert.equal(await css(4, 0, "background-color"), "rgb(255, 229, 153)");
      assert.equal(await css(4, 1, "border-bottom-width"), "5px");
      assert.equal(await css(2, 4, "border-right-color"), "rgb(0, 0, 0)");
      assert.equal(await css(2, 1, "border-right-width"), "1px");
    };
    await check();
    await page.setViewportSize({ width: 760, height: 560 });
    await page.evaluate(() => document.querySelector(".grid-wrap")!.scrollTo(0, 0));
    await shot("config");

    await page.click(cell(4, 0));
    await page.click(cell(6, 1), { modifiers: ["Shift"] });
    assert.notEqual(await css(5, 0, "box-shadow"), "none"); // the selection shows on coloured cells
    await shot("config-selected");

    await page.click(cell(1, 1));
    await page.keyboard.type("^^ color(BG, wurple)");
    await page.keyboard.press("Enter");
    await page.click(cell(1, 1));
    assert.match(await page.locator(".status-bar .message").innerText(), /isn't a colour/);
    await page.keyboard.type("^^ color(");
    await page.click(cell(2, 2));
    await page.keyboard.type(", b");
    assert.equal(await page.locator(".suggestion").count(), 3);
    await shot("config-suggest");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Tab");
    await page.keyboard.type(")");
    await page.keyboard.press("Enter");
    assert.equal(await css(2, 2, "background-color"), "rgb(111, 168, 220)");

    await page.waitForTimeout(1500); // autosave
    await page.reload();
    await page.waitForSelector("table.grid td");
    await check();
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
