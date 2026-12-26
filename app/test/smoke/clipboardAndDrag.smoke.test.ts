// The real keyboard, mouse and system clipboard: copy, cut, paste, dragging cells, and fills.

import { test } from "node:test";
import assert from "node:assert/strict";
import type { Page } from "playwright-core";
import { openApp, cellText } from "./openApp.ts";

const cell = (r: number, c: number) => `td[data-row="${r}"][data-col="${c}"]`;
const inputs = (page: Page) => page.evaluate(() =>
  (window as unknown as { gizmo: { state: { wb: { inputs(): Record<string, string> } } } }).gizmo.state.wb.inputs());
const readClip = (page: Page) => page.evaluate(() => navigator.clipboard.readText());
const writeClip = (page: Page, text: string) => page.evaluate((t) => navigator.clipboard.writeText(t), text);

async function start() {
  const app = await openApp();
  await app.page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await writeClip(app.page, "something older");
  for (const v of ["5", "=A1*2"]) { await app.page.keyboard.type(v); await app.page.keyboard.press("Enter"); }
  return app;
}

async function selectBlock(page: Page, r1: number, c1: number, r2: number, c2: number) {
  await page.click(cell(r1, c1));
  await page.click(cell(r2, c2), { modifiers: ["Shift"] });
}

/** Drags from the left border of one cell to the middle of another. */
async function dragBorder(page: Page, from: string, to: string) {
  const a = (await page.locator(from).boundingBox())!, z = (await page.locator(to).boundingBox())!;
  await page.mouse.move(a.x + 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(z.x + z.width / 2, z.y + z.height / 2, { steps: 6 });
}

test("Ctrl+C, X and V use the system clipboard, and a big paste grows the grid", async () => {
  const { browser, page, errors } = await start();
  try {
    await selectBlock(page, 0, 0, 1, 0);
    await page.keyboard.press("Control+c");
    assert.equal(await readClip(page), "5\n10");
    await page.click(cell(0, 2));
    await page.keyboard.press("Control+v");
    assert.deepEqual(await inputs(page), { A1: "5", A2: "=A1*2", C1: "5", C2: "=C1*2" });

    await selectBlock(page, 0, 2, 1, 2);
    await page.keyboard.press("Control+x");
    await page.click(cell(2, 3));
    await page.keyboard.press("Control+v");
    assert.deepEqual(await inputs(page), { A1: "5", A2: "=A1*2", D3: "5", D4: "=D3*2" });

    await writeClip(page, "1\t2\n3\t4\n5\t6\n7\t8");
    await page.click(cell(3, 4));
    await page.keyboard.press("Control+v");
    assert.equal(await page.locator("table.grid tbody tr").count(), 7);
    assert.equal(await cellText(page, 6, 5), "8");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

test("Copy and Paste in the right-click menu use the system clipboard too", async () => {
  const { browser, page, errors } = await start();
  try {
    await page.click(cell(1, 0), { button: "right" });
    await page.click(".cell-menu >> text=Copy");
    await page.waitForFunction(async () => (await navigator.clipboard.readText()) === "10");
    await page.click(cell(1, 1));
    await page.keyboard.press("Control+v");
    assert.equal((await inputs(page)).B2, "=B1*2");
    await writeClip(page, "from outside");
    await page.click(cell(3, 3), { button: "right" });
    await page.click(".cell-menu >> text=Paste");
    await page.waitForFunction(() => document.querySelector('td[data-row="3"][data-col="3"]')!.textContent === "from outside");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

test("drag the border to move cells, with Ctrl to copy, Escape to call it off", async () => {
  const { browser, page, errors } = await start();
  try {
    await page.click(cell(0, 0));
    await dragBorder(page, cell(0, 0), cell(2, 2));
    assert.equal(await page.locator(".drag-preview").isVisible(), true);
    if (process.env.GIZMO_SHOTS) await page.screenshot({ path: process.env.GIZMO_SHOTS + "/drag-move.png" });
    await page.mouse.up();
    assert.equal(await page.locator(".drag-preview").isVisible(), false);
    assert.deepEqual(await inputs(page), { A2: "=C3*2", C3: "5" });

    await page.keyboard.down("Control");
    await dragBorder(page, cell(2, 2), cell(0, 4));
    await page.mouse.up();
    await page.keyboard.up("Control");
    assert.deepEqual(await inputs(page), { A2: "=C3*2", C3: "5", E1: "5" });

    await dragBorder(page, cell(0, 4), cell(4, 4));
    await page.keyboard.press("Escape");
    await page.mouse.up();
    assert.equal((await inputs(page)).E1, "5");

    // Dragging from inside a cell still selects.
    await page.locator(cell(0, 0)).hover();
    await page.mouse.down();
    await page.locator(cell(1, 1)).hover();
    await page.mouse.up();
    assert.equal(await page.locator("td.selected").count(), 4);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});

test("fill with Enter, Ctrl+Enter, Ctrl+D and Ctrl+R", async () => {
  const { browser, page, errors } = await start();
  try {
    await selectBlock(page, 1, 0, 4, 0);
    await page.keyboard.press("Enter");
    assert.equal((await inputs(page)).A5, "=A4*2");
    await selectBlock(page, 0, 1, 4, 1);
    await page.keyboard.type("=A1+1");
    await page.keyboard.press("Control+Enter");
    assert.equal((await inputs(page)).B5, "=A5+1");
    await selectBlock(page, 0, 1, 4, 2);
    await page.keyboard.press("Control+r");
    assert.equal((await inputs(page)).C5, "=B5+1");
    await page.click(cell(0, 3));
    await page.keyboard.type("7");
    await page.keyboard.press("Enter");
    await page.keyboard.press("Control+d");
    assert.equal((await inputs(page)).D2, "7");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
