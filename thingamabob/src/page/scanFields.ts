// Lists every fillable field on the page, in page order, and remembers the elements for filling later.

import type { ScannedField } from "../fieldTypes.ts";
import { findFields } from "./findFields.ts";
import { fieldKind } from "./fieldKind.ts";
import { buildSelector } from "./buildSelector.ts";
import { fieldPurpose } from "./fieldPurpose.ts";
import { readValue } from "./readValue.ts";
import { rememberFields } from "./rememberedFields.ts";

export function scanFields(): ScannedField[] {
  const found = findFields().map((el) => {
    const kind = fieldKind(el)!;
    return { el, field: { selector: buildSelector(el), purpose: fieldPurpose(el), kind, current: readValue(el, kind) } };
  });
  rememberFields(new Map(found.map((f) => [f.field.selector, f.el])));
  return found.map((f) => f.field);
}
