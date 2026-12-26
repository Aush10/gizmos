import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Page } from "playwright-core";
import { fakeGizmo, openExtension, openThingamajig, type Opened } from "./openExtension.ts";

let o: Opened;
let win: Page;
before(async () => { o = await openExtension(); win = await openThingamajig(o); });
after(() => o?.close());

const row = (purpose: string) => win.locator("#rows tr").filter({ has: win.getByLabel(`Fill ${purpose} with`, { exact: true }) });
const entry = (purpose: string) => win.getByLabel(`Fill ${purpose} with`, { exact: true });
async function message(text: RegExp): Promise<void> {
  await win.locator("#message").filter({ hasText: text }).waitFor({ timeout: 5000 }).catch(async () => {
    const open = await o.background.evaluate(async () => (await chrome.runtime.getContexts({})).map((c) => `${c.contextType} ${c.documentUrl}`));
    assert.fail(`Waited for ${text}, but the window says "${await win.locator("#message").innerText()}". Open: ${open.join(", ")}`);
  });
}
const onPage = <T>(js: string) => o.page.evaluate(js) as Promise<T>;

test("scan lists what a person can fill, and nothing hidden or locked", async () => {
  assert.deepEqual(await win.locator("#rows tr td:nth-child(3)").allInnerTexts(), [
    "Full name", "Email address", "Amount", "When", "Country", "Send news", "Size", "Password", "Code",
    "Controlled", "Stubborn", "Notes", "Shadow", "Inside frame",
  ]);
  assert.equal(await row("Full name").locator(".where").innerText(), "#who");
  assert.equal(await row("Shadow").locator(".where").innerText(), "#host >>> #s");
  assert.equal(await row("Password").locator(".current").innerText(), "••••••", "passwords aren't read out");
});

test("on its own: does its own maths and never mentions Gizmo", async () => {
  assert.equal(await win.locator("#gizmo").isVisible(), false);
  await entry("Amount").fill("=1200*1.08");
  await entry("Full name").fill('="Total: "&TEXT(C3, "$#,##0.00")');
  await win.click("#send");
  await message(/^Filled 2\./);
  assert.deepEqual(await onPage("[f.amount.value, who.value]"), ["1296", "Total: $1,296.00"]);
  assert.doesNotMatch(await win.locator("body").innerText(), /gizmo/i);
  await entry("Amount").fill("=Budget!A1");
  assert.match(await row("Amount").locator(".hint").innerText(), /open Gizmo and click/);
});

test("Send fills every kind of field from typed values and Gizmo cells", async () => {
  const gizmo = await fakeGizmo({
    app: "gizmo", active: "Budget",
    workspaces: [{ name: "Budget", cells: { A1: { text: "$1,234.50", value: 1234.5 }, A2: { text: "#REF!", error: true } } }, { name: "My Trip", cells: { B2: { text: "12/9/2026" } } }],
  });
  try {
    await win.locator("#gizmo", { hasText: "Gizmo: Budget" }).waitFor({ timeout: 8000 });
    const typed = {
      "Full name": "Ada", "Amount": "=Gizmo!A1", "When": "='My Trip'!B2", "Country": "france", "Send news": "TRUE", "Size": "Large",
      "Code": "toolong", "Controlled": "hi", "Stubborn": "nope", "Notes": "new note", "Shadow": "dark", "Inside frame": "in", "Email address": "=Budget!A2",
    };
    for (const [purpose, value] of Object.entries(typed)) await entry(purpose).fill(value);
    assert.equal(await row("Amount").locator(".hint").innerText(), "$1,234.50");
    await win.click("#send");
    await message(/^Filled 10\. 3 didn't go in\./);
  } finally {
    gizmo.close();
  }
  assert.deepEqual(await onPage(`({ who: who.value, amount: f.amount.value, when: f.when.value, country: f.country.value, news: f.news.checked,
    size: f.size.value, notes: document.querySelector("[contenteditable]").innerText.trim(), shadow: host.shadowRoot.querySelector("input").value,
    frame: frames[0].document.querySelector("input").value, react: window.reactSaw, mail: f.mail.value, password: document.querySelector("[type=password]").value,
    submitted: !!window.submitted })`), {
    who: "Ada", amount: "1234.50", when: "2026-12-09", country: "fr", news: true, size: "l", notes: "new note", shadow: "dark",
    frame: "in", react: "hi", mail: "", password: "hunter2", submitted: false,
  });
  assert.match(await row("Code").locator(".note").innerText(), /Too long/);
  assert.match(await row("Stubborn").locator(".note").innerText(), /didn't keep/);
  assert.equal(await row("Full name").locator(".current").innerText(), "Ada");
});

test("a field that turned into something else is left alone", async () => {
  await onPage(`(document.querySelector("label[for=who]").textContent = "Card number", who.value = "")`);
  await win.click("#send");
  await win.waitForFunction(() => /changed/.test(document.querySelector("#rows tr .note")!.textContent!));
  assert.equal(await onPage("who.value"), "");
});

test("scanning again keeps what was typed; clicking a path points it out", async () => {
  await win.click("#send");
  await win.click("#scan"); // straight away, on purpose: the scan has to wait its turn
  await message(/^Found 14/);
  await win.locator("#rows tr td:nth-child(3)", { hasText: "Card number" }).waitFor();
  assert.equal(await entry("Notes").inputValue(), "new note");
  assert.equal(await entry("Card number").inputValue(), "", "a different field starts blank");
  await row("Notes").locator(".where").click();
  await o.page.waitForFunction(() => document.querySelector("[contenteditable]")!.getAnimations().length > 0);
});

test("pasting copied cells fills the rows below", async () => {
  await entry("Card number").evaluate((el) => {
    const data = new DataTransfer();
    data.setData("text/plain", "one\ntwo\n3");
    el.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
  });
  assert.deepEqual([await entry("Card number").inputValue(), await entry("Email address").inputValue(), await entry("Amount").inputValue()], ["one", "two", "3"]);
});

test("clicking the button again reuses the window, and a new page can't be filled by an old scan", async () => {
  const pages = o.context.pages().length;
  await o.background.evaluate(async (url) => {
    const [tab] = await chrome.tabs.query({ url: url + "*" });
    (chrome.action.onClicked as unknown as { dispatch(tab: chrome.tabs.Tab): void }).dispatch(tab);
  }, o.url);
  await message(/^Found 14/);
  assert.equal(o.context.pages().length, pages);
  await o.page.reload();
  await message(/The page changed/);
  assert.equal(await win.locator("#send").isDisabled(), true);
});
