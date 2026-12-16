// Friendly names for common number formats, so the UI can offer "Percent" instead of "0.00%".

export const FORMAT_PRESETS: Record<string, string> = {
  number: "#,##0.00",
  integer: "#,##0",
  percent: "0.00%",
  currency: "$#,##0.00",
  date: "m/d/yyyy",
  time: "h:mm:ss AM/PM",
  datetime: "m/d/yyyy h:mm:ss",
  scientific: "0.00E+00",
  text: "@",
};

/** A preset name ("percent") becomes its code; anything else is taken as a code already. */
export function resolveFormat(nameOrCode: string): string {
  return FORMAT_PRESETS[nameOrCode.trim().toLowerCase()] ?? nameOrCode;
}
