// The colours a configuration cell knows by name. Each has a two-letter code and a full name.
// They match the softer shades used for data bars, so text stays readable on them.

export const CONFIG_COLOURS = [
  { code: "WH", name: "white", hex: "#ffffff" },
  { code: "BK", name: "black", hex: "#000000" },
  { code: "GY", name: "grey", hex: "#cccccc" },
  { code: "RD", name: "red", hex: "#e06666" },
  { code: "OR", name: "orange", hex: "#f6b26b" },
  { code: "YL", name: "yellow", hex: "#ffe599" },
  { code: "GN", name: "green", hex: "#93c47d" },
  { code: "TL", name: "teal", hex: "#76a5af" },
  { code: "BL", name: "blue", hex: "#6fa8dc" },
  { code: "PU", name: "purple", hex: "#8e7cc3" },
  { code: "PK", name: "pink", hex: "#f4a6c0" },
  { code: "BR", name: "brown", hex: "#a67c52" },
];

/** "WH", "white" or "#fff" -> a hex colour; "TM" -> null (the window's own colour). Undefined if it isn't a colour. */
export function readColour(text: string): string | null | undefined {
  const word = text.toUpperCase();
  if (word === "TM") return null;
  if (/^#([0-9A-F]{3}|[0-9A-F]{6})$/.test(word)) return text.toLowerCase();
  const plain = word === "GRAY" ? "GREY" : word;
  return CONFIG_COLOURS.find((c) => c.code === plain || c.name.toUpperCase() === plain)?.hex;
}
