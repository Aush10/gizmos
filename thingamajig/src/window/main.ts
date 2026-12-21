// The Thingamajig window: scans the tab it was opened for, shows the four columns, and fills the form on Send.

import { GizmoLink } from "./gizmoLink.ts";
import { scanTab, showOnPage, type PageField } from "./pageLink.ts";
import { RowView } from "./rowView.ts";
import { sendRows } from "./sendRows.ts";
import { wirePaste } from "./wirePaste.ts";

const tabId = Number(new URLSearchParams(location.search).get("tab"));
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const body = $("rows");
const send = $<HTMLButtonElement>("send");
const scan = $<HTMLButtonElement>("scan");
let rows: RowView[] = [];

const say = (text: string) => { $("message").textContent = text; };
const REOPEN = "Can't read this page. Go to it and click the Thingamajig button again.";

const gizmo = new GizmoLink(() => {
  const label = $("gizmo");
  label.textContent = gizmo.cells ? `Gizmo: ${gizmo.cells.active}` : "Gizmo not linked";
  label.title = gizmo.cells ? "Type =A1 to use a cell" : "Open Gizmo and click its 🔗 button";
  label.classList.toggle("on", gizmo.cells !== null);
  paintHints();
});

function paintHints(): void {
  for (const row of rows) row.paintHint(gizmo.cells);
}

async function rescan(): Promise<void> {
  try {
    const tab = await chrome.tabs.get(tabId);
    const fields = await scanTab(tabId);
    $("page").textContent = tab.title ?? "";
    $("page").title = tab.url ?? "";
    showRows(fields);
    say(fields.length ? `Found ${fields.length} ${fields.length === 1 ? "field" : "fields"}. Fill in column 3, then press Send.` : "No form fields on this page.");
    send.disabled = fields.length === 0;
  } catch {
    send.disabled = true;
    say(REOPEN);
  }
}

/** Draws the rows, keeping what was typed in column 3 for fields that are still there. */
function showRows(fields: PageField[]): void {
  const key = (f: PageField) => `${f.frameId} ${f.selector} ${f.purpose}`;
  const typed = new Map(rows.map((r) => [key(r.field), r.input.value]));
  rows = fields.map((f) => new RowView(f, (field) => void showOnPage(tabId, field).catch(() => say(REOPEN))));
  for (const row of rows) row.input.value = typed.get(key(row.field)) ?? "";
  body.replaceChildren(...rows.map((r) => r.root));
  paintHints();
}

async function sendAll(): Promise<void> {
  send.disabled = true;
  const { filled, failed } = await sendRows(tabId, rows, gizmo.cells);
  send.disabled = false;
  if (!filled && !failed) say("Nothing to send yet. Fill in column 3 first.");
  else say(`Filled ${filled}.${failed ? ` ${failed} didn't go in.` : ""} The form isn't submitted; check it and do that yourself.`);
}

scan.addEventListener("click", () => void rescan());
send.addEventListener("click", () => void sendAll());
body.addEventListener("input", paintHints);
wirePaste(body, () => rows, (message) => { say(message); paintHints(); });
chrome.runtime.onMessage.addListener((m) => { if (m.type === "scan" && m.tab === tabId) void rescan(); });
chrome.tabs.onUpdated.addListener((id, change) => {
  if (id !== tabId || change.status !== "loading") return;
  send.disabled = true;
  say("The page changed. Press Scan again when it has loaded.");
});
chrome.tabs.onRemoved.addListener((id) => {
  if (id !== tabId) return;
  send.disabled = scan.disabled = true;
  say("That tab was closed.");
});
void rescan();
