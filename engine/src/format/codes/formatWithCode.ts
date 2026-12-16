// Formats a value with a spreadsheet format code, as TEXT() does: "0.00", "#,##0", "0%",
// "$#,##0.00;($#,##0.00)", "yyyy-mm-dd", "h:mm AM/PM", "@ items"...

import { splitSections } from "./splitSections.ts";
import { codeTokens, type CodeToken } from "./codeTokens.ts";
import { formatNumberCode } from "./formatNumberCode.ts";
import { formatDateCode } from "./formatDateCode.ts";
import { formatNumber } from "../formatNumber.ts";

export function formatWithCode(value: number | string | boolean, code: string): string {
  if (/^\s*general\s*$/i.test(code) || code === "") {
    return typeof value === "number" ? formatNumber(value) : typeof value === "boolean" ? (value ? "TRUE" : "FALSE") : value;
  }
  const sections = splitSections(code);
  if (typeof value !== "number") {
    const textSection = sections.length >= 4 ? sections[3] : sections.find((s) => codeTokens(s).some((t) => t.kind === "text"));
    const text = typeof value === "boolean" ? (value ? "TRUE" : "FALSE") : value;
    return textSection === undefined ? text : renderText(codeTokens(textSection), text);
  }
  const { section, negativeHasOwnSection } = pickSection(sections, value);
  const tokens = codeTokens(section);
  if (tokens.some((t) => t.kind === "date")) return formatDateCode(value, tokens);
  if (!tokens.some((t) => t.kind === "digit")) return literalOnly(tokens, value);
  const body = formatNumberCode(value, tokens);
  const isNegative = value < 0 && /[1-9]/.test(body);
  return isNegative && !negativeHasOwnSection ? "-" + body : body;
}

function pickSection(sections: string[], value: number) {
  if (value < 0 && sections.length >= 2 && sections[1] !== "") return { section: sections[1], negativeHasOwnSection: true };
  if (value === 0 && sections.length >= 3) return { section: sections[2], negativeHasOwnSection: false };
  return { section: sections[0], negativeHasOwnSection: false };
}

function renderText(tokens: CodeToken[], text: string): string {
  return tokens.map((t) => (t.kind === "text" ? text : t.kind === "literal" ? t.text : "")).join("");
}

/** A section with no placeholders, e.g. "-" for zero: just its literal text. */
function literalOnly(tokens: CodeToken[], value: number): string {
  const text = tokens.map((t) => (t.kind === "literal" ? t.text : t.kind === "text" ? String(value) : "")).join("");
  return text;
}
