// Runs inside the web page (in the extension's own sandbox) and offers scan, fill, check and show to the window.

import type { PageTools } from "../fieldTypes.ts";
import { scanFields } from "./scanFields.ts";
import { checkFields, fillFields } from "./fillFields.ts";
import { showField } from "./showField.ts";

(globalThis as unknown as { thingamajig: PageTools }).thingamajig = { scan: scanFields, fill: fillFields, check: checkFields, show: showField };
