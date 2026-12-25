// Fills each requested field, and afterwards looks again to see whether the page kept it. Never submits the form.
// The wait in between happens in the window: browsers slow down timers in a page that's covered up.

import type { FillRequest, FillResult } from "../fieldTypes.ts";
import { fieldKind } from "./fieldKind.ts";
import { isFillable } from "./isFillable.ts";
import { fieldPurpose } from "./fieldPurpose.ts";
import { putValue } from "./putValue.ts";
import { readValue } from "./readValue.ts";
import { recallField } from "./rememberedFields.ts";

let attempts: Attempt[] = [];

export function fillFields(requests: FillRequest[]): void {
  attempts = requests.map(fillOne);
}

export function checkFields(): FillResult[] {
  return attempts.map(checkOne);
}

interface Attempt { request: FillRequest; el: HTMLElement | null; before: string; expected: string; problem: string }

function fillOne(request: FillRequest): Attempt {
  const el = recallField(request.selector);
  const attempt: Attempt = { request, el, before: "", expected: "", problem: "" };
  if (!el || fieldKind(el) !== request.kind || fieldPurpose(el) !== request.purpose) {
    return { ...attempt, el: null, problem: "This field has changed. Scan again." };
  }
  if (!isFillable(el, request.kind)) return { ...attempt, el: null, problem: "This field is locked or hidden now. Scan again." };
  attempt.before = readValue(el, request.kind);
  try {
    attempt.expected = putValue(el, request.kind, request.value);
  } catch (e) {
    attempt.problem = e instanceof Error ? e.message : String(e);
  }
  return attempt;
}

function checkOne({ request, el, before, expected, problem }: Attempt): FillResult {
  // Some pages redraw the field after a change, so look it up again.
  const now = el?.isConnected ? el : el && recallField(request.selector);
  const current = now ? readValue(now, request.kind) : "";
  const result = (ok: boolean, note: string) => ({ selector: request.selector, ok, note, current });
  if (problem) return result(false, problem);
  if (!now) return result(false, "The page removed this field after filling.");
  if (current === expected) return result(true, "");
  if (current === before || current === "") return result(false, "The page didn't keep the value.");
  return result(true, "The page adjusted the value.");
}
