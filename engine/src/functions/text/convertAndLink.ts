// TO_TEXT (value as text) and HYPERLINK (shows the label; the UI will make it clickable).

import type { FunctionSpec } from "../functionSpec.ts";
import { defineScalar } from "../helpers/defineScalar.ts";
import { textArg } from "../helpers/readArgs.ts";
import { firstError } from "../../values/errorValue.ts";

export const convertFunctions: FunctionSpec[] = [
  defineScalar(
    { name: "TO_TEXT", description: "Turns a value into text.", syntax: "TO_TEXT(value)", minArgs: 1, maxArgs: 1 },
    ([v]) => textArg(v ?? null),
  ),
  defineScalar(
    { name: "HYPERLINK", description: "A link. Shows the label (or the URL if there's no label).", syntax: "HYPERLINK(url, [link_label])", minArgs: 1, maxArgs: 2 },
    ([u, l]) => {
      const url = textArg(u), label = textArg(l, "");
      return firstError(url, label) ?? ((label as string) || (url as string));
    },
  ),
];
