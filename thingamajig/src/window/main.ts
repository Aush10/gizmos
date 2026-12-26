// The Thingamajig window: scans the tab it was opened for, shows the four columns, and fills the form on Send.

import { GizmoLink } from "./gizmoLink.ts";
import { scanTab, showOnPage, type PageField } from "./pageLink.ts";
import { FormSheet } from "../sheet/formSheet.ts";
import { RowView } from "./rowView.ts";
import { sendRows } from "./sendRows.ts";
import { wirePaste } from "./wirePaste.ts";

const tabId = Number(new URLSearchParams(location.search).get("tab"));
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const body = $("rows");
const send = $<HTMLButtonElement>("send");
const scan = $<HTMLButtonElement>("scan");
let rows: RowView[] = [];
/** True once the page has moved on from what was scanned. */
let stale = true;

const say = (text: string) => { $("message").textContent = text; };
const REOPEN = "Can't read this page. Go to it and click the Thingamajig button again.";

const gizmo = new GizmoLink(() => {
  const label = $("gizmo");
  label.hidden = gizmo.cells === null;
  label.textContent = gizmo.cells ? `Gizmo: ${gizmo.cells.active}` : "";
  label.title = "Linked. Type =Gizmo!A1 to use a cell";
  recalculate();
});

/** Works out column C again. What the hints show is exactly what Send will send. */
function recalculate(): void {
  const sheet = new FormSheet(rows.map((r) => r.formRow), gizmo.cells);
  rows.forEach((row, i) => row.showResolved(sheet.resolve(i)));
}

async function rescan(): Promise<void> {
  stale = false;
  try {
    const tab = await chrome.tabs.get(tabId);
    const fields = await scanTab(tabId);
    $("page").textContent = tab.title ?? "";
    $("page").title = tab.url ?? "";
    showRows(fields);
    say(fields.length ? `Found ${fields.length} ${fields.length === 1 ? "field" : "fields"}. Fill in column C, then press Send.` : "No form fields on this page.");
    send.disabled = stale || fields.length === 0;
  } catch {
    send.disabled = stale = true;
    say(REOPEN);
  }
}

/** Draws the rows, keeping what was typed in column C for fields that are still there. */
function showRows(fields: PageField[]): void {
  const key = (f: PageField) => `${f.frameId} ${f.selector} ${f.purpose}`;
  const typed = new Map(rows.map((r) => [key(r.field), r.input.value]));
  rows = fields.map((f, i) => new RowView(f, i + 1, (field) => void showOnPage(tabId, field).catch(() => say(REOPEN))));
  for (const row of rows) row.input.value = typed.get(key(row.field)) ?? "";
  body.replaceChildren(...rows.map((r) => r.root));
  recalculate();
}

async function sendAll(): Promise<void> {
  send.disabled = true;
  const { filled, failed } = await sendRows(tabId, rows);
  recalculate(); // column D has changed
  if (stale) return; // the page moved on, and its own message is showing
  send.disabled = false;
  if (!filled && !failed) say("Nothing to send yet. Fill in column C first.");
  else say(`Filled ${filled}.${failed ? ` ${failed} didn't go in.` : ""} The form isn't submitted; check it and do that yourself.`);
}

/** Runs scans and sends one after another, so they never mix up each other's rows or messages. */
let last: Promise<void> = Promise.resolve();
function inTurn(work: () => Promise<void>): void {
  last = last.then(work).catch((e) => say(`Something went wrong: ${e}`));
}

scan.addEventListener("click", () => inTurn(rescan));
send.addEventListener("click", () => inTurn(sendAll));
body.addEventListener("input", recalculate);
wirePaste(body, () => rows, (message) => { say(message); recalculate(); });
chrome.runtime.onMessage.addListener((m) => { if (m.type === "scan" && m.tab === tabId) inTurn(rescan); });
chrome.tabs.onUpdated.addListener((id, change) => {
  if (id !== tabId || change.status !== "loading") return;
  send.disabled = stale = true;
  say("The page changed. Press Scan again when it has loaded.");
});
chrome.tabs.onRemoved.addListener((id) => {
  if (id !== tabId) return;
  send.disabled = scan.disabled = stale = true;
  say("That tab was closed.");
});
inTurn(rescan);
