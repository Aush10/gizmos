// Squeezes spaces and trims a trailing "*" or ":" so labels read cleanly.

export function tidyText(text: string): string {
  return text.replace(/\s+/g, " ").trim().replace(/[\s:*]+$/, "").slice(0, 120);
}
