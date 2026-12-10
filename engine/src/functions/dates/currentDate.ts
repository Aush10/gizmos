// TODAY, NOW (use the computer's local time; recalculated on every change)

import type { FunctionSpec } from "../functionSpec.ts";
import { serialFromLocalDate } from "./serialDate.ts";

export const currentDateFunctions: FunctionSpec[] = [
  {
    name: "TODAY", syntax: "TODAY()", description: "Today's date.", minArgs: 0, maxArgs: 0,
    call: (_a, cc) => serialFromLocalDate(cc.now()),
  },
  {
    name: "NOW", syntax: "NOW()", description: "The current date and time.", minArgs: 0, maxArgs: 0,
    call: (_a, cc) => {
      const now = cc.now();
      const secs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
      return serialFromLocalDate(now) + secs / 86400;
    },
  },
];
