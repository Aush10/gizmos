// Talks to the connected tab: scan its fields, fill them, or point one out.

import type { FillRequest, FillResult, PageTools, ScannedField } from "../fieldTypes.ts";

/** A scanned field plus the exact document it's in, so a fill can never land on a page opened since. */
export interface PageField extends ScannedField { documentId: string; frameId: number }

/** How long the page gets to react before we look at what it kept. */
const SETTLE_MS = 150;

type InPage = typeof globalThis & { thingamajig: PageTools };

export async function scanTab(tabId: number): Promise<PageField[]> {
  const target = { tabId, allFrames: true };
  await chrome.scripting.executeScript({ target, files: ["page.js"] });
  const frames = await chrome.scripting.executeScript({ target, func: () => (globalThis as InPage).thingamajig.scan() });
  return frames.sort((a, b) => a.frameId - b.frameId)
    .flatMap((f) => (f.result ?? []).map((field) => ({ ...field, documentId: f.documentId, frameId: f.frameId })));
}

export async function fillDocument(tabId: number, documentId: string, requests: FillRequest[]): Promise<FillResult[]> {
  const target = { tabId, documentIds: [documentId] };
  await chrome.scripting.executeScript({
    target,
    func: (r: FillRequest[]) => (globalThis as InPage).thingamajig.fill(r),
    args: [requests],
  });
  await new Promise((r) => setTimeout(r, SETTLE_MS));
  const [answer] = await chrome.scripting.executeScript({ target, func: () => (globalThis as InPage).thingamajig.check() });
  return answer.result ?? [];
}

export async function showOnPage(tabId: number, field: PageField): Promise<void> {
  await chrome.scripting.executeScript({
    target: { tabId, documentIds: [field.documentId] },
    func: (s: string) => (globalThis as InPage).thingamajig.show(s),
    args: [field.selector],
  });
}
