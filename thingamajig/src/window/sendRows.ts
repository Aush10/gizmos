// Sends column 3 to the page and marks each row with how it went. Rows left blank are not touched.

import type { FillRequest } from "../fieldTypes.ts";
import type { SharedCells } from "../gizmo/cellsTypes.ts";
import { fillDocument } from "./pageLink.ts";
import type { RowView } from "./rowView.ts";

export interface SendCount { filled: number; failed: number }

export async function sendRows(tabId: number, rows: RowView[], cells: SharedCells | null): Promise<SendCount> {
  const count = { filled: 0, failed: 0 };
  const mark = (row: RowView, ok: boolean, note: string) => {
    row.showNote(note, ok ? "ok" : "bad");
    if (ok) count.filled++; else count.failed++;
  };
  const byDocument = new Map<string, { row: RowView; request: FillRequest }[]>();
  for (const row of rows) {
    row.showNote("", "");
    const entry = row.resolve(cells);
    if (entry.kind === "problem") mark(row, false, "Not sent");
    if (entry.kind !== "value") continue;
    const { selector, purpose, kind, documentId } = row.field;
    const list = byDocument.get(documentId) ?? [];
    list.push({ row, request: { selector, purpose, kind, value: entry.value } });
    byDocument.set(documentId, list);
  }
  for (const [documentId, list] of byDocument) {
    try {
      const results = await fillDocument(tabId, documentId, list.map((l) => l.request));
      list.forEach(({ row }, i) => {
        mark(row, results[i].ok, results[i].note);
        row.showCurrent(results[i].current);
      });
    } catch {
      for (const { row } of list) mark(row, false, "Couldn't reach this page. Scan again.");
    }
  }
  return count;
}
